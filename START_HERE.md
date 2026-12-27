# LifeVault by 4J — Web Version 2.0

Upgrade prepared for **https://mindshift360creator.github.io/LifeVault/**.

## IMPORTANT — protect your data first

This is a test prototype, not an independently audited password manager. Use fictional credentials only. Before replacing any public files, on the existing Version 1 website unlock the fictional vault and choose **Settings → Download encrypted backup**. Store that file and its master passphrase securely and separately. Do not upload it to GitHub. Copy/export the old source or retain the GitHub commit for rollback.

The upgrade retains the Version 1 encryption envelope, master passphrase derivation and exact local-storage key for the original vault. When run at the **same HTTPS origin and app path in the same browser storage context**, the new app can unlock the original vault and enrich records with default recurrence fields. Changing browser profile, device, installed-web-app context or URL origin can create a separate storage context; use an encrypted backup and restore into an empty vault if needed. A downgrade to Version 1 may discard newly added recurrence or reminder fields when records are subsequently saved. Close all old app tabs before updating; do not run Version 1 and Version 2 concurrently against the same vault.

## What's new

- LifeVault by 4J brand, redesigned deep navy/teal dashboard, adaptive iPhone layout and new Home Screen icon.
- Separate passphrase-protected vaults on the same device. Existing original vault is retained. Each new vault gets a new random salt and distinct storage key.
- Personal, Business and Work categories; user labels, search, sorting, website, due date, username, password and notes.
- Optional weekly/monthly/yearly bill recurrence, preserving original monthly day across short months. Mark the next cycle paid and advance; no financial transactions.
- In-app advance reminders for selected bills and generic calendar export (.ics). Import it into a calendar that supports event alarms. Verify reminder times and settings; browser background push is not implemented. The downloaded calendar includes the selected unpaid bills' dates but no account names, passwords, web addresses or usernames.
- Encrypted selected-entry family and emergency packets, recipient name label and optional instructions encrypted. Recipient reviews before importing. No live shared permissions, identity verification, revocation of copied credentials or automatic emergency release.
- Master passphrase change with a new random salt/key; separate passphrase needed for older backups. Password reveal returns to masked view after 20 seconds. Clipboard copying uses the OS clipboard; manually clear it.
- Manual and inactivity lock, locking when a browser tab becomes hidden, encrypted backups, Web Locks for writes when supported, strict schema/URL/date validation, restrictive Content Security Policy, no analytics or third-party runtime assets.
- Cloud sync, Face ID/Touch ID, password autofill, and push reminders in the background are NOT supported by this web prototype. These features require platform-specific development and verification. The separate iOS source project includes optional native biometrics, local notifications and manual encrypted iCloud sync requiring configuration.

## Upgrade your live GitHub Pages site safely

These instructions explain the safe deployment process or a future update. Check the repository pull request / deployment history for current publication status.

1. On a Windows computer, extract the ZIP. Open the extracted LifeVault-2-Web folder.
2. Visit the existing LifeVault repository in GitHub at https://github.com/mindshift360creator/LifeVault. Confirm you are in the correct account and open **Settings → Pages** to see which branch and folder publishes the site. Don't assume main/root if a different source is configured.
3. Create a new branch for the upgrade so the live website stays intact until review. Keep a copy of the old branch/commit. GitHub Pages configuration reference: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
4. In the existing publishing folder on the new branch, upload/replace the following specific static assets (not the outer ZIP and not a folder nested under the publishing folder):
   - index.html
   - styles-v2.css
   - app-v2.js
   - crypto-v2.js
   - model-v2.js
   - manifest.webmanifest
   - sw.js
   - lifevault-icon-192.png
   - lifevault-icon-512.png
   - .nojekyll (if appropriate for your existing static Pages configuration)
5. Keep the original app.js, crypto.js, styles.css, and old icons temporarily for rollback; V2 uses versioned asset names. Do not upload backups, passphrases, personal data, native signing keys, Certificates or provisioning files.
6. The included GitHub Actions test workflow generates fictional vault data at runtime without storing a backup in the repository, runs in a disposable local browser context, and requires no credentials or external secrets. Never add real vault data to tests. Run npm test and the browser workflow and review results.
7. After the new branch has passed your test checks and independent security review as appropriate, merge the selected static source changes to the configured publishing branch/folder. Check the deployment's Actions result.
8. On your device, close all LifeVault tabs and the Home Screen app, then reopen the original exact URL: https://mindshift360creator.github.io/LifeVault/. The original worker may serve a cached page on the first visit while the new worker installs; close all tabs again, reopen and check the new name. Do not clear Safari site data if it contains an existing vault; that may remove storage. If you installed the old Home Screen icon, the old icon/name may remain until you reinstall the shortcut; back up and verify the correct storage context before removing any app icon.
9. Verify with fictional data: original vault unlock, add a test bill, mark paid, reminder export, new independent vault, selected packet import and passphrase change. The browser's install and offline behavior vary by device.

## Try locally from Windows

In the extracted folder, open Command Prompt. With Python installed:
```
py -3 -m http.server 8765 --bind 127.0.0.1
```
Open http://localhost:8765 in Edge/Chrome. Do not double-click index.html; Web Crypto and ES modules require a suitable secure context or localhost. Test fictionally. The localhost vault is separate from your GitHub Pages vault unless you restore a backup. Stop the server with Ctrl+C.

To run developer tests (Node 20+; Node 24 used here):
```
npm test
npm install
npx playwright install chromium
npm run test:browser
```
For Windows, if `python3` is unavailable, set the PYTHON environment variable to `python` before running the browser script. No app runtime dependency on Playwright; it is dev-only.

## Security and limitations

- Browser Web Crypto AES-256-GCM, random 96-bit IV per write, 128-bit GCM tag, PBKDF2-HMAC-SHA-256 600,000 iterations and per-vault random 128-bit salt. Encryption metadata is authenticated. No servers receive vault records from this code. A compromised app deployment, browser, device or unlocked vault can expose data; JavaScript cannot guarantee forensic memory erasure.
- HTTPS and origin control are essential. GitHub Pages code is public and whoever administers the repository or host could modify the app. Different GitHub Pages projects on the same hostname share the same browser origin! A malicious or compromised sibling project could read or tamper with encrypted storage or interfere with scripts. **Use a dedicated, isolated origin before considering production.**
- A local profile label is not encrypted while locked; use neutral labels. Names inside entries are encrypted. Separate vaults isolate keys/data, not OS identities. Each has its own passphrase; no browser Face ID bypass. User labels inside a vault are just organization.
- Browser storage is vulnerable to deletion/eviction. Encrypted backups are essential; no recovery service. Web Locks serialize writes among supporting V2 tabs; old V1 tabs or browsers without Web Locks can still race. The app compares ciphertext before replacing it and locks on cross-tab changes, but this is not a distributed transaction.
- A strong master passphrase is necessary. Never share it. Sharing uses a different passphrase and selected encrypted copies; send the passphrase separately from the file. No live permission gating or contact verification. Anyone with both can decrypt.
- No plaintext export. Calendar export intentionally contains generic event titles and dates.
- The web app cannot ensure clipboard clearing or prevent screen capture. Test with fictional data only until the app has been independently reviewed. Do not rely on the app to release emergency credentials in a crisis.
- For a commercial release, use the separate native iOS project and complete build, device and independent security tests, legal/privacy review and Apple requirements.

See SECURITY_AND_TEST_RESULTS.md for the actual test results and remaining validation.
