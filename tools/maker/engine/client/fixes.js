// Small repairs on what a style's own script writes, until chat 5's copy has them. Runs right after it.
import { open as said } from './when.js';
export default t => {
  const { $, $$ } = t, style = document.documentElement.dataset.style, CAP = [30, 21];
  // photo's address tile says the town alone, and the tile's own link to the map knows the state
  const at = style == 'photo' && $('a.t-find b[data-fact=address]'), st = at && /, ([A-Z]{2})( \d{5})?$/.exec(new URLSearchParams(at.closest('a').search).get('destination') || '')?.[1]; if (st && !at.textContent.includes(', ' + st)) at.append(', ' + st);
  // a day that's by appointment isn't just “closed until Monday”. Never “Closed / Saturday by appointment”: that sounds closed on Saturdays
  const line = (b, s, max) => { const l = Object.assign(document.createElement('span'), { className: 'l by', textContent: s.toUpperCase() }); l.style.setProperty('--w', 100); l.style.setProperty('--s', 10); b.append(l); l.style.setProperty('--s', Math.min(max, 9.95 * b.clientWidth / l.getBoundingClientRect().width).toFixed(2)); };
  const put = () => {
    const k = (/^Kitchen.*?(?=,|$)/.exec(said(t.site).short) || [''])[0]; if (k) $$('[data-when]').forEach(e => { e.textContent = k.replace('Kitchen’s', 'kitchen').replace('Kitchen open', 'kitchen'); });   // the shop is open, the kitchen isn't
    const a = t.byAppt(), ask = t.askDay(), pc = innerWidth > 899, call = t.site.phone ? 'Call to check' : 'Ask us'; if (ask) $$('[data-when],[data-today]').forEach(e => { e.textContent = call; }); if (!a && !ask) return;
    const next = t.open()?.next; if (a && (a.today || !next)) $$('[data-when]').forEach(e => { e.textContent = a.today ? 'By appointment today' : `${a.day.slice(0, 3)} by appointment`; });
    if (a?.today) $$('[data-today]').forEach(e => { e.textContent = ''; });
    const e = $('.v-hours .now'); if (style != 'bold' || !e) return; let b = $('.state', e.parentNode);
    if (!b) { b = document.createElement('p'); b.className = 'fit state'; b.setAttribute('aria-hidden', 'true'); e.before(b); e.classList.add('sr'); }
    if ($('.by', b)) return; if (ask || a.today || !next) b.replaceChildren();
    const L = ask ? [call] : pc ? [a.today ? 'By appointment today' : `${a.day} by appointment`] : a.today ? ['By appointment', 'today'] : [a.day, 'by appointment']; if (!ask && !a.today && !next) L.unshift('Closed now'); L.forEach(s => line(b, s, CAP[+pc]));
  };
  put(); document.fonts.load('800 40px Anybody').then(put, put); setInterval(put, 60000); addEventListener('resize', put);
};
