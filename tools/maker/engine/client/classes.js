// Classes: the whole week at first. The buttons for the kind, the age and the day each leave the ones that fit. Days off are marked.
import { now, add, dayHours, DAY } from './when.js';
export default (el, _, t) => {
  const { $, $$ } = t, S = $$('.c-day', el), n = now(), on = { g: '', w: '', d: '' }, any = s => $$('li', s).some(l => !l.hidden); if (!S.length) return;
  S.forEach(s => { const x = dayHours(t.site, add(n.iso, (DAY.indexOf(s.dataset.day) - n.day + 7) % 7)), p = $('.c-off', s); if (x.set && x.spans && !x.spans.length) { p.textContent = `Closed this week${x.name ? `, ${x.name}` : ''}`; p.hidden = false; } });
  const draw = k => {
    S.forEach(s => { $$('li', s).forEach(l => { l.hidden = !!(on.g && l.dataset.group != on.g || on.w && !l.dataset.fit.split(' ').includes(on.w)); }); s.classList.toggle('is-empty', !any(s)); $('.c-none', s).hidden = any(s); });
    // a kind or an age that isn't there on the picked day: the whole week again
    if (k != 'd' && S.some(s => s.dataset.day == on.d && !any(s))) on.d = '';
    S.forEach(s => s.classList.toggle('on', s.dataset.day == on.d)); el.classList.toggle('c-one', !!on.d); $('.c-nil', el).hidden = S.some(any);
    for (const q in on) $$(`.chip[data-${q}]`, el).forEach(b => b.setAttribute('aria-pressed', b.dataset[q] == on[q]));
  };
  for (const k in on) $$(`.chip[data-${k}]`, el).forEach(b => b.addEventListener('click', () => { on[k] = b.dataset[k]; draw(k); }));
};
