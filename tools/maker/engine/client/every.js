// Runs once on every page: open or closed right now, today in every list of hours, the holidays coming up, the notice, and the buttons that copy something.
import { now, add, open, isNow, dayHours, unsure, date, DAY, NAME } from './when.js';
import { copy, links } from './send.js';
// A row that slides sideways shows it: the cut-off side fades until you're at the end
const more = t => t.$$('.jump,.picks,.days,.times,.hero .b-what').forEach(e => { const see = () => e.classList.toggle('slides', e.scrollWidth - e.clientWidth - e.scrollLeft > 6); new ResizeObserver(see).observe(e); new MutationObserver(see).observe(e, { childList: true }); e.addEventListener('scroll', see, { passive: true }); see(); });
export default t => {
  const { $, $$, site } = t, first = new Map(); let last = ''; const C = $('#come'); if (C) site.come = JSON.parse(C.textContent);
  // a style's own sign counts with the same clock: when people can come, and a day that's far away with its date
  t.open = at => { const o = open(site, at ? { iso: t.iso(at), day: at.getDay(), min: at.getHours() * 60 + at.getMinutes() } : now()), n = o.next; if (!o.known) return null; if (o.on) return { on: true, until: o.until || 'late', soon: o.soon }; if (!n) return { on: false }; const [m, d] = date(n.iso).split(', ')[1].split(' '); return n.in > 6 ? { on: false, next: d, day: m, today: false } : { on: false, next: n.at, day: !n.in ? 'today' : n.in == 1 ? 'tomorrow' : NAME[n.day], today: !n.in }; };
  const paint = () => {
    const n = now(), o = open(site, n), W = $$('[data-while]').map(e => [e, isNow(site, e.dataset.while, n)]), key = n.iso + o.long + W.map(w => +w[1]); if (key == last) return; last = key; const d = DAY[n.day], off = dayHours(site, n.iso).set; document.documentElement.dataset.now = o.known ? o.on ? 'yes' : 'no' : ''; document.documentElement.toggleAttribute('data-word', !!o.word);
    $$('[data-open]').forEach(e => { if (!first.has(e)) first.set(e, e.textContent); e.textContent = (o[e.dataset.open == 'long' ? 'long' : 'short'] || first.get(e)).replace(/(\d) (am|pm)\b/g, '$1\u00a0$2'); });
    // the word on a hanging sign: “Drop off” or “Pick up” in place of “Open”
    $$('.hang .yes').forEach(e => { if (!first.has(e)) first.set(e, e.textContent); e.textContent = o.sign || first.get(e); e.classList.toggle('is-long', e.textContent.length > 6); });
    // lines that are only true while somebody answers. The rest of the time: their other words, or nothing
    W.forEach(([e, on]) => { const x = e.dataset.else, s = $('.big', e) || $('span', e) || e, b = $('b', e); if (!first.has(e)) first.set(e, s.innerHTML); if (x) { if (on) s.innerHTML = first.get(e); else s.textContent = x; if (b && s != b && e.matches('.h-row')) b.hidden = !on; } e.hidden = !on && !x; e.classList.add('is-set'); });
    $$('[data-days]').forEach(e => { const on = e.dataset.days.split(' ').includes(d) && !(off && !e.matches('.c-day')); e.classList.toggle('today', on); });
    const ask = Array.from({ length: 15 }, (_, i) => add(n.iso, i)).find(d => unsure(site, d)); $$('[data-maybe]').forEach(e => { e.hidden = !ask; e.innerHTML = ask ? `<b>${unsure(site, ask)}, ${date(ask).replace(/ (\d)/, '\u00a0$1')}:</b> hours may be different` : ''; e.classList.toggle('today', ask == n.iso); });
    $$('.holiday[data-until]').forEach(e => { e.hidden = e.dataset.until < n.iso || (e.dataset.on || e.dataset.until) > add(n.iso, 14); e.classList.toggle('today', (e.dataset.on || e.dataset.until) <= n.iso); });
  };
  // a button to a form takes along what its section, its group or its page is about: the form picks that one
  // the words somebody sees: a headline can have its lines twice in the page, one set for phones
  const said = e => { if (!e) return ''; const w = document.createTreeWalker(e, 4), L = []; for (let x; x = w.nextNode();) if (!x.data.trim() || x.parentElement.getClientRects().length && !x.parentElement.closest('[aria-hidden=true]')) L.push(x.data); return L.join('').trim() || e.textContent; };
  $$('a[data-act=quote],a[data-act=book],a[data-about]').forEach(a => { const u = new URL(a.href, location), P = location.pathname; if (u.searchParams.has('for') || u.origin != location.origin || u.pathname == P || !/^https?:$/.test(u.protocol)) return; const s = a.closest('.part'), home = $('.hero:not(.small)'), T = 'about' in a.dataset ? [a.textContent] : [a.closest('[data-for]')?.dataset.for, ...(s ? [$('.big', s), $('h3', a.closest('.group,li') || document.createElement('i')), $('h2', s)] : []).map(said), ...(home ? [] : [said($('h1')), P.split('/').filter(Boolean).at(-1)])].map(x => x?.replace(/\s+/g, ' ').trim()).filter(Boolean); if (T.length) { u.searchParams.set('for', [...new Set(T)].join('|')); a.href = u.pathname + u.search + u.hash; } });
  links(t); more(t); paint(); setInterval(paint, 20000); document.addEventListener('visibilitychange', paint);
  const b = $('.notice'); if (b) $('.n-shut', b)?.addEventListener('click', () => { try { localStorage.setItem('notice', $('.n-say:not([hidden])', b)?.textContent || ''); } catch {} b.hidden = true; $('header a, main a')?.focus({ preventScroll: true }); });
  document.addEventListener('click', async e => { const b = e.target.closest('[data-copy]'); if (!b) return; b.dataset.was ??= b.textContent; b.textContent = await copy(b.dataset.copy) ? 'Copied' : b.dataset.copy; clearTimeout(b.wait); b.wait = setTimeout(() => { b.textContent = b.dataset.was; }, 2500); });
};
