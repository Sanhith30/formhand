// Regression tests for formhand/content.js.   Run:  npm install && npm test
// Pages in samples/ named real-*.html are scan-only checks of REAL forms (see README).
const { JSDOM } = require('jsdom');
const fs = require('fs'), path = require('path');
const behaviour = require('./behaviour');
const SRC = fs.readFileSync(path.join(__dirname, '..', 'formhand', 'content.js'), 'utf8');
const profile = require('./profile.json');

let pass = 0, fail = 0;
const ok = (name, cond) => { cond ? pass++ : fail++; console.log((cond ? 'PASS  ' : 'FAIL  ') + name); };

function load(file) {
  const html = fs.readFileSync(path.join(__dirname, 'samples', file), 'utf8');
  const w = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true }).window;
  behaviour(w);
  w.eval(SRC);
  return w;
}
const item = (w, q) => [...w.document.querySelectorAll('[role=listitem]')].find(li => li.querySelector('[role=heading]').textContent.trim().startsWith(q));
const text = (w, q) => item(w, q).querySelector('input,textarea').value;
const chosen = (w, q) => [...item(w, q).querySelectorAll('[aria-checked=true],[role=option][aria-selected=true]')]
  .map(x => x.getAttribute('data-value') || x.getAttribute('data-answer-value')).filter(Boolean);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

(async () => {
  // ---- text ----
  let w = load('text.html');
  let scan = await w.__ffRun([], 'scan');
  ok('text: scan sees 6 text questions', scan.found === 6 && scan.items.every(i => i.type === 'text'));
  await w.__ffRun(profile, 'fill');
  ok('text: name', text(w, 'Full name') === 'Test Student');
  ok('text: email', text(w, 'Email') === 'test@example.com');
  ok('text: phone', text(w, 'Phone') === '9000000000');
  ok('text: DD/MM/YYYY -> ISO in date field', text(w, 'Date of birth') === '2005-04-30');
  ok('text: number field', text(w, '10th Percentage') === '92.4');
  ok('text: textarea', text(w, 'Tell us') === 'Hello, I am a test student.');
  let u = await w.__ffRun(profile, 'undo');
  ok('text: undo clears everything', u.failed === 0 && ['Full name', 'Email', 'Phone', 'Date of birth', '10th Percentage', 'Tell us'].every(q => text(w, q) === ''));

  // ---- radio ----
  w = load('radio.html');
  scan = await w.__ffRun([], 'scan');
  ok('radio: scan sees 3 radio questions', scan.found === 3 && scan.items.every(i => i.type === 'radio'));
  await w.__ffRun(profile, 'fill');
  ok('radio: Gender Male', same(chosen(w, 'Gender'), ['Male']));
  ok('radio: B-Tech matches B.Tech', same(chosen(w, 'Degree'), ['B.Tech']));
  ok('radio: backlogs 0 -> "No" via other values', same(chosen(w, 'Do you have'), ['No']));
  u = await w.__ffRun(profile, 'undo');
  ok('radio: undo clears', u.failed === 0 && ['Gender', 'Degree', 'Do you have'].every(q => chosen(w, q).length === 0));
  // learning: pick by hand, then collect
  item(w, 'Gender').querySelector('[data-value=Female]').click();
  let c = await w.__ffRun([], 'collect');
  ok('radio: collect reads the selected option', c.items.some(i => i.q === 'Gender' && i.value === 'Female'));

  // ---- checkbox ----
  w = load('checkbox.html');
  scan = await w.__ffRun([], 'scan');
  ok('checkbox: scan sees 1 checkbox question', scan.found === 1 && scan.items[0].type === 'checkbox');
  await w.__ffRun(profile, 'fill');
  ok('checkbox: ticks English, Telugu, Hindi only', same(chosen(w, 'Languages'), ['English', 'Telugu', 'Hindi']));
  u = await w.__ffRun(profile, 'undo');
  ok('checkbox: undo unticks', u.failed === 0 && chosen(w, 'Languages').length === 0);
  item(w, 'Languages').querySelector('[data-answer-value=English]').click();
  item(w, 'Languages').querySelector('[data-answer-value=Tamil]').click();
  c = await w.__ffRun([], 'collect');
  ok('checkbox: collect reads ticked options', c.items.some(i => i.q === 'Languages known' && i.value === 'English, Tamil'));

  // ---- dropdown (experimental) ----
  w = load('dropdown.html');
  scan = await w.__ffRun([], 'scan');
  ok('dropdown: scan sees 2 dropdowns', scan.found === 2 && scan.items.every(i => i.type === 'dropdown'));
  await w.__ffRun(profile, 'fill');
  ok('dropdown: Branch -> CSE via other values', same(chosen(w, 'Branch'), ['CSE']));
  ok('dropdown: "4th" -> "4th Year"', same(chosen(w, 'Current year'), ['4th Year']));
  u = await w.__ffRun(profile, 'undo');
  ok('dropdown: undo returns to "Choose"', u.failed === 0 && chosen(w, 'Branch').length === 0 && chosen(w, 'Current year').length === 0);
  item(w, 'Branch').querySelector('[role=listbox]').click();
  item(w, 'Branch').querySelector('[data-value=ECE]').click();
  c = await w.__ffRun([], 'collect');
  ok('dropdown: collect reads the chosen option', c.items.some(i => i.q === 'Branch' && i.value === 'ECE'));

  // ---- package sanity ----
  const ext = path.join(__dirname, '..', 'formhand');
  const man = JSON.parse(fs.readFileSync(path.join(ext, 'manifest.json'), 'utf8'));
  const refs = [man.action.default_popup, man.options_ui.page, ...Object.values(man.icons), ...Object.values(man.action.default_icon)];
  for (const page of ['popup.html', 'options.html']) {
    const h = fs.readFileSync(path.join(ext, page), 'utf8');
    for (const m of h.matchAll(/(?:src|href)="([^"]+)"/g)) refs.push(m[1]);
  }
  const missing = [...new Set(refs)].filter(f => !fs.existsSync(path.join(ext, f)));
  ok('manifest/pages: every referenced file exists' + (missing.length ? ` (missing: ${missing})` : ''), missing.length === 0);
  ok('manifest: icons are real PNGs', Object.values(man.icons).every(f => fs.readFileSync(path.join(ext, f)).slice(1, 4).toString() === 'PNG'));
  ok('privacy: no personal answers file inside the extension folder', !fs.existsSync(path.join(ext, 'my-answers.json')));
  ok('privacy: store.js fetches no bundled file', !/fetch\(/.test(fs.readFileSync(path.join(ext, 'store.js'), 'utf8')));

  // ---- sensitive handling ----
  const vm = require('vm');
  const ctx = { crypto: require('crypto').webcrypto, chrome: {} };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ext, 'store.js'), 'utf8') + ';this.isSens=isSens;this.starterProfile=starterProfile;', ctx);
  ok('sensitive: Aadhaar/PAN/bank/IFSC/passport answers are auto-sensitive',
    ['Aadhaar number', 'PAN', 'Bank account number', 'IFSC code', 'Passport number'].every(l => ctx.isSens({ label: l, aliases: [] })));
  ok('sensitive: only Category is sensitive in the starter list',
    ctx.starterProfile().filter(e => ctx.isSens(e)).map(e => e.label).join() === 'Category');

  const loadHtml = html => { const x = new JSDOM(html, { runScripts: 'outside-only' }).window; behaviour(x); x.eval(SRC); return x; };
  w = loadHtml(`<body>
    <div role="listitem"><div role="heading">Aadhaar number</div><input type="text"></div>
    <div role="listitem"><div role="heading">Willing to relocate (Pan India)</div><div role="radiogroup">
      <div role="radio" data-value="Yes" aria-label="Yes" aria-checked="false"></div>
      <div role="radio" data-value="No" aria-label="No" aria-checked="false"></div></div></div></body>`);
  const sens = [{ label: 'Aadhaar number', value: '1234 5678 9012', aliases: ['aadhaar number'], alts: [] },
                { label: 'Willing to relocate', value: 'Yes', aliases: [], alts: [] }];
  const rep = await w.__ffRun(sens, 'fill');
  ok('never-fill: Aadhaar field stays empty even with a saved value', text(w, 'Aadhaar') === '' && rep.skipped.some(x => /Never filled/.test(x.why)));
  ok('never-fill: "Pan India" on a job form is NOT blocked', same(chosen(w, 'Willing'), ['Yes']));

  // ---- snapshot (the tool for saving real samples) ----
  w = load('text.html');
  w.document.body.insertAdjacentHTML('beforeend', '<p>Signed in as owner@gmail.com 9876543210</p>');
  await w.__ffRun(profile, 'fill');
  const snap = (await w.__ffRun([], 'snapshot')).html;
  ok('snapshot: typed values, highlights and inline styles are gone', !snap.includes('Test Student') && !snap.includes('data-ff-mark') && !/style=/.test(snap));
  ok('snapshot: email and long numbers are redacted', !snap.includes('owner@gmail.com') && !snap.includes('9876543210') && snap.includes('redacted@example.com'));
  ok('snapshot: keeps the question structure', (snap.match(/role="listitem"/g) || []).length === 6);
  const w2 = new JSDOM(snap, { runScripts: 'outside-only' }).window; w2.eval(SRC);
  ok('snapshot: re-loads and scans the same', (await w2.__ffRun([], 'scan')).found === 6);

  // ---- real forms you saved: must at least be detected ----
  for (const f of fs.readdirSync(path.join(__dirname, 'samples')).filter(n => /^real-.*\.html$/.test(n))) {
    const r = await load(f).__ffRun([], 'scan');
    const types = r.items.reduce((a, i) => (a[i.type] = (a[i.type] || 0) + 1, a), {});
    ok(`${f}: detects questions (${JSON.stringify(types)})`, r.found > 0);
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
