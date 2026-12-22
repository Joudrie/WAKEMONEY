// Small helpers every style uses. Each style file exports objects shaped like { id, label, looks, html(ctx), run(root, ctx) }.
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const wide = () => innerWidth >= 860;
export const el = h => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
export const pic = (n, alt, attr = '') => `<img src="img/${n}.webp" alt="${alt}" decoding="async" ${attr}>`;
export const nm = '<span data-nm></span>';
export const usd = n => '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0 });
export const clamp = (a, v, b) => Math.min(b, Math.max(a, v));

// Hours: one [open, close] per weekday starting Sunday, in 24 hour numbers. null means closed.
export const hr = h => { const m = Math.round(h % 1 * 60), t = Math.floor(h); return ((t + 11) % 12 + 1) + (m ? ':' + String(m).padStart(2, '0') : '') + (t % 24 < 12 ? ' AM' : ' PM'); };
export const now = () => { const d = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/New_York' }).replace(/\u202f/g, ' ')); return { d, day: d.getDay(), h: d.getHours() + d.getMinutes() / 60 }; };
const DN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const status = H => {
  const { day, h } = now(), t = H[day];
  if (t && h >= t[0] && h < t[1]) return { open: true, text: `Open now, until ${hr(t[1])}` };
  if (t && h < t[0]) return { open: false, text: `Opens today at ${hr(t[0])}` };
  for (let i = 1; i < 8; i++) { const n = H[(day + i) % 7]; if (n) return { open: false, text: `Closed. Opens ${i == 1 ? 'tomorrow' : DN[(day + i) % 7]} at ${hr(n[0])}` }; }
};
export const hours = H => [1, 2, 3, 4, 5, 6, 0].map(i => `<li${i == now().day ? ' class="today"' : ''}><span>${DN[i]}</span><span>${H[i] ? hr(H[i][0]) + ' to ' + hr(H[i][1]) : 'Closed'}</span></li>`).join('');

// Next open days, and the times on one day. Some times are shown as taken so it looks like a real week.
export const nextDays = (H, n = 10) => { const out = [], d = now().d; for (let i = 1; out.length < n; i++) { const x = new Date(d); x.setDate(d.getDate() + i); const md = (x.getMonth() + 1) + '/' + x.getDate(); if (H[x.getDay()] && md != '12/25' && md != '1/1') out.push({ dow: DN[x.getDay()], d: x.getDate(), mon: x.toLocaleString('en-US', { month: 'short' }), H: H[x.getDay()], key: md }); } return out; };
export const picker = (box, H, { step = 1, from = 0, max = 9, on }) => {
  const D = nextDays(H), days = $('.days', box), slots = $('.slots', box); let day = D[0], time = null;
  days.innerHTML = D.map((x, i) => `<button type="button" aria-pressed="${!i}"><small>${x.dow.slice(0, 3)}</small><b>${x.d}</b><small>${x.mon}</small></button>`).join('');
  const draw = () => { let h = ''; for (let t = Math.max(day.H[0], from), n = 0; t < day.H[1] && n < max; t += step, n++) h += `<button type="button" aria-pressed="false" ${(day.d * 7 + Math.round(t * 4) * 5) % 4 == 0 ? 'disabled' : ''} data-t="${t}">${hr(t)}</button>`; slots.innerHTML = h; };
  const press = (list, b) => list.forEach(x => x.setAttribute('aria-pressed', x == b));
  days.onclick = e => { const b = e.target.closest('button'); if (!b) return; day = D[[...days.children].indexOf(b)]; time = null; press([...days.children], b); draw(); if (!calm) gsap.from(slots.children, { y: 14, opacity: 0, stagger: .025, duration: .35 }); b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); on(day, time); };
  slots.onclick = e => { const b = e.target.closest('button:not(:disabled)'); if (!b) return; time = +b.dataset.t; press([...slots.children], b); on(day, time); };
  draw(); on(day, time);
};
export const when = (d, t) => `${d.dow}, ${d.mon} ${d.d}${t == null ? '' : ' at ' + hr(t)}`;

// Pop-up panel in the look of the current site.
export const pop = (ctx, title, html, run) => {
  const d = el(`<dialog class="pop" aria-label="${title}"><div class="shade"></div><div class="in" tabindex="-1" autofocus><div class="top"><h2>${title}</h2><button class="x" type="button" aria-label="Close">×</button></div><div class="body">${html}</div></div></dialog>`), p = $('.in', d);
  ctx.root.append(d); d.showModal();
  const close = () => { gsap.to($('.shade', d), { opacity: 0, duration: .25 }); gsap.to(p, { yPercent: wide() ? 0 : 110, opacity: wide() ? 0 : 1, duration: .32, ease: 'power3.in', onComplete: () => d.remove() }); };
  gsap.to($('.shade', d), { opacity: 1, duration: .3 }); gsap.from(p, { yPercent: wide() ? 14 : 100, opacity: wide() ? 0 : 1, duration: .55, ease: 'expo.out', clearProps: 'transform' });
  $('.x', d).onclick = close; $('.shade', d).onclick = close; d.oncancel = e => { e.preventDefault(); close(); };
  run && run($('.body', d), close); return { d, close };
};
export const pressOne = (list, b) => list.forEach(x => x.setAttribute('aria-pressed', x == b));

// Number that counts to its new value.
export const count = (e, to, fmt = usd) => { const o = { v: +e.dataset.v || 0 }; e.dataset.v = to; if (calm) return e.textContent = fmt(to); gsap.to(o, { v: to, duration: .7, ease: 'power3.out', onUpdate: () => { e.textContent = fmt(Math.round(o.v)); }, onComplete: () => { e.textContent = fmt(to); } }); };

// Drag with speed. move(dx, dy, e) while down, end(vx, vy, moved) on release.
export const drag = (e, sig, { start, move, end, both }) => {
  let on = false, x, y, vx = 0, vy = 0, t, far = 0; e.style.touchAction = both ? 'none' : 'pan-y';
  e.addEventListener('pointerdown', v => { if (v.button || v.target.closest('[data-nodrag]')) return; on = true; x = v.clientX; y = v.clientY; t = v.timeStamp; vx = vy = far = 0; start && start(v); }, { signal: sig });
  addEventListener('pointermove', v => { if (!on) return; const dx = v.clientX - x, dy = v.clientY - y, dt = Math.max(1, v.timeStamp - t); vx = vx * .6 + dx / dt * .4; vy = vy * .6 + dy / dt * .4; far += Math.abs(dx) + Math.abs(dy); x = v.clientX; y = v.clientY; t = v.timeStamp; move(dx, dy, v); }, { signal: sig });
  const up = v => { if (!on) return; on = false; if (v.timeStamp - t > 80) vx = vy = 0; end && end(vx, vy, far); };
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, up, { signal: sig });
  e.addEventListener('dragstart', v => v.preventDefault(), { signal: sig });
  e.addEventListener('click', v => { if (far > 8) { v.preventDefault(); v.stopPropagation(); far = 0; } }, { signal: sig, capture: true });
};

// Things that fade or open as they come on screen.
export const reveal = (root, sig) => { const o = new IntersectionObserver(E => E.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); o.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .08 }); $$('[data-up],[data-open]', root).forEach(e => o.observe(e)); sig.addEventListener('abort', () => o.disconnect()); };

// Runs draw(time) only while the element is on screen.
export const loop = (e, sig, draw) => { let id = 0, on = false; const f = t => { draw(t); id = requestAnimationFrame(f); }; const o = new IntersectionObserver(([x]) => { if (x.isIntersecting && !on) { on = true; id = requestAnimationFrame(f); } else if (!x.isIntersecting && on) { on = false; cancelAnimationFrame(id); } }); o.observe(e); sig.addEventListener('abort', () => { cancelAnimationFrame(id); o.disconnect(); }); };

// Loads the 3D pieces only when a style needs them.
export const three = () => import('./3d/3d.js');
export const css = (root, v) => getComputedStyle(root).getPropertyValue(v).trim();

// Address, phone and hours block at the end of every style. The number is a made-up 555 one.
export const foot = (H, head, line = 'Main Street, Wakefield') => `<section class="foot"><div data-up><h2>${head}</h2><p class="st"><i class="${status(H).open ? 'on' : ''}"></i>${status(H).text}</p><p>${line}</p><p><a href="#" data-say="On a real site this calls you.">(781) 555-0100</a></p></div><ul class="hrs" data-up style="--i:2">${hours(H)}</ul></section>`;
// Links that only make sense on a real site say what they would do.
export const say = ctx => ctx.root.addEventListener('click', e => { const a = e.target.closest('[data-say]'); if (a) { e.preventDefault(); ctx.toast(a.dataset.say); } });
export const to = (root, s) => { const e = $(s, root); if (e) scrollTo({ top: e.getBoundingClientRect().top + scrollY - 20, behavior: calm ? 'instant' : 'smooth' }); };
