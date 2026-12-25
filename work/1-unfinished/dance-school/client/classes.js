// Classes: the whole week, sorted by age and kind. Days off are marked, once when it's all of them.
import { now, add, dayHours, DAY } from '../engine/client/when.js';
export default (el, _, t) => {
  const { $, $$ } = t, S = $$('.c-day', el), n = now(); if (!S.length) return; const off = [];
  S.forEach(s => { const x = dayHours(t.site, add(n.iso, (DAY.indexOf(s.dataset.day) - n.day + 7) % 7)), p = $('.c-off', s); if (x.set && x.spans && !x.spans.length) { p.textContent = `Closed this week${x.name ? `, ${x.name}` : ''}`; p.hidden = false; off.push(p); } });
  if (off.length == S.length) { const all = $('.c-shut', el); all.textContent = off[0].textContent; all.hidden = false; off.forEach(p => { p.hidden = true; }); }
  const on = { g: '', w: '' }; for (const k in on) { const C = $$(`[data-${k}]`, el); C.forEach(c => c.addEventListener('click', () => { C.forEach(x => x.setAttribute('aria-pressed', x == c)); on[k] = c.dataset[k]; S.forEach(s => { let any = 0; $$('li', s).forEach(l => { l.hidden = !!(on.g && l.dataset.group != on.g || on.w && !l.dataset.ages.split(' ').includes(on.w)); any += !l.hidden; }); $('.c-none', s).hidden = any > 0; s.classList.toggle('is-empty', !any); }); })); }
};
