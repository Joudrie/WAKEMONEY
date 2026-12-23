// The section with the place's own things: its logo as a thick sign you can spin, its photos on a turning ring, and its price list.
import { still, clamp } from './kit.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], near = (a, n) => ((a % 360) + 540) % 360 - 180;

// Drag sideways to spin. A press that doesn't move counts as a tap.
const hold = (el, move, end, tap) => {
  let x = 0, t = 0, far = 0, v = 0, on = false;
  el.addEventListener('pointerdown', e => { if (e.button) return; on = true; x = e.clientX; t = e.timeStamp; far = v = 0; });
  addEventListener('pointermove', e => { if (!on) return; const d = e.clientX - x, dt = Math.max(8, e.timeStamp - t); if (!d) return; x = e.clientX; t = e.timeStamp; far += Math.abs(d); v += (d / dt * 1000 - v) * .5; move(d); });
  const up = e => { if (!on) return; on = false; if (e.type == 'pointerup' && far < 8) tap && tap(e); else end(e.timeStamp - t > 80 ? 0 : v); }; addEventListener('pointerup', up); addEventListener('pointercancel', up); return () => on;
};

const sign = el => {
  const slab = $('.slab', el), img = $('img', slab), spins = el.classList.contains('spins'), deep = 7, N = 9;
  for (let i = 0; i < N; i++) { const c = img.cloneNode(); c.alt = ''; c.className = 'edge'; c.style.transform = `translateZ(${(i / (N - 1) * 2 - 1) * deep}px)`; slab.insertBefore(c, img); }
  if (spins) { const b = img.cloneNode(); b.alt = ''; b.style.transform = `rotateY(180deg) translateZ(${deep + .6}px)`; b.className = 'far'; slab.append(b); } img.style.transform = `translateZ(${deep + .6}px)`;
  let v = 0, age = 0, x = spins ? -28 : 0; const held = hold(el, d => { x += d * .5; if (!spins) x = clamp(x, -62, 62); }, w => { v = clamp(w * .5, -900, 900); }, () => { v = spins ? 520 : 260; });
  return { el, scroll: d => { if (!held()) v += clamp(d, -80, 80) * (spins ? 1.1 : .5); }, step: dt => { age += dt; if (!held()) { if (spins) { v += ((still ? 0 : 34) - v) * Math.min(1, dt * 1.3); x += v * dt; } else { v += (-x * 26 - v * 3.2) * dt; x = clamp(x + v * dt, -62, 62); } } const w = spins || still ? 0 : Math.sin(age * .95) * 24; slab.style.transform = `rotateX(${still ? 0 : (Math.sin(age * .7) * 4).toFixed(2)}deg) rotateY(${(x + w).toFixed(2)}deg)`; } };
};

const ring = (el, rows) => {
  const drum = $('.drum', el), F = $$('figure', drum), n = F.length, gap = 360 / n; let a = 9, v = 0, to = null, rest = 0, cur = -1, R = 1; const real = F.filter(f => !f.hasAttribute('aria-hidden')).length;
  const w = () => { R = F[0].offsetWidth * parseFloat(el.style.getPropertyValue('--k')); }; w(); addEventListener('resize', w);
  const go = i => { to = a + near(-i * gap - a); rest = still ? 1e9 : 7; };
  const held = hold(el, d => { to = null; a += d / R * 57.3; }, s => { v = clamp(s / R * 57.3, -500, 500); rest = 1.2; }, e => { const f = e.target.closest('figure'); if (f) go(F.indexOf(f)); });
  rows.forEach(b => b.addEventListener('click', () => { go(+b.dataset.i); if (el.getBoundingClientRect().bottom < 90) el.scrollIntoView({ behavior: still ? 'instant' : 'smooth', block: 'start' }); })); el.addEventListener('keydown', e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); go((cur + k + n) % n); } });
  return { el, scroll: d => { if (!held() && to == null) v -= clamp(d, -60, 60) * .35; }, step: dt => {
    if (!held()) { if (to != null) { a += (to - a) * Math.min(1, dt * 6); v = 0; rest -= dt; if (rest < 0) to = null; } else { v += ((still ? 0 : -13) - v) * Math.min(1, dt * 1.6); a += v * dt; } }
    drum.style.transform = `translateZ(${-R}px) rotateX(-10deg) rotateY(${a.toFixed(3)}deg)`; let best = 0, bc = -2; F.forEach((f, i) => { const c = Math.cos((a + i * gap) / 57.29578); if (c > bc) { bc = c; best = i; } f.style.setProperty('--o', clamp((.62 - c) * .55, 0, .74).toFixed(3)); });
    if (best != cur) { cur = best; rows.forEach(b => b.setAttribute('aria-pressed', +b.dataset.i == best % real)); } } };
};

export default () => {
  const L = [...$$('.board').map(sign), ...$$('.ring').map(r => ring(r, $$('[data-i]')))]; if (!L.length) return; const seen = new Set(); let id = 0, last = 0, y = scrollY;
  const go = t => { const dt = clamp((t - last) / 1000, 0, .05), d = scrollY - y; last = t; y = scrollY; L.forEach(o => { if (!seen.has(o.el)) return; if (d) o.scroll(d); o.step(dt); }); id = seen.size ? requestAnimationFrame(go) : 0; };
  const io = new IntersectionObserver(E => { E.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); if (seen.size && !id) { last = performance.now(); y = scrollY; id = requestAnimationFrame(go); } }, { rootMargin: '120px' }); L.forEach(o => { o.step(0); io.observe(o.el); });
  const soon = new IntersectionObserver(([e]) => { if (e.isIntersecting) { $$('.own img').forEach(i => { i.loading = 'eager'; }); soon.disconnect(); } }, { rootMargin: '1800px' }); soon.observe($('.own')); window.OWN = L;
};
