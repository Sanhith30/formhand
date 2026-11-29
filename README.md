<a id="top"></a>

<div align="center">

# Formhand

### Type your details once. Fill any form in one click.
**Review it. Submit it yourself.**

<br>

![Version](https://img.shields.io/badge/Version-0.4.1-1f4fd8?style=for-the-badge)
![Chrome](https://img.shields.io/badge/Chrome-desktop-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-ff6f00?style=for-the-badge)
![Privacy](https://img.shields.io/badge/Privacy-100%25%20local-1e7d4f?style=for-the-badge)
![Never submits](https://img.shields.io/badge/Never-submits%20forms-b42318?style=for-the-badge)
![Tests](https://img.shields.io/badge/Tests-35%20passing-2ea44f?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)

<br>

<a href="#install-free">Install</a> &nbsp;|&nbsp;
<a href="#quick-start-3-minutes">Quick start</a> &nbsp;|&nbsp;
<a href="#features">Features</a> &nbsp;|&nbsp;
<a href="#safety-and-privacy">Privacy</a> &nbsp;|&nbsp;
<a href="#troubleshooting-and-faq">FAQ</a>

</div>

<br>

> [!IMPORTANT]
> **Early version (0.4.1).** Unofficial, not affiliated with Google. The logic is tested on mock pages; testing on more real forms is ongoing. Built for **desktop Chrome** (other Chromium browsers such as Edge or Brave should work but are untested). Not for phones.

---

## Why Formhand?

Link after link on WhatsApp, in college groups, from recruiters, and every form asks for the **same** name, phone, marks and profile links.

| Without Formhand | With Formhand |
|---|---|
| Retype the same details on every form | Save them **once** |
| Copy and paste from notes, field by field | **One click** fills what it recognises |
| Browser autofill misses custom questions | Understands **different wordings** of the same question |
| Easy to paste the wrong thing | Colour-coded **review**, with Undo |
| Auto-fill tools that may submit for you | **Never submits.** You always press Submit |

---

## How it works

```mermaid
flowchart LR
    A["Save your answers once"] --> B["Open a form"]
    B --> C["Click Formhand"]
    C --> D{"Does it recognise the question?"}
    D -- "Sure" --> E["Green: filled"]
    D -- "Close" --> F["Amber: filled, please check"]
    D -- "Unsure or unknown" --> G["Red: left blank for you"]
    E --> H["You review everything"]
    F --> H
    G --> H
    H --> I["You press Submit"]

    classDef green fill:#1e7d4f,stroke:#1e7d4f,color:#ffffff
    classDef amber fill:#b7791f,stroke:#b7791f,color:#ffffff
    classDef red fill:#b42318,stroke:#b42318,color:#ffffff
    classDef final fill:#1f4fd8,stroke:#1f4fd8,color:#ffffff
    class E green
    class F amber
    class G red
    class I final
```

1. **You save your answers once**, for example "Phone = 9xxxxxxxxx".
2. **You open a form** and click the Formhand icon.
3. **Formhand reads the questions** and compares each with your saved answers, including other ways of wording them ("Mobile No.", "Contact number", "Phone (WhatsApp)").
4. **It fills what it is sure about**, marks what to double-check, and leaves unknown questions empty.
5. **You review and press Submit.** Formhand has no code that clicks Submit or Next.

> [!NOTE]
> If it is not sure which answer a question wants (for example "Mobile number (WhatsApp)" could mean your phone *or* your WhatsApp number), it leaves the question **blank** rather than guess.

---

## Features

| | | |
|---|---|---|
| **One-click fill**<br>Fill from the toolbar button | **Colour-coded review**<br>Green, amber and red show what to check | **Undo last fill**<br>Wrong fill? One click clears it |
| **Different wordings**<br>"Mobile No." matches "Contact number" | **Other values**<br>Branch can be "Computer Science and Engineering" *and* "CSE" | **Safety words**<br>"Phone of your guardian" never gets *your* number |
| **Learns from you**<br>Save answers you typed by hand | **Questions I couldn't match**<br>A list to teach it new wordings | **Sensitive answers**<br>Filled only when you tick a box |
| **Never-fill fields**<br>Passwords, OTP, cards, Aadhaar, PAN, bank | **100% local**<br>No server, no account, no tracking | **Self-checks**<br>*Check what it can see* and *Save test sample* |

---

## Install (free)

Formhand is not in a browser store yet. Install it from this page, no payment needed:

1. Open the **[Releases](../../releases/latest)** page and download `formhand-extension-*.zip`.
2. **Unzip** it. You get a folder containing `manifest.json` and an `icons` folder. Keep it where it is; Chrome loads it from there.
3. In Chrome open `chrome://extensions` and turn on **Developer mode** (top right).
4. Click **Load unpacked** and choose the unzipped folder.
5. Pin the Formhand icon (puzzle-piece menu, then the pin) so it is easy to reach.

> [!TIP]
> **Updating:** download the newer zip, replace the folder's contents, then click the reload icon on Formhand in `chrome://extensions`. Your saved answers are kept.

Chrome may show a reminder about developer-mode extensions. That is normal for extensions installed this way.

---

## Quick start (3 minutes)

| Step | What to do |
|:---:|---|
| **1** | Click the Formhand icon, then **Edit my answers** |
| **2** | Fill in the values you want reused (name, email, phone, college, marks...). Leave the rest blank. You can also **Import** a file you exported earlier |
| **3** | Open a form, for example a Google Form link from WhatsApp, in desktop Chrome |
| **4** | Click the Formhand icon, then **Fill from my answers** |
| **5** | Check the highlights, fix anything wrong, then press **Submit** yourself |

---

## Setting up your answers

Each saved answer has five parts:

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
- **New wording?** Answer the question by hand, then click **Save answers from this page**, or add the wording from the *Questions I couldn't match* list on the answers page.
- **Back it up:** use **Export** now and then and keep the file somewhere safe and private. Browser data can be lost if you reset your profile.

---

## What the colours mean

| Marker on the form | Meaning | What to do |
|:---:|---|---|
| ![Green](https://img.shields.io/badge/Green-1e7d4f?style=flat-square) | Confident match | Glance at it |
| ![Amber](https://img.shields.io/badge/Amber-b7791f?style=flat-square) | Close match, or an *other value* was used | Check it carefully |
| ![Red](https://img.shields.io/badge/Red%20dashed-b42318?style=flat-square) | No safe answer: unknown question, ambiguous, blank saved answer, or sensitive | Answer it yourself |
| ![None](https://img.shields.io/badge/No%20outline-8a96a3?style=flat-square) | Already answered, unsupported, or a never-fill field | Nothing, or fill by hand |

---

## What it can and cannot fill

| Question type | Status | Notes |
|---|:---:|---|
| Short answer, paragraph | ![High](https://img.shields.io/badge/High-1e7d4f?style=flat-square) | |
| Email, phone, number, URL | ![High](https://img.shields.io/badge/High-1e7d4f?style=flat-square) | Number fields need a plain number |
| Date | ![Good](https://img.shields.io/badge/Good-5a9e3a?style=flat-square) | Saved day first; converted for date fields |
| Multiple choice (radio) | ![Good](https://img.shields.io/badge/Good-5a9e3a?style=flat-square) | Matches option text, or an *other value* |
| Checkboxes | ![Medium](https://img.shields.io/badge/Medium-b7791f?style=flat-square) | Only ever ticks, never unticks |
| Dropdown | ![Experimental](https://img.shields.io/badge/Experimental-1f4fd8?style=flat-square) | Google's dropdown is a custom widget and may need tweaks |
| Time, grids, multi-part answers | ![Not supported](https://img.shields.io/badge/Not%20supported-8a96a3?style=flat-square) | Fill by hand |
| File upload | ![Not supported](https://img.shields.io/badge/Not%20supported-8a96a3?style=flat-square) | Fill by hand |
| CAPTCHA | ![Never](https://img.shields.io/badge/Never-b42318?style=flat-square) | By design |
| Passwords, OTP, card, Aadhaar, PAN, passport, bank, IFSC, UPI | ![Never](https://img.shields.io/badge/Never-b42318?style=flat-square) | Deliberately blocked |
| Sites other than Google Forms | ![Best effort](https://img.shields.io/badge/Best%20effort-b7791f?style=flat-square) | Plain text fields and select boxes via labels; radio and checkbox groups are not handled |

---

## How matching works

Formhand does **not** use AI and sends nothing anywhere. It uses simple, predictable rules:

1. **Clean up** the question: lower-case, drop symbols and filler words ("please enter your..."), read "Father's" as "father" and "tenth" as "10th".
2. **Compare words** with each saved answer's name and wordings. The **same words** give green; a **close** match gives amber.
3. **Safety words:** if the question mentions someone or something else (guardian, father, mother, emergency, alternate, 10th, 12th, school, permanent...) and your saved wording does not, it will not match.
4. **Ambiguity:** if two answers fit equally well, it leaves the question blank for you.
5. **Choices:** for radio, checkbox and dropdown questions it compares your value, then each *other value*, with the option texts. "B-Tech" matches "B.Tech", and "4th" matches "4th Year".
6. **Never-fill list:** passwords, OTP, card, ID and bank fields are skipped before any matching.

---

## Safety and privacy

> [!WARNING]
> **Forms can be scams.** A link from an unknown sender can imitate a real form. Formhand shows the site's address in its popup and warns when the page is not a Google Form, but *you* decide whether to trust a form.

- **It never submits.** The only things it clicks are answer options (radio, checkbox, dropdown). There is no code that clicks Submit, Next or Send.
- **Everything stays on your computer** (`chrome.storage.local`). No server, no account, no analytics, no network requests. See [PRIVACY.md](PRIVACY.md).
- **Not encrypted on disk.** Chrome stores extension data unencrypted, so avoid saving highly sensitive details and be careful on shared computers.
- **Your data file:** never commit or share your exported answers file.

**Permissions**

| Permission | Why it is needed |
|---|---|
| `activeTab` | Act on the page you are viewing, only when you click the icon |
| `scripting` | Run the fill logic on that page |
| `storage` | Keep your answers in your browser |

---

## Troubleshooting and FAQ

<details>
<summary><b>The extension will not load ("Could not load icon" or a manifest error)</b></summary>
<br>
Choose the folder that directly contains <code>manifest.json</code> and <code>icons/</code>. Use the release zip, not individual files.
</details>

<details>
<summary><b>Nothing is filled</b></summary>
<br>
Reload the form and try again. Click <b>Check what it can see</b>. If it lists no questions on a Google Form, Google may have changed its page structure (see Known limitations).
</details>

<details>
<summary><b>A field was filled with the wrong answer</b></summary>
<br>
Click <b>Undo last fill</b>, then fix the wording on the answers page. Amber means "check it": that is where wrong guesses hide.
</details>

<details>
<summary><b>A field stayed red or blank</b></summary>
<br>
It is a new question, an ambiguous one, a sensitive answer, or you have not saved a value for it yet. Add the wording or value, or fill it by hand.
</details>

<details>
<summary><b>Dates are not filling</b></summary>
<br>
Save the date day first (<code>30/04/2005</code>). Date fields need a recognisable day, month and year.
</details>

<details>
<summary><b>Dropdowns do not fill</b></summary>
<br>
Dropdown support is experimental. Use <b>Check what it can see</b> to confirm it detects the question, then report how that form behaves.
</details>

<details>
<summary><b>Can I use it on my phone?</b></summary>
<br>
No. Chrome on phones does not support extensions like this.
</details>

<details>
<summary><b>Does it use AI?</b></summary>
<br>
No. It uses plain word-matching rules that run on your computer.
</details>

---

## Known limitations

- **Google can change its form markup at any time**, which may break filling until Formhand is updated. Use **Check what it can see** after Chrome or Google updates.
- Automated tests use mock pages; **real-form testing is still growing**.
- Dropdowns are experimental; file uploads, grids, time questions and CAPTCHA are not supported.
- Data is stored unencrypted on your computer.
- Desktop only.

---

## For developers

**Project layout**

```
formhand/            the extension (load this folder in Chrome)
├── manifest.json    Manifest V3; no automatic content scripts
├── content.js       scans the page, matches, fills, undoes
│                    (modes: fill, undo, scan, collect, snapshot, clear)
├── popup.html/.js   toolbar popup: fill, undo, check, save sample
├── options.html/.js answers editor, import/export, settings
├── store.js         storage helpers, starter answers, sensitive-data rules
└── style.css, icons/

formhand-tests/      regression tests (Node + jsdom) and sample pages
```

**Run the tests**

```bash
cd formhand-tests
npm install
npm test
```

They cover filling, undo and learning on text, radio, checkbox and dropdown pages, the safety rules, and package checks (every referenced file exists, no personal data file inside the extension). The sample pages are mocks of Google's markup. To test against real forms, click **Save test sample** on a form, check the file for private text, and place it in `formhand-tests/samples/` as `real-*.html`.

**Releasing:** bump `version` in `formhand/manifest.json`, run the tests, zip the *contents* of `formhand/` (so `manifest.json` is at the top level), and publish a GitHub release with the zip attached.

---

## Roadmap

- [x] One-click fill with colour-coded review
- [x] Undo, other values, learning from your answers
- [x] Safety rules for sensitive and ID/bank fields
- [x] Self-checks and regression tests
- [ ] More real-form samples and fixes as Google changes
- [ ] Keyboard shortcut and backup reminders
- [ ] Optional passphrase encryption for saved answers
- [ ] Edge Add-ons and Chrome Web Store listings
- [ ] Optional on-device smart matching for unusual wordings

---

## License and disclaimer

Released under the **MIT License**. See [LICENSE](LICENSE).

Formhand is provided as is, with no warranty. It is an independent project and is not affiliated with or endorsed by Google. **Always review every answer before you submit a form.**

<br>

<div align="center">

**Made for everyone tired of typing the same details again and again**

[Back to top](#top)

</div>
