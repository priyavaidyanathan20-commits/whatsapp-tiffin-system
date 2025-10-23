# Multilingual Email Assistant (Extension skeleton)

## What this is
A minimal Chrome extension skeleton for the Google Hackathon project. It injects a small toolbar into Gmail compose dialogs and demonstrates how to fallback to a server proxy.

## How to use
1. Unzip this folder into a local directory, e.g., `C:\GoogleHackathon2025\extension`.
2. Open Chrome and go to `chrome://extensions` -> enable Developer mode -> Load unpacked -> select the extension folder.
3. Open Gmail (mail.google.com), compose a new message and you should see a small toolbar at the top of the compose dialog with Generate/Proofread/Translate/Etiquette buttons.
4. The background service worker is configured to proxy to `https://your-server.example.com/api/generate` — replace that URL with your actual server in `src/background.js` or implement your server endpoints as described in the project docs.

## Files
- manifest.json
- icons/ (placeholder icons)
- src/content_script.js (injects toolbar)
- src/background.js (service worker; proxies calls to your server)
- src/lib/builtins.js (placeholder wrappers for built-in APIs)
- src/ui/panel.html, panel.css
- README.md

## Notes
- If you plan to call Chrome built-in AI (Writer, Translator, etc.), you may need a Chrome version that supports the APIs, and possibly an origin trial token. See project docs.
- Do not commit `.env` or secrets to your repo.
