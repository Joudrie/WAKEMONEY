// Runs on every page: the phone menu, the bar at the bottom, and t: what the sections and the styles share. The live marks (open now, today, notice) are in every.js.
export const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const site = JSON.parse($('#site')?.textContent || '{}');
export const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'], LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const now = () => { const f = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: site.zone || 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date()).map(p => [p.type, p.value])); return new Date(+f.year, f.month - 1, +f.day, f.hour % 24, +f.minute); };
export const mins = t => { const [h, m] = t.split(':'); return h * 60 + +m; };
export const clock = (m, full) => { m = (m + 1440) % 1440; const h = Math.floor(m / 60), q = m % 60; return m == 720 && !full ? 'noon' : `${h % 12 || 12}${q ? ':' + String(q).padStart(2, '0') : ''}${full ? h < 12 ? ' am' : ' pm' : ''}`; };
export const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const appt = H => [].concat(H ?? []).includes('appt');   // “by appointment” that day: no times to count with
const ofDay = d => { const k = iso(d), h = (site.holidays || []).find(x => x.on <= k && k <= (x.until || x.on)); return h?.hours ? h.hours : site.hours?.[DAYS[d.getDay()]]; };
export const hoursOn = d => { if (unsure(site, iso(d))) return null; const H = ofDay(d); return appt(H) ? [] : H; };
export const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
// { on, until, next }: open right now, until when, or when it opens next. null = hours unknown
export const open = (at = now()) => {
  if (!site.hours || appt(ofDay(at)) || unsure(site, iso(at))) return null; const m = at.getHours() * 60 + at.getMinutes(), span = d => (hoursOn(d) || []).map(s => s.split('-').map(mins)).map(([a, b]) => [a, b <= a ? b + 1440 : b]);
  for (const [a, b] of span(plus(at, -1))) if (b > 1440 && m < b - 1440) return { on: true, until: clock(b, 1) };
  for (const [a, b] of span(at)) if (m >= a && m < b) return { on: true, until: clock(b, 1), soon: b - m <= 45 };
  if (!ofDay(at)) return null;   // they never said what they do that day: nobody claims it's closed
  for (let i = 0; i < 8; i++) { if (unsure(site, iso(plus(at, i))) || !ofDay(plus(at, i))) break; for (const [a] of span(plus(at, i))) if (i || a > m) return { on: false, next: clock(a, 1), day: i == 0 ? 'today' : i == 1 ? 'tomorrow' : LONG[plus(at, i).getDay()], today: !i }; }
  return { on: false };
};
// closed now, and a day that's by appointment comes before it opens again: { today: true } or { day: 'Saturday' }. null = no such day
export const byAppt = (at = now()) => { if (appt(ofDay(at))) return { today: true }; const o = open(at); if (!o || o.on || o.today) return null; for (let i = 1; i < 8; i++) { const d = plus(at, i); if (appt(ofDay(d))) return { day: LONG[d.getDay()] }; if (hoursOn(d)?.length) return null; } return null; };
export const toast = s => { let e = $('.toast'); if (!e) { e = document.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status'); document.body.append(e); } e.textContent = s; e.classList.add('on'); clearTimeout(e.t); e.t = setTimeout(() => e.classList.remove('on'), 3600); };
export const dialog = (html, cls = '') => { const d = document.createElement('dialog'); d.className = 'pop ' + cls; d.innerHTML = html + '<button class="shut" type="button" aria-label="Close"><svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>'; document.body.append(d); d.addEventListener('click', e => { if (e.target == d || e.target.closest('.shut')) d.close(); }); d.addEventListener('close', () => d.remove()); d.showModal(); return d; };
import { send as post } from './send.js'; import { unsure } from './when.js';
export const send = o => post(o, t);
export const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// a day nobody told us about
export const askDay = (at = now()) => !!site.hours && !ofDay(at) && !open(at);
export const t = { $, $$, still, now, open, byAppt, askDay, toast, dialog, send, site, clock, mins, iso, hoursOn, plus, DAYS, LONG, esc };

{ const b = $('.burger'), m = $('#pages'); if (b && m) { const b2 = $('.t-menu'); let from = b; const set = v => { b.setAttribute('aria-expanded', v); b2?.setAttribute('aria-expanded', v); if (v) { m.style.setProperty('--by', Math.round(from.getBoundingClientRect().top) + 'px'); if (from == b2) b2.style.setProperty('--mc', getComputedStyle(m).color); } m.classList.toggle('open', v); document.documentElement.classList.toggle('menu-open', v); }; const turn = x => { from = x; set(b.getAttribute('aria-expanded') != 'true'); }; b.onclick = () => turn(b); if (b2) b2.onclick = () => turn(b2); addEventListener('keydown', e => { if (e.key == 'Escape' && m.classList.contains('open')) { set(false); from.focus({ preventScroll: true }); } }); m.addEventListener('click', e => e.target.closest('a') && set(false)); matchMedia('(min-width: 900px)').addEventListener('change', () => set(false)); } }
// the bar at the bottom of a phone shows whenever none of the first screen's own buttons is on the screen, whole
{ const b = $('.tbar'), h = $('.top'); if (b && h) { new IntersectionObserver(([e]) => { const on = !e.isIntersecting; if (on && wide.matches && 'own' in document.documentElement.dataset) { const n = $('.name,.brand,.logo', h), l = [...h.children].filter(x => x.offsetWidth).at(-1); if (n && l) { b.style.paddingLeft = Math.max(16, n.getBoundingClientRect().left) + 'px'; b.style.paddingRight = Math.max(16, innerWidth - l.getBoundingClientRect().right - (innerWidth - document.documentElement.clientWidth)) + 'px'; } } b.classList.toggle('on', on); sync(); }).observe(h);
  // on a phone it comes back when somebody scrolls up, never while a link inside the page is on its way to its place
  const wide = matchMedia('(min-width: 900px)'); let up = false, dir = 1, last = scrollY, turn = last, busy = 0; const sync = () => { const on = b.classList.contains('on') && up; b.classList.toggle('up', on); document.documentElement.classList.toggle('bar-up', on && !wide.matches); b.inert = !(b.classList.contains('on') && (up || wide.matches)); }, hold = () => { busy = performance.now() + 1100; up = false; sync(); };
  wide.addEventListener('change', sync); addEventListener('hashchange', hold); document.addEventListener('click', e => { if (e.target.closest?.('a[href*="#"]')) hold(); });
  addEventListener('scroll', () => { const y = Math.max(0, scrollY), d = y - last; if (!d) return; if (d * dir < 0) { dir = -dir; turn = last; } last = y; if (performance.now() < busy) { turn = y; return; } const was = up; if (dir < 0 && turn - y > 36) up = true; else if (dir > 0 && y - turn > 10 && !document.documentElement.classList.contains('menu-open')) up = false; if (was != up) sync(); }, { passive: true }); } }
{ const k = $('.dock'), own = $$('.hero :is(.btn,.slab,.t-act)'), whole = new Map(), h = $('.top'), show = on => { k.classList.toggle('on', on); k.inert = !on; }; if (k && !own.length && document.body.classList.contains('page')) show(true); else if (k && (own.length || h)) { const io = new IntersectionObserver(L => { L.forEach(e => whole.set(e.target, e.intersectionRatio > .97)); show(![...whole.values()].some(Boolean)); }, { threshold: [0, .5, .98] }); (own.length ? own : [h]).forEach(e => io.observe(e)); } }
// how tall the strip at the top is right now, so the first screen can leave room for it
{ const n = $('.notice'), set = () => document.documentElement.style.setProperty('--strip-h', (n.offsetHeight || 0) + 'px'); if (n) { set(); new ResizeObserver(set).observe(n); } }
