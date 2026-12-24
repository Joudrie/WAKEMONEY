// Runs on every page: open or closed right now, the phone menu, the notice, and what the working sections share.
export const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const site = JSON.parse($('#site')?.textContent || '{}');
export const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'], LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const now = () => { const f = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: site.zone || 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date()).map(p => [p.type, p.value])); return new Date(+f.year, f.month - 1, +f.day, f.hour % 24, +f.minute); };
export const mins = t => { const [h, m] = t.split(':'); return h * 60 + +m; };
export const clock = (m, full) => { m = (m + 1440) % 1440; const h = Math.floor(m / 60), q = m % 60; return m == 720 && !full ? 'noon' : `${h % 12 || 12}${q ? ':' + String(q).padStart(2, '0') : ''}${full ? h < 12 ? ' am' : ' pm' : ''}`; };
export const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const hoursOn = d => { const h = (site.holidays || []).find(x => x.on == iso(d)); return h ? h.hours : site.hours?.[DAYS[d.getDay()]]; };
export const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
// { on, until, next }: open right now, until when, or when it opens next. null = hours unknown
export const open = (at = now()) => {
  if (!site.hours) return null; const m = at.getHours() * 60 + at.getMinutes(), span = d => (hoursOn(d) || []).map(s => s.split('-').map(mins)).map(([a, b]) => [a, b <= a ? b + 1440 : b]);
  for (const [a, b] of span(plus(at, -1))) if (b > 1440 && m < b - 1440) return { on: true, until: clock(b, 1) };
  for (const [a, b] of span(at)) if (m >= a && m < b) return { on: true, until: clock(b, 1), soon: b - m <= 45 };
  for (let i = 0; i < 8; i++) for (const [a] of span(plus(at, i))) if (i || a > m) return { on: false, next: clock(a, 1), day: i == 0 ? 'today' : i == 1 ? 'tomorrow' : LONG[plus(at, i).getDay()], today: !i };
  return { on: false };
};
export const toast = s => { let e = $('.toast'); if (!e) { e = document.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status'); document.body.append(e); } e.textContent = s; e.classList.add('on'); clearTimeout(e.t); e.t = setTimeout(() => e.classList.remove('on'), 3600); };
export const dialog = (html, cls = '') => { const d = document.createElement('dialog'); d.className = 'pop ' + cls; d.innerHTML = html + '<button class="shut" type="button" aria-label="Close"><svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>'; document.body.append(d); d.addEventListener('click', e => { if (e.target == d || e.target.closest('.shut')) d.close(); }); d.addEventListener('close', () => d.remove()); d.showModal(); return d; };
// opens a finished text message on a phone. On a computer it offers to copy it, email it or call
export const send = ({ words, subject = '', to = site.text }) => {
  const phone = matchMedia('(pointer: coarse)').matches, tel = (to || '').replace(/\D/g, ''), mail = site.email && `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(words)}`;
  if (phone && tel) { location.href = `sms:+1${tel}?&body=${encodeURIComponent(words)}`; return; } if (phone && mail) { location.href = mail; return; }
  const d = dialog(`<h2>Ready to send</h2><p>${tel ? `Text this to <b>${to}</b>${mail ? ', or email it' : ''}.` : mail ? 'Email it, or copy it.' : `Call <b>${site.phone}</b> and read them this.`}</p><label for="mynum">Your phone number, so they can answer</label><input class="field" id="mynum" type="tel" autocomplete="tel"><textarea class="field" rows="7" readonly aria-label="Your message"></textarea><div class="row"><button class="btn main" type="button">Copy it</button>${mail ? `<a class="btn" href="${mail}">Email it</a>` : ''}</div>`, 'sendit'); const t = $('textarea', d); t.value = words; $('#mynum', d).oninput = e => { const n = e.target.value.trim(); t.value = words + (n ? `\nMy number is ${n}.` : ''); const m = $('a.btn', d); if (m) m.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(t.value)}`; };
  $('button.main', d).onclick = async () => { try { await navigator.clipboard.writeText(words); } catch { t.select(); document.execCommand('copy'); } toast('Copied'); };
};
export const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const t = { $, $$, still, now, open, toast, dialog, send, site, clock, mins, iso, hoursOn, plus, DAYS, LONG, esc };

const paint = () => { const o = open(); document.documentElement.dataset.now = o ? o.on ? 'yes' : 'no' : ''; if (!o) return;
  $$('[data-open]').forEach(e => { const long = e.dataset.open == 'long'; e.textContent = o.on ? o.soon ? `Closing at ${o.until}` : `Open until ${o.until}` : o.next ? long || o.today ? `Closed. Opens ${o.today ? 'at' : o.day + ' at'} ${o.next}` : `Opens ${o.day} at ${o.next}` : 'Closed'; }); const d = DAYS[now().getDay()]; $$('[data-days]').forEach(e => e.classList.toggle('today', e.dataset.days.split(' ').includes(d)));
  const h = (site.holidays || []).find(x => x.on == iso(now())); if (h) $$('[data-days].today:not(tr)').forEach(e => { if (/today/i.test(e.textContent)) e.textContent = h.hours.length ? 'Today ' + h.hours.map(s => s.split('-').map(x => clock(mins(x))).join(' to ')).join(', ') : 'Closed today'; }); };
paint(); setInterval(paint, 60000);
{ const n = $('.notice'), d = iso(now()); if (n) n.hidden = !((!n.dataset.from || d >= n.dataset.from) && (!n.dataset.until || d <= n.dataset.until)); $$('[data-until]:not(.notice)').forEach(e => { const w = iso(plus(now(), 14)); e.hidden = e.dataset.until < d || e.dataset.until > w; }); }
{ const b = $('.burger'), m = $('#pages'); if (b && m) { const set = v => { b.setAttribute('aria-expanded', v); m.classList.toggle('open', v); document.documentElement.classList.toggle('menu-open', v); }; b.onclick = () => set(b.getAttribute('aria-expanded') != 'true'); addEventListener('keydown', e => { if (e.key == 'Escape' && m.classList.contains('open')) { set(false); b.focus(); } }); m.addEventListener('click', e => e.target.closest('a') && set(false)); matchMedia('(min-width: 900px)').addEventListener('change', () => set(false)); } }
// the bar at the bottom of a phone shows once the first screen's own buttons are gone
{ const k = $('.dock'), h = $('.hero .acts') || $('.top'); if (k && h) new IntersectionObserver(([e]) => { const on = !e.isIntersecting; k.classList.toggle('on', on); k.inert = !on; }).observe(h); }
