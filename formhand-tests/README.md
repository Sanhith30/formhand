# Formhand tests

These check `../formhand/content.js` and the package itself, so you notice when a Google or Chrome
update (or a packaging slip) breaks something.

    npm install      # once
    npm test

## What is checked
- Fill, undo and "Save answers from this page" on text, radio, checkbox and dropdown pages
- Safety rules: OTP/ID/bank fields never filled, ID/bank answers auto-sensitive
- Package: every file the manifest and pages reference exists, icons are real PNGs,
  no personal answers file inside the extension folder
- The page-sample saver scrubs values and emails and the result still scans

## Two kinds of sample
1. `samples/text|radio|checkbox|dropdown.html` are MOCK pages written from my understanding of
   Google Forms' markup. They prove the logic works; they cannot prove Google hasn't changed.
2. `samples/real-*.html` are REAL forms you save yourself. These are the true safety net, and the
   only part I cannot do for you.

## Saving a real sample (about 30 seconds per form)
1. Open the real form in Chrome (a text form, a radio form, a checkbox form, a dropdown form).
2. Click Formhand > **Save test sample**. It downloads `real-<site>-<date>.html` with scripts,
   typed values, emails and long numbers removed.
3. Open the file and check for anything private (the form's own text is kept).
4. Move it into `samples/`, then run `npm test`. It must detect the questions.

## Quick check without Node
On any real form click the extension > **Check what it can see**. After Chrome or Google updates,
zero questions or wrong types means the markup changed and `classifyGoogleItem` in content.js needs a tweak.

Test data in `profile.json` is fake.
