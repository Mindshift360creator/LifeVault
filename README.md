# 4J Vault — private organizer prototype

An original, mobile-friendly Progressive Web App (PWA) for organizing accounts and bills. The included app contains **no real credentials** and has no back-end, analytics, or third-party libraries.

**Status:** functional source prototype; encryption unit tests passed. Browser end-to-end testing was attempted but could not run because this build environment had no local browser binary and its remote browser could not reach the development server. Use fictional records only until the app has passed full platform testing and an independent security review.

## Features

- Separate records by user/profile (a label you enter) and Personal, Business, or Work category.
- Add, edit, delete, search, filter and sort logins and bills.
- Website, username, password, notes, due date, payment status and a bill-attention view.
- Passwords hidden by default in the app, with explicit show, copy and random password generation.
- Master passphrase, configurable inactivity lock (30 seconds, 1/2/5 minutes), and lock on tab/app backgrounding. Browser/OS behavior needs testing on target devices.
- Local encrypted vault. The storage item contains an encrypted container rather than readable records.
- Export selected entries to a separate encrypted share file; import it using its distinct passphrase. Sharing is an independent copy, not live collaboration.
- Encrypted backup export and restore into a browser that does not already have a vault.
- Fictional examples in Settings for safe trial use.
- Offline app assets cached by service worker after initial successful loading; install support depends on the device/browser.

## Start on Windows (private test)

1. Extract the complete ZIP into a folder.
2. Install Python 3 from python.org if it is not already available.
3. In File Explorer, open the extracted `4J-Vault` folder. Click the address bar, type `cmd`, and press Enter.
4. In the command window, run:
   ```
   py -3 -m http.server 8765 --bind 127.0.0.1
   ```
   If `py` is unavailable but Python is installed, use `python -m http.server 8765 --bind 127.0.0.1`.
5. Open **http://localhost:8765/** in Edge or Chrome. Leave the server window open while using the prototype.
6. Create a strong **fictional test passphrase**, then choose Settings → Add fictional examples.
7. To stop the server, return to the command window and press Ctrl+C.

The app uses Web Crypto, which requires a secure context; localhost qualifies in supported browsers. Double-clicking index.html is not the supported method. A different port, host, browser profile or installed-app context may have different storage.

## Test on iPhone

This source package is not a signed iOS app, an App Store listing, or a published website. For a **fictional-data demonstration only**:

1. Serve the app's static assets on a dedicated HTTPS origin you control (for example, a dedicated GitHub Pages prototype repository). Do not upload any real vault data, credentials, share files, backups, or passphrases to the repository. Avoid hosting alongside unrelated or untrusted apps sharing the same origin.
2. Open its HTTPS URL in Safari.
3. Use Safari's Share menu → Add to Home Screen (enable Open as Web App if your device offers it).
4. Open it from the Home Screen and use sample records. Test lock-on-backgrounding, download, import/restore, and offline behavior on your device.

Do not mistake an icon on the Home Screen for a native iOS app. A hosted web app can be changed by whoever controls its code and hosting. A compromised origin, browser or device could expose unlocked data. A production iOS release should use Apple's Keychain and LocalAuthentication (with device passcode/Face ID support), app-switcher privacy, independent security review, and tested encrypted data handling. Do not turn this prototype into a general consumer password manager without that work.

## How sharing works

1. Select entries in the account list, then tap Share. Or open one account and select Share.
2. Set a new long, unique sharing passphrase. Do not reuse the master passphrase.
3. Download the `.4jshare` file. Provide it only to the trusted recipient; provide the passphrase through a separate trusted channel.
4. The recipient creates their own test vault, chooses Import share, selects the encrypted file, and enters your sharing passphrase.
5. Imported entries are separate copies. Your changes won't update theirs. You cannot revoke a downloaded copy; rotate the underlying account password to revoke future access. Only share credentials if allowed by the relevant account, employer, and policy. Never share individual work, medical-system, or financial account credentials where prohibited.

## Backup and restore

- Settings → Download encrypted backup creates a `.4jvault` file protected with the current master passphrase.
- Store backups safely and separately from passphrases. Clearing browser site data or losing the device may destroy the local vault; a forgotten passphrase cannot be recovered. Try restoring a *fictional* backup while testing.
- On a separate fresh browser profile with no local vault, open the app, choose Restore encrypted backup, select your file and enter the original passphrase.
- Import share is only for separate `.4jshare` files. Backups restore the entire vault, and shares add selected copies.

## Architecture and security boundaries

- Web Crypto API: AES-256-GCM authenticated encryption, 128-bit tag, fresh random 96-bit IV for each encryption. PBKDF2-HMAC-SHA-256, 600,000 iterations and random 128-bit salt; a separate salt/key for each share. A strong unique passphrase is still necessary to defend against offline guessing. File metadata (format, version, salt, IV, ciphertext length) is not secret; full record contents are encrypted.
- Master passphrase is not persisted by the app; the active non-extractable key and decrypted records are kept only in page memory while unlocked. Locking removes the rendered decrypted data and releases references; JavaScript cannot guarantee immediate forensic memory erasure.
- No backend or automatic cloud backup/sync. Browser storage can be cleared or evicted. Browser extensions, a compromised browser/OS, or changes to the hosting origin could expose plaintext when unlocked. Users should not allow browser password autofill to save the master passphrase.
- Clipboard copying exposes the copied text to the device clipboard; the app does not attempt unreliable automatic clipboard clearing. Clear manually after use. Screen capture and recent-app preview protections are not guaranteed on the web.
- This is not a multi-account authentication system: a user/profile is an organizational label, not an isolated permission boundary. The master passphrase unlocks the whole local vault.
- No Face ID/native passcode integration, iCloud/Android synchronization, credential autofill, backup recovery, server-side live sharing/revocation, recurring bill scheduling or push notifications.
- This is a prototype, not audited or certified. For real passwords now, use an established security-reviewed password manager with device lock and family/business sharing.

## Testing

From the directory, run `node tests.mjs` with Node.js 20+ (Node.js 24 used in the build). Included checks: seal/open round trip, encrypted record text absent, independent IVs, wrong-passphrase rejection, tamper rejection, share/container separation, and password generation. JavaScript syntax also checked. These tests are **not** a security audit.

Suggested manual acceptance checks before further development:

- Create a fictional vault; verify sample rows and dashboard counts.
- Search and filter by profile/category; add/edit/delete a bill; sort by due date and open an example website.
- Verify password masking and manual lock; attempt wrong master passphrase and unlock with the correct one.
- Confirm lock after configured inactivity, backgrounding, browser reload, and another tab changing the vault.
- Export a selected fictional entry; import to another test vault; reject the wrong share passphrase and corrupted file.
- Back up, restore into a fresh browser profile and compare fictional records.
- Test Safari/iOS and a Home Screen install, simulate storage loss and verify offline startup.

## References

- MDN Web Crypto API: https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API
- MDN AES-GCM parameters: https://developer.mozilla.org/en-US/docs/Web/API/AesGcmParams
- OWASP Password Storage guidance (PBKDF2 work factor context): https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html

The source code and design are provided for iteration and testing. 4J Vault is a suggested working name; it can be changed.
