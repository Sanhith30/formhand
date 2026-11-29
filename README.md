# Formhand

**Type your details once. Fill any form in one click. Review. Submit it yourself.**

Formhand is a small browser extension that fills web forms from answers you saved once. It was built for the common situation of receiving link after link to Google Forms (on WhatsApp, in college groups, from recruiters) that all ask for the same name, phone number, marks and links.

It recognises the questions it knows, highlights the ones it is unsure about, leaves the rest for you, and **never submits anything**. You always review and press Submit yourself.

> **Status:** early version (0.5.0). Unofficial, not affiliated with Google. The logic is tested on mock pages; testing on more real forms is ongoing. Desktop Chrome is the target; other Chromium browsers (Edge, Brave) should work but are untested. Does not work on phones.

---

## Table of contents
1. [What problem does it solve?](#what-problem-does-it-solve)
2. [How it works (in plain language)](#how-it-works-in-plain-language)
3. [Features](#features)
4. [Install (free)](#install-free)
5. [Quick start (3 minutes)](#quick-start-3-minutes)
6. [The floating button](#the-floating-button)
7. [Setting up your answers](#setting-up-your-answers)
8. [What the colours mean](#what-the-colours-mean)
9. [What it can and cannot fill](#what-it-can-and-cannot-fill)
10. [How matching works](#how-matching-works)
11. [Safety and privacy](#safety-and-privacy)
12. [Troubleshooting and FAQ](#troubleshooting-and-faq)
13. [Known limitations](#known-limitations)
14. [For developers](#for-developers)
15. [Roadmap](#roadmap)
16. [License and disclaimer](#license-and-disclaimer)

---

## What problem does it solve?
Many forms ask the same things again and again: name, email, phone, college, branch, 10th and 12th percentage, LeetCode or GitHub links. Browser autofill handles a few standard fields but misses custom questions, and snippet tools do not know which field is which. Formhand fills the questions it recognises, from *your* saved answers, and tells you honestly about the ones it could not.

## How it works (in plain language)
1. **You save your answers once**, for example "Phone = 9xxxxxxxxx".
2. **You open a form** and click the Formhand button.
3. **Formhand reads the questions on the page** and compares each one with your saved answers, including other ways of wording the same question ("Mobile No.", "Contact number", "Phone (WhatsApp)").
4. **It fills what it is sure about**, marks the ones you should double-check, and leaves unknown questions empty.
5. **You review everything and press Submit.** Formhand has no code that clicks Submit or Next.

If it is not sure which answer a question wants (for example "Mobile number (WhatsApp)" could mean your phone or your WhatsApp number), it leaves the question blank rather than guess.

## Features
- **One-click fill** from the toolbar button, or from an optional **floating button** on Google Forms.
- **Colour-coded review**: green (confident), amber (please check), red dashes (yours to answer).
- **Understands different wordings** of the same question, with safety rules so "Phone number of your guardian" never gets your own number.
- **Other values for choice questions**: save "Computer Science and Engineering" and also "CSE", so a dropdown that lists only "CSE" still works.
- **Undo last fill** in one click.
- **Learns from you**: *Save answers from this page* stores answers you typed by hand; the answers page lists questions it could not match so you can add them as new wordings.
- **Sensitive answers** are only filled when you tick a box, and ID/bank-looking answers are treated as sensitive automatically.
- **Never fills** passwords, OTPs, card numbers, Aadhaar, PAN, passport or bank fields.
- **Private by design**: everything stays in your browser. No server, no account, no analytics.
- **Self-checks**: *Check what it can see* lists what the extension detects on a form; *Save test sample* saves a scrubbed copy of a page for the tests.

## Install (free)
Formhand is not in a browser store yet. Install it from this page:

1. Open the **Releases** page of this repository and download `formhand-extension-*.zip`.
2. Unzip it. You get a folder that contains `manifest.json` and an `icons` folder. Keep the folder where it is; Chrome loads it from there.
3. In Chrome open `chrome://extensions` and turn on **Developer mode** (top right).
4. Click **Load unpacked** and choose the unzipped folder.
5. Pin the Formhand icon (puzzle-piece menu, then the pin) so it is easy to reach.

**Updating:** download the newer zip, replace the folder's contents, then click the reload icon on Formhand in `chrome://extensions`. Your saved answers are kept.

Chrome may show a reminder about developer-mode extensions. That is normal for extensions installed this way.

## Quick start (3 minutes)
1. Click the Formhand icon, then **Edit my answers**.
2. Fill in the values you want reused (name, email, phone, college, marks...). Leave the rest blank. You can also **Import** a file you exported earlier.
3. Open a form (for example a Google Form link from WhatsApp, opened in desktop Chrome).
4. Click the Formhand icon, then **Fill from my answers**.
5. Check the highlights, fix anything wrong, then press **Submit** yourself.

## The floating button
An optional round button on Google Forms, so you do not have to open the toolbar menu.

**Turn it on:** Formhand icon, **Edit my answers**, tick **Show a floating Formhand button on Google Forms**. Chrome asks for permission to read `docs.google.com/forms` pages; allow it, then reload any open form.

**Use it:**
- It appears at the bottom right of forms you fill in. Drag it anywhere; it remembers the spot.
- Click it to fill. A small panel shows what was filled and what needs you, with **Undo** and **Hide button**.
- On a multi-page form, click it again on each page.

**Good to know:**
- It is **off by default**. Without it, Formhand touches a page only when you click the toolbar icon.
- It appears only on pages where you answer a form, not in the form editor or after you submit.
- It **never fills sensitive answers**; use the toolbar button (with *Include sensitive answers* ticked) for those.
- Only a real click from you triggers it; a web page's own scripts cannot press it.
- Turn it off in the same place; Formhand then gives the permission back.

## Setting up your answers
Each saved answer has:

| Part | What it is | Example |
|---|---|---|
| **Name** | What the answer is | `Phone` |
| **Value** | What gets typed or chosen | `9xxxxxxxxx` |
| **Other wordings** | Other ways forms ask for it, one per line | `mobile number`, `contact no` |
| **Other values** | Extra values to try on *choice* questions, one per line | `CSE`, `CS` (for Branch) |
| **Sensitive** | Fill only when you tick *Include sensitive answers* | Category |

**Tips**
- **Dates:** write day first, like `30/04/2005`. Date fields get the right format automatically.
- **Percentages and marks:** plain numbers (`92.4`), not `92%`, so number fields accept them.
- **Checkbox questions:** separate several choices with commas (`English, Telugu, Hindi`).
- **Yes/No questions:** put the main value first and the yes/no form in *Other values*. Example: Active backlogs `0`, other values `No`, `None`.
- **New wording?** Answer the question by hand, then use **Save answers from this page**, or add the wording from the *Questions I couldn't match* list on the answers page.
- **Back it up:** use **Export** now and then and keep the file somewhere safe and private. Browser data can be lost if you reset your profile.

## What the colours mean
| Marker on the form | Meaning | What to do |
|---|---|---|
| **Green outline** | Confident match | Glance at it |
| **Amber outline** | Close match, or an *other value* was used | Check it carefully |
| **Red dashed outline** | No safe answer: unknown question, ambiguous, blank saved answer, or sensitive | Answer it yourself |
| *(no outline)* | Already answered, unsupported, or never-fill field | Nothing, or fill by hand |

## What it can and cannot fill
| Question type | Reliability | Notes |
|---|---|---|
| Short answer, paragraph | High | |
| Email, phone, number, URL | High | Number fields need a plain number |
| Date | Medium-high | Saved as day first; converted for date fields |
| Multiple choice (radio) | Medium-high | Matches option text, or an *other value* |
| Checkboxes | Medium | Only ever ticks, never unticks |
| Dropdown | **Experimental** | Google's dropdown is a custom widget and may need tweaks |
| Time, grids, multi-part answers | Not supported | Fill by hand |
| File upload | Not supported | Fill by hand |
| CAPTCHA | Never | By design |
| Passwords, OTP, card, Aadhaar, PAN, passport, bank, IFSC, UPI | Never | Deliberately blocked |
| Sites other than Google Forms | Best effort | Plain text fields and select boxes via labels; radio/checkbox groups are not handled |

## How matching works
Formhand does not use AI or send anything anywhere. It uses simple, predictable rules:

1. **Clean up** the question: lower-case, drop symbols and filler words ("please enter your..."), read "Father's" as "father", "tenth" as "10th".
2. **Compare words** with each saved answer's name and wordings. The **same words** give a green match; a **close** match gives amber.
3. **Safety words:** if the question mentions someone or something else (guardian, father, mother, emergency, alternate, 10th, 12th, school, permanent, ...) and your saved wording does not, it will not match.
4. **Ambiguity:** if two answers fit equally well, it leaves the question blank for you.
5. **Choices:** for radio, checkbox and dropdown questions it compares your value (then each *other value*) with the option texts. "B-Tech" matches "B.Tech", and "4th" matches "4th Year".
6. **Never-fill list:** passwords, OTP, card, ID and bank fields are skipped before any matching.

## Safety and privacy
- **It never submits.** The only things it clicks are answer options (radio, checkbox, dropdown). There is no code that clicks Submit, Next or Send.
- **Everything stays on your computer** (`chrome.storage.local`). No server, no account, no analytics, no network requests. See [PRIVACY.md](PRIVACY.md).
- **Not encrypted on disk.** Chrome stores extension data unencrypted, so avoid saving highly sensitive details and be careful on shared computers.
- **Permissions**

| Permission | Why |
|---|---|
| `activeTab` | Act on the page you are viewing, only when you click the icon |
| `scripting` | Run the fill logic on that page |
| `storage` | Keep your answers in your browser |
| `docs.google.com/forms` (**optional**, only if you enable the floating button) | Show the button on Google Forms |

- **Forms can be scams.** A link from an unknown sender can imitate a real form. Formhand shows the site's address in its popup and warns when the page is not a Google Form, but you still decide whether to trust a form.
- **Your data file:** never commit or share your exported answers file.

## Troubleshooting and FAQ
**The extension will not load ("Could not load icon" or manifest error).**
Choose the folder that directly contains `manifest.json` and `icons/`. Use the release zip, not individual files.

**Nothing is filled.**
Reload the form and try again. Click **Check what it can see**. If it lists no questions on a Google Form, Google may have changed its page structure (see Known limitations).

**A field was filled with the wrong answer.**
Click **Undo last fill**, then fix the wording on the answers page. Amber means "check it": that is where wrong guesses hide.

**A field stayed red or blank.**
It is a new question, an ambiguous one, a sensitive answer, or you have not saved a value for it yet. Add the wording or value, or fill it by hand.

**Dates are not filling.**
Save the date day first (`30/04/2005`). Date fields need a recognisable day/month/year.

**Dropdowns do not fill.**
Dropdown support is experimental. Use **Check what it can see** to confirm it detects the question, and report the form's behaviour.

**The floating button is missing.**
Turn it on in *Edit my answers*, allow the permission, and reload the form. It only shows on form pages you answer (not the editor or the thank-you page).

**Can I use it on my phone?**
No. Chrome on phones does not support extensions like this.

**Does it use AI?**
No. It uses plain word-matching rules that run on your computer.

## Known limitations
- **Google can change its form markup at any time**, which may break filling until Formhand is updated. Use **Check what it can see** after Chrome or Google updates.
- The automated tests use mock pages; **real-form testing is still growing**.
- Dropdowns are experimental; file uploads, grids, time questions and CAPTCHA are not supported.
- Data is stored unencrypted on your computer.
- Desktop only.

## For developers
**Project layout**
```
formhand/            the extension (load this folder in Chrome)
  manifest.json      Manifest V3; no automatic content scripts
  content.js         scans the page, matches, fills, undoes (modes: fill, undo, scan, collect, snapshot, clear)
  float.js           the optional floating button (content script, closed shadow DOM)
  popup.html/.js     toolbar popup: fill, undo, check, save sample
  options.html/.js   answers editor, import/export, floating-button switch
  store.js           storage helpers, starter answers, sensitive-data rules
  style.css, icons/  styling and icons
formhand-tests/      regression tests (Node + jsdom) and sample pages
```

**Run the tests**
```
cd formhand-tests
npm install
npm test
```
They cover filling, undo and learning on text/radio/checkbox/dropdown pages, the safety rules, the floating button, the opt-in permission flow, and package checks (every referenced file exists, no personal data file inside the extension). The sample pages are mocks of Google's markup. To test against real forms, click **Save test sample** on a form, check the file for private text, and place it in `formhand-tests/samples/` as `real-*.html`.

**How the floating button is wired:** it is not declared in the manifest. The options page asks for the optional host permission, then registers `store.js`, `content.js` and `float.js` for `https://docs.google.com/forms/*` with `chrome.scripting.registerContentScripts`.

**Releasing:** bump `version` in `formhand/manifest.json`, run the tests, zip the *contents* of `formhand/` (so `manifest.json` is at the top level), update `CHANGELOG.md`, and publish a GitHub release with the zip attached.

## Roadmap
- More real-form samples and fixes as Google changes
- Keyboard shortcut and backup reminders
- Optional passphrase encryption for saved answers
- Edge Add-ons and Chrome Web Store listings
- Optional on-device smart matching for unusual wordings

## License and disclaimer
MIT. See [LICENSE](LICENSE). Formhand is provided as is, with no warranty. It is an independent project and is not affiliated with or endorsed by Google. Always review every answer before you submit a form.

