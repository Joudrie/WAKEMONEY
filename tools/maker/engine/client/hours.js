// Hours: says open or closed, marks today, and shows the holidays coming up.
import { now, open, dayHours, add, text } from './when.js';
export default (el, site, t) => {
  const { $, $$ } = t, say = $('.p-hours-now', el), off = $('.p-hours-off', el), rows = $$('.p-hours-week tr', el); if (!site.hours) return;
  const first = rows.map(r => $('td', r).textContent); let last = '';
  const draw = () => {
    const n = now(), o = open(site, n), key = n.iso + o.say; if (key == last) return; last = key;
    say.firstElementChild.textContent = o.say; say.hidden = !o.say; say.classList.toggle('is-open', o.on);
    if (off) { let any = 0; $$('li', off).forEach(li => { const on = li.dataset.until >= n.iso && li.dataset.on <= add(n.iso, 14); li.hidden = !on; any += on; }); off.hidden = !any; }
    rows.forEach((r, i) => { const d = +r.dataset.day, iso = add(n.iso, (d - n.day + 7) % 7), x = dayHours(site, iso), c = $('td', r), today = d == n.day; r.classList.toggle('is-today', today); today ? r.setAttribute('aria-current', 'date') : r.removeAttribute('aria-current'); r.classList.toggle('is-holiday', !!x.name); c.textContent = x.name && x.spans ? text(x.spans) : first[i]; if (x.name) { c.dataset.live = ''; const s = document.createElement('small'); s.textContent = x.name; c.append(' ', s); } else delete c.dataset.live; });
  };
  draw(); setInterval(draw, 20000); document.addEventListener('visibilitychange', draw);
};
