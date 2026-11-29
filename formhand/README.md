# Formhand (v0.4.1)

Fills a form from your saved answers so you can review it. It never submits anything.

## Install
1. `chrome://extensions` > turn on **Developer mode** > **Load unpacked** > choose THIS `formhand` folder
   (the one containing `manifest.json` and `icons/`). Always use the whole folder from the zip,
   not individual files: the manifest needs `icons/`.
2. Click Formhand > **Edit my answers** > **Import** > choose `my-answers.json` from the separate
   `formhand-private` folder. (Your answers are NOT bundled in the extension.)

## Update an existing install
Replace this folder (same location), reload at `chrome://extensions`. Your saved answers stay.
Re-import only if you want to reset to the merged list.

## Use
1. Open a form in Chrome (desktop), click Formhand, **Fill from my answers**.
2. Green = confident, amber = check it, red dashes = yours to answer.
3. Wrong fill? **Undo last fill**. Not sure what it sees? **Check what it can see**.
4. Press Submit yourself.

After answering new questions by hand, **Save answers from this page** (before submitting) teaches it.

## What's new in 0.4.1
- Your personal answers file is no longer inside the extension. It lives in `formhand-private/`
  and is imported by you. The extension never reads a bundled file.
- ID and bank answers (Aadhaar, PAN, passport, bank, IFSC, UPI, cards) are treated as sensitive
  automatically, even if you forget to tick the box. They fill only when you tick
  "Include sensitive answers".
- Fields asking for Aadhaar, PAN, passport, bank account, IFSC or UPI are never filled at all
  (like OTP and passwords). "Pan India" on job forms is not blocked. To relax this, edit the
  `NEVER` pattern in `content.js`.
- **Save test sample**: one click saves a scrubbed copy of the open form for the tests.
- Fixed a confusing variable name; tests now also check the package (icons, referenced files,
  no personal file inside the extension).

## Privacy
- Data stays in `chrome.storage.local` (this browser, unencrypted on disk).
- Permissions: `activeTab`, `scripting`, `storage`. Nothing runs until you click the icon.
- No code clicks Submit or Next.
- Unmatched questions are remembered from Google Forms only (changeable on the answers page).
- Never share `formhand-private/`.
