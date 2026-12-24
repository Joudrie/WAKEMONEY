// Classes: today first on a phone, days off marked, and sorting by kind or age.
import { now, add, dayHours } from './when.js';
import { asks } from './send.js';
export default (el, data, t) => {
  const { $, $$ } = t, n = now(), days = $$('.p-classes-day', el), f = $('.p-classes-pick', el), none = $('.p-classes-none', el); asks(el, data.to);
  days.forEach(d => { const i = (+d.dataset.day - n.day + 7) % 7, x = dayHours(data, add(n.iso, i)), s = $('small', d); d.style.setProperty('--first', i); d.classList.toggle('is-today', !i); s.textContent = [i ? i == 1 ? 'Tomorrow' : '' : 'Today', x.name && !x.spans?.length ? `Closed, ${x.name}` : ''].filter(Boolean).join('. '); });
  if (!f) return; f.addEventListener('submit', e => e.preventDefault()); f.addEventListener('input', () => { const g = f.elements.group?.value, w = f.elements.who?.value; let c = 0; days.forEach(d => { let any = 0; $$('.p-classes-one', d).forEach(l => { const on = (!g || l.dataset.group == g) && (!w || l.dataset.who == w); l.hidden = !on; any += on; }); d.classList.toggle('is-empty', !any); c += any; }); none.textContent = c ? '' : 'Nothing like that this week. Try another one, or ask us.'; });
};
