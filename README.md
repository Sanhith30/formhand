# Formhand

A small Chrome extension that fills a web form (especially Google Forms) from answers you saved
once. You review everything and press Submit yourself. **It never submits anything.**

> Unofficial: not affiliated with Google. Status: early version (0.4.1). Logic is tested on mock
> pages; testing on more real forms is ongoing. Works on desktop Chrome/Edge only.

## Install (free, from this page)
1. Open the **Releases** page of this repository and download `formhand-extension-*.zip`.
2. Unzip it. You get a folder containing `manifest.json`.
3. In Chrome open `chrome://extensions` and turn on **Developer mode** (top right).
4. Click **Load unpacked** and choose the unzipped folder.
5. Click the Formhand icon > **Edit my answers**, and fill in your details.

To update: download the newer zip, replace the folder, and click reload on `chrome://extensions`.

## Use
1. Open a form, click Formhand, then **Fill from my answers**.
2. Green = confident match, amber = check it, red dashes = yours to answer.
3. Wrong fill? **Undo last fill**. Then press Submit yourself.

## Privacy
Everything stays in your browser. No server, no tracking. See [PRIVACY.md](PRIVACY.md).

## What it will not do
File uploads, CAPTCHA, grids, and fields asking for OTPs, passwords, cards, Aadhaar, PAN,
passport or bank details. Those you fill by hand.

## Tests
See `formhand-tests/README.md` (`npm install`, then `npm test`).

## Known limits
Google Forms can change its page structure at any time, which may break filling until the
extension is updated. Use **Check what it can see** to diagnose.

## License
MIT. See [LICENSE](LICENSE).
