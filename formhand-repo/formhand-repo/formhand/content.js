// Injected only when you click the extension. It never clicks Submit/Next:
// the only things it clicks are answer options (radio, checkbox, dropdown).
(() => {
  const HIGH = 0.95;   // same words after cleanup  -> green
  const MED = 0.6;     // close but not identical   -> amber, "please check"

  const STOP = new Set(['a', 'an', 'the', 'your', 'you', 'please', 'enter', 'provide', 'of', 'is', 'are', 'what', 'whats', 'my', 'kindly', 'give', 'write', 'required', 'question', 'mention', 'type', 'fill', 'in', 'for', 'to', 'and', 'with']);

  // Words that change WHO or WHICH the question is about. If the form has one
  // of these and my saved wording does not, I refuse to match.
  // ("Phone number of guardian" must never get your own number.)
  const RISK = new Set(['guardian', 'parent', 'parents', 'father', 'mother', 'spouse', 'emergency', 'alternate', 'alternative', 'secondary', 'referee', 'reference', 'friend', 'company', 'employer', 'school', '10th', '12th', 'tenth', 'twelfth', 'sibling', 'brother', 'sister', 'permanent', 'previous']);

  // Never filled, whatever is saved.
  // ('Pan India' on job forms is fine, so "pan" is blocked only when it isn't followed by India.)
  const NEVER = /password|\botp\b|one.?time|cvv|card number|captcha|aadhaar|aadhar|\bpan\b(?!\s*-?\s*india)|passport|bank account|account number|ifsc|\bupi\b/i;

  const COLORS = { ok: '#1e7d4f', check: '#b7791f', need: '#b42318' };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  window.__ffUndo = window.__ffUndo || [];   // what the last fill changed, for Undo

  /* ---------- text helpers ---------- */
  const norm = s => (s || '').toLowerCase()
    .replace(/['’]s\b/g, '')
    .replace(/required question|\(required\)/g, ' ')
    .replace(/[.'’`]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

  const ORD = { first: '1st', second: '2nd', third: '3rd', fourth: '4th', fifth: '5th', tenth: '10th', twelfth: '12th' };
  const compactOf = s => norm(s).replace(/ /g, '');   // "B-Tech" and "B.Tech" both become "btech"

  const tokens = s => {
    const all = norm(s).split(' ').filter(Boolean).map(t => ORD[t] || t);
    const kept = all.filter(t => !STOP.has(t));
    return kept.length ? kept : all;
  };

  const clean = s => (s || '').replace(/\s+/g, ' ').replace(/\s*\*\s*$/, '').trim();

  /* ---------- matching a question to a saved answer ---------- */
  function score(q, c) {
    const A = new Set(q), B = new Set(c);
    const inter = [...A].filter(t => B.has(t)).length;
    if (!inter) return 0;
    if (inter === A.size && inter === B.size) return 1;
    for (const t of A) if (RISK.has(t) && !B.has(t)) return 0;
    const jac = inter / (A.size + B.size - inter);
    const cont = Math.min(A.size, B.size) >= 2 ? 0.75 * inter / Math.min(A.size, B.size) : 0;
    return Math.max(jac, cont);
  }

  function match(label, entries) {
    const q = tokens(label);
    if (!q.length) return { status: 'none' };
    const scored = entries
      .map(e => ({ e, s: Math.max(0, ...e.sets.map(c => score(q, c))) }))
      .filter(x => x.s >= MED)
      .sort((a, b) => b.s - a.s);
    if (!scored.length) return { status: 'none' };
    if (scored[1] && scored[1].s >= scored[0].s - 0.05) {
      return { status: 'ambiguous', a: scored[0].e, b: scored[1].e };
    }
    return { status: 'match', entry: scored[0].e, score: scored[0].s };
  }

  // Pick one option (e.g. "B.Tech") from a list of option texts.
  function pickOption(texts, wanted) {
    const W = new Set(tokens(wanted));
    if (!W.size) return { idx: -1, why: 'none' };
    const wc = compactOf(wanted);
    const sc = texts.map((t, i) => {
      if (wc && compactOf(t) === wc) return { i, s: 1 };
      const O = new Set(tokens(t));
      if (wc && O.has(wc)) return { i, s: 0.85 };   // "B-Tech" inside "B.E / B.Tech"
      const inter = [...W].filter(x => O.has(x)).length;
      let s = 0;
      if (inter) {
        if (inter === W.size && inter === O.size) s = 1;
        else if (inter === W.size || inter === O.size) s = 0.85;
        else s = inter / (W.size + O.size - inter);
      }
      return { i, s };
    }).filter(x => x.s >= 0.8).sort((a, b) => b.s - a.s);
    if (!sc.length) return { idx: -1, why: 'none' };
    if (sc[1] && sc[1].s >= sc[0].s - 0.05) return { idx: -1, why: 'ambiguous' };
    return { idx: sc[0].i };
  }

  /* ---------- reading the page ---------- */
  const optText = el => clean(
    el.getAttribute('data-value') ?? el.getAttribute('data-answer-value') ??
    el.getAttribute('aria-label') ?? el.textContent);

  const isRealOption = el => {
    const t = optText(el);
    return t && t !== '__other_option__';
  };

  const uniqByText = els => {
    const seen = new Set();
    return els.filter(el => { const t = optText(el); if (seen.has(t)) return false; seen.add(t); return true; });
  };

  function labelFor(el) {
    const by = el.getAttribute('aria-labelledby');
    const candidates = [
      el.getAttribute('aria-label'),
      by && by.split(/\s+/).map(id => document.getElementById(id)?.textContent || '').join(' '),
      el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`)?.textContent,
      el.closest('label')?.textContent,
      el.placeholder,
      el.name
    ];
    return clean(candidates.find(c => c && c.trim()) || '');
  }

  const TEXTY = 'input:not([type="hidden"]):not([type="radio"]):not([type="checkbox"]):not([type="file"]):not([type="password"]):not([type="submit"]):not([type="button"]):not([type="reset"]):not([type="image"]):not([type="range"]):not([type="color"])';

  function classifyGoogleItem(li, label) {
    const groups = li.querySelectorAll('[role="radiogroup"]');
    const radios = [...li.querySelectorAll('[role="radio"]')];
    if (groups.length > 1) return { type: 'unsupported', label, box: li, why: 'Grid question: fill by hand' };
    if (radios.length) {
      const opts = radios.filter(isRealOption);
      return { type: 'radio', label, box: li, opts, texts: opts.map(optText) };
    }
    const checks = [...li.querySelectorAll('[role="checkbox"]')].filter(isRealOption);
    if (checks.length) return { type: 'checkbox', label, box: li, opts: checks, texts: checks.map(optText) };
    const lb = li.querySelector('[role="listbox"]');
    if (lb && !li.querySelector(TEXTY)) return { type: 'dropdown', label, box: li, lb };
    if (/Add file/i.test(li.textContent) && !li.querySelector(TEXTY)) {
      return { type: 'unsupported', label, box: li, why: 'File upload: do it yourself' };
    }
    const inputs = [...li.querySelectorAll(`${TEXTY}, textarea`)].filter(i => !i.disabled && !i.readOnly);
    if (inputs.length === 1) return { type: 'text', label, box: li, input: inputs[0] };
    if (inputs.length > 1 || lb) return { type: 'unsupported', label, box: li, why: 'Multi-part answer (e.g. time): fill by hand' };
    return null; // a heading or description block, nothing to fill
  }

  function getFields() {
    const out = [];
    // Google Forms: each question is a role="listitem" with a role="heading".
    for (const li of document.querySelectorAll('div[role="listitem"]')) {
      const h = li.querySelector('[role="heading"]');
      if (!h) continue;
      const f = classifyGoogleItem(li, clean(h.textContent));
      if (f) out.push(f);
    }
    if (out.length) return out;

    // Any other form: use labels, aria-labels, placeholders.
    for (const el of document.querySelectorAll(`${TEXTY}, textarea, select`)) {
      if (el.disabled || el.readOnly || el.offsetParent === null) continue;
      const ac = (el.getAttribute('autocomplete') || '').toLowerCase();
      const label = labelFor(el);
      if (/cc-|password|one-time-code/.test(ac)) continue;
      if (el.tagName === 'SELECT') {
        const opts = [...el.options].filter(o => o.value !== '' && o.text.trim());
        out.push({ type: 'select', label, box: el, input: el, opts, texts: opts.map(o => clean(o.text)) });
      } else {
        out.push({ type: 'text', label, box: el, input: el });
      }
    }
    return out;
  }

  /* ---------- state helpers ---------- */
  function isFilled(f) {
    if (f.type === 'text') return !!f.input.value.trim();
    if (f.type === 'select') return !!f.input.value;
    if (f.type === 'radio' || f.type === 'checkbox') return f.opts.some(o => o.getAttribute('aria-checked') === 'true');
    if (f.type === 'dropdown') {
      return [...f.box.querySelectorAll('[role="option"][aria-selected="true"]')]
        .some(o => (o.getAttribute('data-value') || '').trim());
    }
    return false;
  }

  function mark(el, kind) {
    el.style.outline = `2px ${kind === 'need' ? 'dashed' : 'solid'} ${COLORS[kind]}`;
    el.style.outlineOffset = '4px';
    el.setAttribute('data-ff-mark', kind);
  }

  function clearMarks() {
    for (const el of document.querySelectorAll('[data-ff-mark]')) {
      el.style.outline = ''; el.style.outlineOffset = ''; el.removeAttribute('data-ff-mark');
    }
  }

  function setNativeValue(el, v) {
    const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  const whyText = (why, v) => why === 'ambiguous'
    ? `“${v}” matches more than one option`
    : `No option matches “${v}”`;

  function toISODate(v) {
    let m = v.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
    let y, mo, d;
    if (m) { [, y, mo, d] = m; }
    else if ((m = v.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/))) { [, d, mo, y] = m; }   // day first
    else return null;
    if (+mo < 1 || +mo > 12 || +d < 1 || +d > 31) return null;
    return `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }

  /* ---------- filling one field ---------- */
  // Tries the main value first, then your "other values" (e.g. CSE for Computer Science and Engineering).
  async function fillField(f, value, alts) {
    const v = String(value).trim();
    const cands = [v, ...(alts || []).map(a => String(a).trim())].filter(Boolean);
    const used = c => (c !== v ? `used “${c}”` : '');
    const undo = window.__ffUndo;

    if (f.type === 'text') {
      const el = f.input, t = (el.type || 'text').toLowerCase();
      if (t === 'date') {
        const iso = toISODate(v);
        if (!iso) return { ok: false, why: 'Saved date must look like 30/04/2005' };
        el.focus(); setNativeValue(el, iso); el.blur();
        undo.push({ kind: 'text', el });
        return { ok: true };
      }
      if (t === 'email' && !v.includes('@')) return { ok: false, why: 'Saved answer is not an email address' };
      if (t === 'number' && Number.isNaN(Number(v))) return { ok: false, why: 'This field wants a number' };
      if (el.maxLength > 0 && v.length > el.maxLength) return { ok: false, why: `Saved answer is over the ${el.maxLength}-character limit` };
      el.focus(); setNativeValue(el, v); el.blur();
      undo.push({ kind: 'text', el });
      return { ok: true };
    }

    if (f.type === 'select') {
      for (const c of cands) {
        const r = pickOption(f.texts, c);
        if (r.idx < 0) continue;
        f.input.value = f.opts[r.idx].value;
        f.input.dispatchEvent(new Event('change', { bubbles: true }));
        undo.push({ kind: 'select', el: f.input });
        return { ok: true, note: used(c) };
      }
      return { ok: false, why: whyText(pickOption(f.texts, v).why, v) };
    }

    if (f.type === 'radio') {
      for (const c of cands) {
        const r = pickOption(f.texts, c);
        if (r.idx < 0) continue;
        f.opts[r.idx].click();
        undo.push({ kind: 'radio', box: f.box });
        return { ok: true, note: used(c) };
      }
      return { ok: false, why: whyText(pickOption(f.texts, v).why, v) };
    }

    if (f.type === 'checkbox') {
      for (const c of cands) {
        const wants = c.split(/[,;\n]+/).map(s => s.trim()).filter(Boolean);
        const missed = [], ticked = []; let n = 0;
        for (const w of wants) {
          const r = pickOption(f.texts, w);
          if (r.idx < 0) { missed.push(w); continue; }
          const o = f.opts[r.idx];
          if (o.getAttribute('aria-checked') !== 'true') { o.click(); ticked.push(o); }   // only ever ticks, never unticks
          n++;
        }
        if (!n) continue;
        undo.push({ kind: 'checkbox', opts: ticked });
        return { ok: true, note: [missed.length ? `Not found: ${missed.join(', ')}` : '', used(c)].filter(Boolean).join(' · ') };
      }
      return { ok: false, why: 'None of your saved choices match the options' };
    }

    if (f.type === 'dropdown') {   // experimental: Google's dropdown is a custom widget
      f.lb.click();
      await sleep(400);
      let opts = [...f.box.querySelectorAll('[role="option"]')];
      if (!opts.length) opts = [...document.querySelectorAll('[role="option"]')];
      opts = uniqByText(opts.filter(o => (o.getAttribute('data-value') || '').trim()));
      const texts = opts.map(optText);
      for (const c of cands) {
        const r = pickOption(texts, c);
        if (r.idx < 0) continue;
        opts[r.idx].click();
        await sleep(150);
        undo.push({ kind: 'dropdown', box: f.box, lb: f.lb });
        return { ok: true, note: used(c) };
      }
      f.lb.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      return { ok: false, why: whyText(pickOption(texts, v).why, v) };
    }

    return { ok: false, why: 'Unsupported field type' };
  }

  // Reverses the last fill. Best effort: Google's custom widgets may not all cooperate.
  async function undoAll() {
    const stack = window.__ffUndo; let undone = 0, failed = 0;
    while (stack.length) {
      const u = stack.pop();
      try {
        if (u.kind === 'text') setNativeValue(u.el, '');
        else if (u.kind === 'select') { u.el.value = ''; u.el.dispatchEvent(new Event('change', { bubbles: true })); }
        else if (u.kind === 'checkbox') { for (const o of u.opts) if (o.getAttribute('aria-checked') === 'true') o.click(); }
        else if (u.kind === 'radio') {
          const b = [...u.box.querySelectorAll('[role="button"]')].find(x => /clear selection/i.test(x.textContent || x.getAttribute('aria-label') || ''));
          if (!b) throw new Error('no clear button');
          b.click();
        } else if (u.kind === 'dropdown') {
          u.lb.click(); await sleep(300);
          const o = [...u.box.querySelectorAll('[role="option"]')].find(x => !(x.getAttribute('data-value') || '').trim());
          if (!o) throw new Error('no placeholder option');
          o.click(); await sleep(100);
        }
        undone++;
      } catch { failed++; }
    }
    clearMarks();
    return { undone, failed };
  }

  // A scrubbed copy of the page for tests: no scripts/styles/images, no typed values,
  // emails and long digit strings replaced. Still review it before sharing anywhere.
  function snapshot() {
    const clone = document.documentElement.cloneNode(true);
    clone.querySelectorAll('script,style,link,svg,img,iframe,noscript,meta').forEach(n => n.remove());
    clone.querySelectorAll('input,textarea').forEach(n => {
      n.removeAttribute('value'); n.removeAttribute('data-initial-value');
      if (n.tagName === 'TEXTAREA') n.textContent = '';
    });
    const EMAIL = /[\w.+-]+@[\w-]+(\.[\w-]+)+/g, NUM = /\d{7,}/g;
    const scrub = t => t.replace(EMAIL, 'redacted@example.com').replace(NUM, '0000000000');
    const walker = document.createTreeWalker(clone, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) n.nodeValue = scrub(n.nodeValue);
    for (const el of [clone, ...clone.querySelectorAll('*')]) {
      el.removeAttribute('style'); el.removeAttribute('data-ff-mark');
      for (const at of [...el.attributes]) el.setAttribute(at.name, scrub(at.value));
    }
    return '<!doctype html>\n' + clone.outerHTML;
  }

  /* ---------- entry point ---------- */
  async function run(profile, mode) {
    if (mode === 'clear') { clearMarks(); return { cleared: true }; }
    if (mode === 'undo') return undoAll();
    if (mode === 'snapshot') return { html: snapshot(), host: location.hostname };
    if (mode === 'scan') {   // read-only: what can this page's form be filled with?
      const seen = getFields();
      return { host: location.hostname, title: document.title, found: seen.length,
               items: seen.map(f => ({ q: f.label, type: f.type, why: f.why || '' })) };
    }
    clearMarks();
    if (mode === 'fill') window.__ffUndo.length = 0;

    const entries = profile.map(e => ({
      ...e, sets: [e.label, ...(e.aliases || [])].map(tokens).filter(t => t.length)
    }));
    const fields = getFields();
    const meta = { host: location.hostname, title: document.title, found: fields.length };

    // "Save answers from this page": questions you answered by hand that I don't know yet.
    if (mode === 'collect') {
      const items = [];
      for (const f of fields) {
        if (!f.label || NEVER.test(f.label) || match(f.label, entries).status !== 'none') continue;
        let value = '';
        if (f.type === 'text') value = f.input.value.trim();
        else if (f.type === 'radio') { const i = f.opts.findIndex(o => o.getAttribute('aria-checked') === 'true'); value = i >= 0 ? f.texts[i] : ''; }
        else if (f.type === 'select') value = f.input.value ? clean(f.input.selectedOptions[0]?.text) : '';
        else if (f.type === 'checkbox') {
          value = f.opts.map((o, i) => [o, f.texts[i]]).filter(([o]) => o.getAttribute('aria-checked') === 'true').map(([, t]) => t).join(', ');
        } else if (f.type === 'dropdown') {   // readable only if Google keeps the options in the page while closed
          const o = [...f.box.querySelectorAll('[role="option"][aria-selected="true"]')].find(x => (x.getAttribute('data-value') || '').trim());
          value = o ? optText(o) : '';
        }
        if (value) items.push({ q: f.label, value });
      }
      return { ...meta, items };
    }

    const rep = { ...meta, filled: [], needs: [], skipped: [] };

    for (const f of fields) {
      if (f.type === 'unsupported') { rep.skipped.push({ q: f.label, why: f.why }); continue; }
      if (!f.label) continue;
      if (NEVER.test(f.label)) { rep.skipped.push({ q: f.label, why: 'Never filled automatically (credential, ID or bank field)' }); continue; }
      if (isFilled(f)) { rep.skipped.push({ q: f.label, why: 'Already answered, left alone' }); continue; }

      const m = match(f.label, entries);
      const need = (why, unmatched) => { rep.needs.push({ q: f.label, why, unmatched: !!unmatched }); mark(f.box, 'need'); };

      if (m.status === 'none') { need('No saved answer matches this question', true); continue; }
      if (m.status === 'ambiguous') { need(`Could mean “${m.a.label}” or “${m.b.label}”`); continue; }

      const e = m.entry;
      if (e.withheld) { need(`Matches “${e.label}” (sensitive). Tick “Include sensitive answers” to fill`); continue; }
      if (!e.value || !e.value.trim()) { need(`You haven’t saved an answer for “${e.label}” yet`); continue; }

      const res = await fillField(f, e.value, e.alts);
      if (!res.ok) { need(res.why); continue; }

      const kind = m.score >= HIGH && !res.note ? 'ok' : 'check';
      rep.filled.push({ q: f.label, as: e.label, kind, note: res.note || '' });
      mark(f.box, kind);
    }
    return rep;
  }

  window.__ffRun = run;
})();
