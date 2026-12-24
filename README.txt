# Prashant ♡ Jyoti — A Lifetime Experience

## Files
- `index.html` — page structure
- `style.css` — visual design
- `script.js` — vault, lifetime counter, particles, tree and music controls
- `assets/hands.webp` — replace with your own hand-holding photo
- `assets/music.mp3` — add music you own or have permission to use
- `assets/unlock.mp3` — optional short sound effect you own or have permission to use

## Before publishing
1. Open `script.js`.
2. Change `CHANGE-PRASHANT-PASSWORD` and `CHANGE-JYOTI-PASSWORD` to two different passwords.
3. The start date is set to 24 April 2026 at 1:33 AM India time. Change the time in `index.html` and `script.js` if needed.
4. Put your photo in `assets/` and name it exactly `hands.webp`.
5. Add your own audio files using the exact names above. If you do not add them, the site still works; music/sound simply won't play.

## Important security note
This is a static GitHub Pages site. The password screen is a private-feeling entry gate, not secure authentication. The passwords are present in the public JavaScript file and can be discovered by anyone who inspects the source. Do not use passwords that protect any other account or private information. Real private authentication needs a backend or a properly configured identity service.

## Publish on GitHub Pages (phone)
1. Create a new **public** repository named `Prashant-Jyoti-Lifetime`.
2. Upload the contents of this ZIP into the repository root. Keep `index.html`, `style.css`, `script.js` and the `assets` folder at the root level.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch **main** and folder **/(root)**, then Save.
6. Wait a few minutes and refresh the Pages settings. Your website URL will appear there.

## Fingerprint
A browser website cannot simply read your fingerprint. Passkeys/WebAuthn can request device authentication, but a robust setup needs server-generated challenges and verification. This static starter does not claim fingerprint protection.
