// Classes: starts on today, or the next day that has some. Days off are marked, and the buttons sort by kind and age.
import { now, add, dayHours, DAY } from './when.js';
import { asks } from './send.js';
export default (el, _, t) => {
  const { $, $$ } = t, B = $$('[data-d]', el), S = $$('.c-day', el), n = now(); if (!S.length) return; asks(el, t);
  const day = d => { B.forEach(b => b.setAttribute('aria-pressed', b.dataset.d == d)); S.forEach(s => s.classList.toggle('on', s.dataset.day == d)); }; B.forEach(b => b.addEventListener('click', () => day(b.dataset.d)));
  for (let i = 0; i < 7; i++) { const d = DAY[(n.day + i) % 7]; if (!B.some(b => b.dataset.d == d)) continue; day(d); const b = B.find(b => b.dataset.d == d), bar = b.parentNode; bar.scrollLeft = b.offsetLeft - 20; break; }
  S.forEach(s => { const x = dayHours(t.site, add(n.iso, (DAY.indexOf(s.dataset.day) - n.day + 7) % 7)), p = $('.c-off', s); if (x.name && x.spans && !x.spans.length) { p.textContent = `Closed this week, ${x.name}`; p.hidden = false; } });
  const on = { g: '', w: '' }; for (const k in on) { const C = $$(`[data-${k}]`, el); C.forEach(c => c.addEventListener('click', () => { C.forEach(x => x.setAttribute('aria-pressed', x == c)); on[k] = c.dataset[k]; S.forEach(s => { let any = 0; $$('li', s).forEach(l => { l.hidden = !!(on.g && l.dataset.group != on.g || on.w && l.dataset.who != on.w); any += !l.hidden; }); $('.c-none', s).hidden = any > 0; }); })); }
};
