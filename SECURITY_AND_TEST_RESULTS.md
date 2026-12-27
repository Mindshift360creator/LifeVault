# LifeVault by 4J 2.0 — security and functionality test record

## Scope and result

**Not a security audit. No real credentials were used.** The live website was inspected in a cloud browser; it was still titled 4J Vault and presented the Version 1 app. The development source was based on the original project in the workspace. On December 26, 2026, GitHub access was verified. All 10 root files on the original main commit (9f9464663a1ed300b6568bea4e81d7b82eff1761) exactly matched the corresponding Version 1 workspace files by Git blob hash. GitHub Pages previously deployed this commit successfully.

### Live Version 1 browser checks — observed PASS

- Page loaded and presented Create your vault.
- Created an isolated vault using an explicitly fictional test passphrase.
- Settings → Add fictional examples inserted five sample entries; summary showed five accounts, three user labels, two bills due/overdue.
- Search for Family email returned one of five records.
- Manual lock removed all account content from the visible page.
- Incorrect fictional master passphrase was rejected.
- Correct fictional master passphrase unlocked the same five entries.
- Deleted only the newly created fictional vault; returned to initial Create your vault screen.

### Version 2 automated checks — PASS (14)

Run in Node.js 24 using versioned crypto and model files. These exercises do not prove browser UI or platform behavior:
1. Decrypted a fictional Version 1 encrypted envelope generated at runtime with original V1 encryption source. No encrypted backup file is committed to GitHub.
2. Encrypt/decrypt round trip; known fictional strings absent from serialized ciphertext.
3. Rejected wrong passphrase.
4. Rejected ciphertext tampering and altered authenticated metadata; rejected wrong container kind.
5. Fresh random IV and separate salt.
6. Encrypted selected packet with different key, including recipient/instructions.
7. Key rotation round trip; old key could not decrypt new envelope.
8. Malformed envelope, duplicate identity, invalid calendar dates rejected.
9. Monthly/weekly/yearly recurrence, short months and leap years.
10. Payment advancement/status logic.
11. Reminder lead time, due today/overdue and paid exclusion.
12. .ics contains generic title/date/alert without record names, password, user, website or notes.
13. Rejection of javascript/data URLs, credentialed URL and HTML escaping.
14. Random password generator output length and invalid-length rejection.

JavaScript syntax checks and archive/static asset verification passed. Full Version 2 browser regression runner was attempted but could not start: this environment did not have a functioning Chromium executable (the installed wrapper lacked its executable). Included test harness and GitHub Actions workflow can run on a provisioned macOS/Linux runner. Browser UI and offline/update flow are not verified. Native SwiftUI source is separately packaged; Xcode unavailable here, not compiled or device-tested.

## Changes from review

- Stable v1 storage key and authenticated encryption format retained for backward compatibility; default recurrence and lead-time values added on validation.
- Separate vault storage slots and device labels, per-vault passphrase/key/salt. Cross-tab ciphertext check with Web Locks when available.
- Validation of date strings, approved URI schemes, strict envelope salt/IV/ciphertext base64, input size, known enum values and duplicate IDs.
- Encrypted packet preview is rendered using HTML escaping; no live remote sharing. Password reveal automatically masks after 20 seconds; dialog cannot be canceled mid-encryption except by locking.
- Strict CSP, no network requests for vault data, versioned static app assets and update-safe worker registration.
- App and device are trusted while unlocked; no guarantee of memory wiping, clipboard privacy or screen-capture prevention. Hosting must be protected; a GitHub Pages shared origin is unsuitable for an unreviewed production credential app.

## Release gates — NOT YET COMPLETE

- [x] Compare the actual GitHub repository contents with the original project; retain the original commit for rollback.
- [ ] Validate the staged upgrade branch and record its CI result.
- [ ] Full browser regression: original migration, separate vaults and wrong passphrases, add/edit/delete, recurrence, reminders, calendar import, backup restore, share/purpose review, master change, corruption/failure, cross-tab lock and mobile overflow.
- [ ] Test Web Crypto, local storage restrictions/eviction, offline cache migration, Home Screen installation, Safari/iOS device background locking, import/download picker, VoiceOver, dynamic viewport, and accessibility.
- [ ] Confirm exact same origin/storage context when upgrading and preserve original backup; do NOT clear site data blindly.
- [ ] Establish isolated production origin; secure build pipeline and GitHub account; review supply chain, XSS/data flows, key derivation, nonce handling, tamper/storage recovery, threat model and emergency access. Independent security review/penetration testing and fixes required.
- [ ] Native compile, simulator tests and real device biometric/notification/iCloud verification; Apple account/signing, data privacy, encryption/export compliance and TestFlight.

