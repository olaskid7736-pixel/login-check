const { chromium } = require("playwright");

const LOGIN_URL = "https://vitalreg-selfservice.nationalpopulation.gov.ng/login";
const TARGET_URL = "https://vitalreg-selfservice.nationalpopulation.gov.ng/dashboard/birth-attestation/form";

async function main() {
  const username = process.env.VITALREG_USER;
  const password = process.env.VITALREG_PASSWORD;
  if (!username || !password) {
    throw new Error("Missing GitHub Actions secrets. Add VITALREG_USER and VITALREG_PASSWORD in repository Settings > Secrets and variables > Actions.");
  }

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    console.log("Opening VitalReg sign-in page...");
    await page.goto(LOGIN_URL, { waitUntil: "domcontentloaded", timeout: 60000 });

    const usernameField = page.locator(
      'input[type="email"], input[name*="email" i], input[placeholder*="email" i], input[autocomplete="username"], input[type="text"]'
    ).first();
    const passwordField = page.locator(
      'input[type="password"], input[name*="password" i], input[autocomplete="current-password"]'
    ).first();

    await usernameField.waitFor({ state: "visible", timeout: 30000 });
    await usernameField.fill(username);
    await passwordField.waitFor({ state: "visible", timeout: 15000 });
    await passwordField.fill(password);

    const authResponse = page.waitForResponse(
      response => response.url().includes("/selfservice-portal/me") && response.status() === 200,
      { timeout: 60000 }
    ).catch(() => null);

    const button = page.getByRole("button", { name: /log\s*in|sign\s*in|continue/i }).first();
    if (await button.count()) {
      await button.click();
    } else {
      const submit = page.locator('input[type="submit"]').first();
      if (!(await submit.count())) throw new Error("Could not find the sign-in button. The VitalReg login page may have changed.");
      await submit.click();
    }

    console.log("Sign-in submitted. Waiting for authentication...");
    const response = await authResponse;
    if (!response) {
      await page.waitForFunction(
        () => !window.location.pathname.toLowerCase().includes("/login"),
        { timeout: 60000 }
      ).catch(() => null);
    }

    console.log("Opening Birth Attestation form...");
    await page.goto(TARGET_URL, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForTimeout(2500);

    const finalUrl = page.url();
    if (finalUrl.toLowerCase().includes("/login")) {
      throw new Error("VitalReg redirected back to login. Check the credentials or whether additional verification is required.");
    }
    if (!finalUrl.includes("/dashboard/birth-attestation/form")) {
      throw new Error(`The requested form did not remain open. VitalReg ended at: ${finalUrl}`);
    }

    console.log("SUCCESS: VitalReg opened the Birth Attestation form in the cloud browser.");
    if (process.env.GITHUB_STEP_SUMMARY) {
      require("node:fs").appendFileSync(
        process.env.GITHUB_STEP_SUMMARY,
        "## VitalReg check successful\\n\\nThe cloud browser reached the Birth Attestation form. The browser session has now ended.\\n"
      );
    }
  } finally {
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }
}

main().catch(error => {
  console.error(`FAILED: ${error.message}`);
  process.exitCode = 1;
});
