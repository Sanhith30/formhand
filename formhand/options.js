const $ = id => document.getElementById(id);
let profile = [];
let timer;

function touch() {
  clearTimeout(timer);
  timer = setTimeout(async () => {
    await saveProfile(profile);
    $('status').textContent = 'Saved';
    setTimeout(() => { $('status').textContent = ''; }, 1500);
  }, 400);
}

function field(tag, value, attrs = {}) {
  const n = document.createElement(tag);
  Object.assign(n, attrs);
  n.value = value;
  return n;
}

function card(e) {
  const c = document.createElement('div'); c.className = 'card';

  const label = field('input', e.label, { type: 'text', className: 'label-in', placeholder: 'Name of this answer' });
  label.setAttribute('aria-label', 'Answer name');
  label.oninput = () => { e.label = label.value; touch(); };

  const value = field('textarea', e.value, { rows: 1, placeholder: 'Value to fill in' });
  value.setAttribute('aria-label', 'Value');
  value.oninput = () => { e.value = value.value; touch(); };

  const head = document.createElement('div'); head.className = 'head';
  head.append(label, value);

  const aliases = field('textarea', (e.aliases || []).join('\n'), { rows: 2, placeholder: 'Other wordings, one per line' });
  aliases.setAttribute('aria-label', 'Other wordings');
  aliases.oninput = () => { e.aliases = aliases.value.split('\n').map(s => s.trim()).filter(Boolean); touch(); };

  const alts = field('textarea', (e.alts || []).join('\n'), { rows: 1, placeholder: 'Other values for choice questions, one per line (e.g. CSE)' });
  alts.setAttribute('aria-label', 'Other values');
  alts.oninput = () => { e.alts = alts.value.split('\n').map(s => s.trim()).filter(Boolean); touch(); };

  const sens = document.createElement('input'); sens.type = 'checkbox'; sens.checked = !!e.sensitive;
  sens.onchange = () => { e.sensitive = sens.checked; touch(); };
  const sensLabel = document.createElement('label');
  sensLabel.append(sens, document.createTextNode('Sensitive: only fill when I tick “Include sensitive answers”'));

  const auto = document.createElement('span'); auto.className = 'small';
  const refreshAuto = () => { auto.textContent = (!e.sensitive && isSens(e)) ? 'Looks like ID/bank data: treated as sensitive automatically.' : ''; };
  refreshAuto();
  label.addEventListener('input', refreshAuto); aliases.addEventListener('input', refreshAuto);

  const del = document.createElement('button'); del.className = 'link'; del.textContent = 'Remove';
  del.onclick = () => { profile = profile.filter(x => x !== e); c.remove(); touch(); };

  const meta = document.createElement('div'); meta.className = 'meta';
  meta.append(sensLabel, auto, del);

  c.append(head, aliases, alts, meta);
  return c;
}

function render() {
  $('firsthint').hidden = profile.some(e => e.value);
  $('list').replaceChildren(...profile.map(card));
}

$('add').onclick = () => {
  const e = { id: crypto.randomUUID(), label: '', value: '', aliases: [], alts: [], sensitive: false };
  profile.unshift(e);
  render();
  $('list').querySelector('.label-in').focus();
};

$('export').onclick = () => {
  const blob = new Blob([JSON.stringify(profile, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'formhand-answers.json'; a.click();
  URL.revokeObjectURL(a.href);
};

$('import').onclick = () => $('file').click();
$('file').onchange = async ev => {
  const f = ev.target.files[0]; if (!f) return;
  try {
    const data = JSON.parse(await f.text());
    if (!Array.isArray(data) || !data.every(x => typeof x.label === 'string')) throw new Error('bad');
    if (!confirm('Replace your current answers with this file?')) return;
    profile = data.map(x => ({
      id: x.id || crypto.randomUUID(), label: x.label, value: String(x.value ?? ''),
      aliases: Array.isArray(x.aliases) ? x.aliases.map(String) : [],
      alts: Array.isArray(x.alts) ? x.alts.map(String) : [], sensitive: !!x.sensitive
    }));
    await saveProfile(profile); render();
  } catch { alert('That file is not a Formhand export.'); }
  ev.target.value = '';
};

$('wipe').onclick = async () => {
  if (!confirm('Delete every saved answer and the unmatched-questions list from this browser? This cannot be undone.')) return;
  profile = starterProfile();     // blank starter list
  await saveProfile(profile);
  await saveUnmatched([]);        // the questions list goes too
  render(); renderUnmatched();
};

async function renderUnmatched() {
  const list = await getUnmatched();
  $('unmatched').hidden = !list.length;
  $('ulist').replaceChildren(...list.map(item => {
    const row = document.createElement('div'); row.className = 'urow';
    const q = document.createElement('div'); q.className = 'uq'; q.textContent = item.q + (item.n > 1 ? `  (seen ${item.n}×)` : '');
    const sel = document.createElement('select'); sel.setAttribute('aria-label', 'Add to which answer');
    const none = new Option('Make a new answer', ''); sel.add(none);
    profile.filter(p => p.label).forEach(p => sel.add(new Option('Add as wording of: ' + p.label, p.id)));
    const add = document.createElement('button'); add.textContent = 'Add';
    const skip = document.createElement('button'); skip.className = 'link'; skip.textContent = 'Dismiss';
    const done = async () => {
      await saveUnmatched((await getUnmatched()).filter(x => x.q !== item.q));
      renderUnmatched();
    };
    add.onclick = async () => {
      const target = profile.find(p => p.id === sel.value);
      if (target) { target.aliases = [...(target.aliases || []), item.q]; }
      else profile.unshift({ id: crypto.randomUUID(), label: item.q, value: '', aliases: [item.q], alts: [], sensitive: false });
      await saveProfile(profile); render(); await done();
    };
    skip.onclick = done;
    const act = document.createElement('div'); act.className = 'uact'; act.append(sel, add, skip);
    row.append(q, act);
    return row;
  }));
}
(async () => { $('logmode').value = (await getSettings()).logUnmatched; })();
$('logmode').onchange = async () => saveSettings({ ...(await getSettings()), logUnmatched: $('logmode').value });
$('uclear').onclick = async () => { await saveUnmatched([]); renderUnmatched(); };

(async () => { profile = await getProfile(); render(); renderUnmatched(); })();
