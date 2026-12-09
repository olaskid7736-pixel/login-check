# VitalReg GitHub Cloud Launcher

This project uses GitHub Actions to run a headless Playwright browser in GitHub's cloud. It does not require Hostinger or your computer to stay on.

## What it does
1. You manually start **VitalReg cloud sign-in** from the repository's Actions tab.
2. GitHub starts a temporary cloud browser.
3. The script signs in using credentials stored as GitHub Actions Secrets.
4. It opens the Birth Attestation form URL and checks that VitalReg did not redirect back to login.
5. The browser closes when the workflow ends.

**Important:** This verifies that the form opens in the cloud. It does not leave an interactive form open on your phone or computer, and it does not submit any form.

## 1. Create a new GitHub repository
1. Create a new repository on GitHub. Choose **Private** if possible.
2. Extract this ZIP.
3. Upload the *contents* of the extracted `VitalReg-GitHub-Cloud-Launcher` folder to the repository's top level.
4. Make sure the hidden `.github/workflows/vitalreg.yml` file is included. If your browser upload hides `.github`, create the file through GitHub using **Add file > Create new file** and the exact path `.github/workflows/vitalreg.yml`, then paste the workflow content from this package.

## 2. Add GitHub Actions Secrets
In the repository, open **Settings > Secrets and variables > Actions > New repository secret**. Add:

| Name | Value |
|---|---|
| `VITALREG_USER` | Your VitalReg username/email |
| `VITALREG_PASSWORD` | Your VitalReg password |

Do not put credentials in website code or ordinary repository files. Never share secret values in screenshots or messages.

## 3. Run the cloud sign-in
1. Open the repository's **Actions** tab.
2. Select **VitalReg cloud sign-in**.
3. Click **Run workflow**, then confirm.
4. Open the run to see whether it succeeded.

A successful run prints: `SUCCESS: VitalReg opened the Birth Attestation form in the cloud browser.`

## 4. Optional: publish the launcher page
Open **Settings > Pages**. Choose **Deploy from a branch**, select `main` and folder `/(root)`, then save. The page explains how to start the workflow. GitHub Pages cannot securely start a private workflow directly with a simple unauthenticated button, so start it from the repository Actions tab.

## Troubleshooting
- **Missing secrets:** Check that both secret names are spelled exactly as shown.
- **Sign-in button not found:** VitalReg may have changed its login page; selectors in `scripts/vitalreg-login.js` may need updating.
- **Redirected back to login:** Check the credentials and whether VitalReg requires an additional verification step.
- **Workflow does not appear:** Confirm `.github/workflows/vitalreg.yml` is uploaded at that exact path and Actions are enabled.

## Security
- Keep the repository private if possible.
- Do not upload `.env`, HAR files, browser profiles, access tokens, passwords, or applicant data.
- Use this only for your own authorized account and in accordance with VitalReg's rules.
- If you previously exposed your password or session token in a HAR file or public location, change the password and revoke active sessions.
