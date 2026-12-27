# LifeVault by 4J — Version 2.0

[Open the LifeVault web prototype](https://mindshift360creator.github.io/LifeVault/).

A local-first organizer for logins and bill schedules, with independent passphrase-encrypted vaults, user and category filters, recurring due dates, calendar exports, and encrypted selected-account sharing. Family and emergency access packets must be delivered manually; the web app does not provide server accounts, cloud sync, biometric authentication, automatic emergency release or background notifications.

**Prototype — fictional data only.** This is not an audited password manager. Keep encrypted backups on your own device; never commit a vault, passphrase or real login to GitHub. The web host and browser must be trusted; sibling sites on a GitHub Pages origin share browser storage. A dedicated origin and independent security audit are required before production use.

## Updating from Version 1
Keep your encrypted backup and the original master passphrase separately. Close every old LifeVault tab or installed app window before reopening the same URL. Do not clear site data or uninstall a Home Screen app before making and checking a backup. The original storage key and authenticated envelope format are preserved. The original V1 commit remains in Git history. A rollback may drop new scheduling fields on a subsequent write.

- [Getting started and deployment](START_HERE.md)
- [Security and test record](SECURITY_AND_TEST_RESULTS.md)
- [GitHub Actions](../../actions)

Run `npm test` for the fictional encryption and model checks. For browser checks: `npm install`, `npx playwright install chromium`, then `npm run test:browser`. No dependencies are loaded by the live app.
