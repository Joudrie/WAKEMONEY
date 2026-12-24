// Runs once on every page: open or closed right now, today in every list of hours, the holidays coming up, the notice, and the buttons that copy something.
import { now, add, open, dayHours, unsure, date, DAY } from './when.js';
import { copy, links } from './send.js';
// A row that slides sideways shows it: the cut-off side fades until you're at the end
const more = t => t.$$('.jump,.picks,.days,.times,.hero .b-what').forEach(e => { const see = () => e.classList.toggle('slides', e.scrollWidth - e.clientWidth - e.scrollLeft > 6); new ResizeObserver(see).observe(e); new MutationObserver(see).observe(e, { childList: true }); e.addEventListener('scroll', see, { passive: true }); see(); });
export default t => {
  const { $, $$, site } = t, first = new Map(); let last = '';
  const paint = () => {
    const n = now(), o = open(site, n), key = n.iso + o.long; if (key == last) return; last = key; const d = DAY[n.day], off = dayHours(site, n.iso).name; document.documentElement.dataset.now = o.known ? o.on ? 'yes' : 'no' : '';
    $$('[data-open]').forEach(e => { if (!first.has(e)) first.set(e, e.textContent); e.textContent = o[e.dataset.open == 'long' ? 'long' : 'short'] || first.get(e); });
    $$('[data-days]').forEach(e => { const on = e.dataset.days.split(' ').includes(d) && !(off && !e.matches('.c-day')); e.classList.toggle('today', on); });
    const ask = Array.from({ length: 15 }, (_, i) => add(n.iso, i)).find(d => unsure(site, d)); $$('[data-maybe]').forEach(e => { e.hidden = !ask; e.innerHTML = ask ? `<b>${unsure(site, ask)}, ${date(ask).replace(/ (\d)/, '\u00a0$1')}:</b> ${site.phone ? 'call' : 'ask'} first` : ''; e.classList.toggle('today', ask == n.iso); });
    $$('.holiday[data-until]').forEach(e => { e.hidden = e.dataset.until < n.iso || (e.dataset.on || e.dataset.until) > add(n.iso, 14); e.classList.toggle('today', (e.dataset.on || e.dataset.until) <= n.iso); });
  };
  links(t); more(t); paint(); setInterval(paint, 20000); document.addEventListener('visibilitychange', paint);
  const b = $('.notice'); if (b) $('.n-shut', b)?.addEventListener('click', () => { try { localStorage.setItem('notice', $('.n-say:not([hidden])', b)?.textContent || ''); } catch {} b.hidden = true; $('header a, main a')?.focus({ preventScroll: true }); });
  document.addEventListener('click', async e => { const b = e.target.closest('[data-copy]'); if (!b) return; b.dataset.was ??= b.textContent; b.textContent = await copy(b.dataset.copy) ? 'Copied' : b.dataset.copy; clearTimeout(b.wait); b.wait = setTimeout(() => { b.textContent = b.dataset.was; }, 2500); });
};
