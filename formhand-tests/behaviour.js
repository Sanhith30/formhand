// Makes the mock pages react to clicks the way Google Forms' widgets do.
// This is an ASSUMPTION about Google's markup. Real samples (samples/real-*.html) are the true check.
module.exports = function apply(w) {
  const d = w.document;
  d.querySelectorAll('[role=radio]').forEach(r => r.addEventListener('click', () => {
    r.parentElement.querySelectorAll('[role=radio]').forEach(x => x.setAttribute('aria-checked', 'false'));
    r.setAttribute('aria-checked', 'true');
  }));
  d.querySelectorAll('[role=checkbox]').forEach(c => c.addEventListener('click',
    () => c.setAttribute('aria-checked', c.getAttribute('aria-checked') === 'true' ? 'false' : 'true')));
  d.querySelectorAll('[role=listitem]').forEach(li => {
    const clear = [...li.querySelectorAll('[role=button]')].find(x => /clear selection/i.test(x.textContent));
    if (clear) clear.addEventListener('click', () => li.querySelectorAll('[role=radio]').forEach(x => x.setAttribute('aria-checked', 'false')));
  });
  d.querySelectorAll('[role=listbox]').forEach(lb => {
    const popup = lb.querySelector('.popup');
    lb.addEventListener('click', e => { if (!e.target.closest('[role=option]')) popup.hidden = !popup.hidden; });
    lb.querySelectorAll('[role=option]').forEach(o => o.addEventListener('click', e => {
      lb.querySelectorAll('[role=option]').forEach(x => x.setAttribute('aria-selected', 'false'));
      o.setAttribute('aria-selected', 'true'); popup.hidden = true; e.stopPropagation();
    }));
  });
};
