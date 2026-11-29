const $ = id => document.getElementById(id);
let tab;
let pageUrl = null;

const isGoogleForm = u =>
  (u.hostname === 'docs.google.com' && u.pathname.startsWith('/forms')) || u.hostname === 'forms.gle';

// Page text is untrusted: always textContent, never innerHTML.
function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function row(kind, q, sub) {
  const r = el('div', `row ${kind}`);
  r.append(el('div', 'q', q));
  if (sub) r.append(el('div', 'sub', sub));
  return r;
}

async function runInPage(mode, allowSensitive = false) {
  // Sensitive answers never leave storage unless you tick the box.
  const profile = (await getProfile()).map(e =>
    isSens(e) && !allowSensitive ? { ...e, value: '', alts: [], withheld: true } : e);
  await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['content.js'] });
  const [r] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: (p, m) => window.__ffRun(p, m),
    args: [profile, mode]
  });
  return r.result;
}

function showError(msg) {
  const out = $('out'); out.replaceChildren(row('need', msg));
}

function renderFill(rep) {
  const out = $('out'); out.replaceChildren();
  if (!rep.found) {
    out.append(row('need', 'No fillable questions found',
      pageUrl && isGoogleForm(pageUrl)
        ? 'Wrong page of the form, or Google changed how forms are built. Try “Check what it can see”.'
        : 'If this is a multi-page form, move to the page you want and try again.'));
    return;
  }
  out.append(el('p', 'sum', `Filled ${rep.filled.length} · Needs you ${rep.needs.length} · Skipped ${rep.skipped.length}`));
  out.append(el('p', 'legend', 'Green: confident match. Amber: check it. Red dashes: yours to answer.'));

  if (rep.needs.length) {
    out.append(el('div', 'group', 'Needs you'));
    rep.needs.forEach(n => out.append(row('need', n.q, n.why)));
  }
  if (rep.filled.length) {
    out.append(el('div', 'group', 'Filled'));
    rep.filled.forEach(f => out.append(row(f.kind, f.q, `from “${f.as}”${f.note ? ' · ' + f.note : ''}`)));
  }
  if (rep.skipped.length) {
    out.append(el('div', 'group', 'Skipped'));
    rep.skipped.forEach(s => out.append(row('skip', s.q, s.why)));
  }
}

function renderLearn(rep) {
  const out = $('out'); out.replaceChildren();
  if (!rep.items.length) {
    out.append(row('skip', 'Nothing new to save', 'Answer the new questions on the form first, then try again.'));
    return;
  }
  out.append(el('p', 'sum', `${rep.items.length} new answer${rep.items.length > 1 ? 's' : ''} found`));
  out.append(el('p', 'legend', 'Untick anything you don’t want stored.'));
  const boxes = [];
  rep.items.forEach(it => {
    const r = el('div', 'row'); const lab = el('label');
    const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = true;
    const wrap = el('div'); wrap.append(el('div', 'q', it.q), el('div', 'sub', it.value));
    lab.append(cb, wrap); r.append(lab); out.append(r); boxes.push([cb, it]);
  });
  const save = el('button', 'primary', 'Save selected');
  save.style.marginTop = '8px';
  save.onclick = async () => {
    const profile = await getProfile();
    let n = 0;
    for (const [cb, it] of boxes) {
      if (!cb.checked) continue;
      profile.push({ id: crypto.randomUUID(), label: it.q, value: it.value, aliases: [it.q], alts: [], sensitive: false });
      n++;
    }
    await saveProfile(profile);
    out.replaceChildren(row('ok', `Saved ${n} answer${n === 1 ? '' : 's'}`, 'Review or rename them under “Edit my answers”.'));
  };
  out.append(save);
}

function renderScan(rep) {
  const out = $('out'); out.replaceChildren();
  if (!rep.found) {
    out.append(row('need', 'It can’t see any questions here',
      pageUrl && isGoogleForm(pageUrl) ? 'If other forms work, Google may have changed this one’s markup.' : 'Open the form page itself and try again.'));
    return;
  }
  const counts = {};
  rep.items.forEach(i => { counts[i.type] = (counts[i.type] || 0) + 1; });
  out.append(el('p', 'sum', `Can see ${rep.found} question${rep.found === 1 ? '' : 's'}`));
  out.append(el('p', 'legend', Object.entries(counts).map(([t, n]) => `${n} ${t}`).join(' · ')));
  rep.items.forEach(i => {
    if (i.type === 'unsupported') out.append(row('skip', i.q || '(no title)', i.why));
    else if (i.type === 'dropdown') out.append(row('check', i.q, 'dropdown (experimental)'));
    else out.append(row('ok', i.q, i.type));
  });
}

async function act(mode) {
  $('fill').disabled = $('learn').disabled = true;
  try {
    const rep = await runInPage(mode, $('sens').checked);
    if (mode === 'fill') {
      renderFill(rep);
      // Remember questions with no match so you can teach them later (question text only).
      const logMode = (await getSettings()).logUnmatched;
      if (logMode === 'all' || (logMode === 'google' && pageUrl && isGoogleForm(pageUrl))) {
        await logUnmatched(rep.needs.filter(n => n.unmatched).map(n => n.q));
      }
    } else renderLearn(rep);
  } catch (e) {
    showError('Could not read this page. Reload the form and try again.');
  } finally {
    $('fill').disabled = $('learn').disabled = false;
  }
}

async function init() {
  [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  let url;
  try { url = new URL(tab.url); } catch { /* no access */ }

  if (!url || !/^https?:$/.test(url.protocol)) {
    $('host').textContent = 'This page can’t be filled';
    $('title').textContent = 'Open a web form in this tab first.';
  } else {
    pageUrl = url;
    $('host').textContent = url.hostname;
    $('title').textContent = tab.title || '';
    if (!isGoogleForm(url)) {
      $('warn').hidden = false;
      $('warn').textContent = 'Not a Google Form. Check the address is the one you expect before filling.';
    }
    $('fill').disabled = $('learn').disabled = false;
  }

  $('fill').onclick = () => act('fill');
  $('learn').onclick = () => act('collect');
  $('snap').onclick = async () => {
    try {
      const r = await runInPage('snapshot');
      const name = `real-${(pageUrl ? pageUrl.hostname : 'page').replace(/\W+/g, '-')}-${new Date().toISOString().slice(0, 10)}.html`;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([r.html], { type: 'text/html' }));
      a.download = name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      $('out').replaceChildren(row('ok', `Saved ${name}`,
        `${Math.round(r.html.length / 1024)} KB, typed values and emails removed. Open it, check for anything private, then put it in formhand-tests/samples/.`));
    } catch { showError('Could not save a sample from this page.'); }
  };
  $('scan').onclick = async () => {
    try { renderScan(await runInPage('scan')); } catch { showError('Could not read this page. Reload the form and try again.'); }
  };
  $('undo').onclick = async () => {
    try {
      const r = await runInPage('undo');
      $('out').replaceChildren(r.undone || r.failed
        ? row(r.failed ? 'check' : 'ok', `Undid ${r.undone} field${r.undone === 1 ? '' : 's'}`,
            r.failed ? `${r.failed} could not be undone. Clear them by hand.` : 'Highlights removed.')
        : row('skip', 'Nothing to undo', 'Undo only works on the page you last filled.'));
    } catch { showError('Could not undo on this page.'); }
  };
  $('clear').onclick = async () => { try { await runInPage('clear'); $('out').replaceChildren(); } catch { /* ignore */ } };
  $('edit').onclick = () => chrome.runtime.openOptionsPage();
}

init();
