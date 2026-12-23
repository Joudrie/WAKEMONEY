// Runs every front page: fits the big lettering, turns the page color as you scroll, and drives the spinning piece.
import { stage, still, clamp, mix, ss } from './kit.js';
import wheel from './wheel.js'; import car from './car.js'; import pole from './pole.js'; import gauge from './gauge.js'; import blade from './blade.js'; import pipes from './pipes.js'; import dial from './dial.js'; import arch from './arch.js'; import ink from './ink.js'; import house from './house.js'; import stack from './stack.js'; import disco from './disco.js'; import crate from './crate.js'; import speaker from './speaker.js'; import pasta from './pasta.js'; import tooth from './tooth.js'; import tow from './tow.js'; import bloom from './bloom.js'; import eyes from './eyes.js'; import pins from './pins.js'; import own from './own.js';
const KIND = { wheel, car, pole, gauge, blade, pipes, dial, arch, ink, house, stack, disco, crate, speaker, pasta, tooth, tow, bloom, eyes, pins }, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const D = JSON.parse($('#d').textContent), body = document.body, show = $('#show'), box = $('.spin'), back = $('.back');
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), bg = D.bg.map(hex), css = a => `rgb(${a.map(Math.round)})`, blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

// Every line of a headline is stretched to the full width, but never taller than its share of the screen.
const fit = () => { const wide = innerWidth / innerHeight > .95; $$('.fit').forEach(h => { const L = $$('span', h), W = h.clientWidth, name = h.classList.contains('name'), max = wide ? name ? Math.max(70, Math.min(innerHeight * .62, innerHeight - h.offsetTop - $('.end').offsetHeight - 14)) : innerHeight * .42 : innerHeight * (name ? .36 : .27), z = L.map(s => { s.style.fontSize = '100px'; const r = document.createRange(); r.selectNodeContents(s); return Math.min(W / r.getBoundingClientRect().width * 99, wide ? 400 : W * .42); }); const lh = D.lh || .86, tot = z.reduce((a, b) => a + b, 0) * lh, k = Math.min(1, max / tot); L.forEach((s, i) => { s.style.fontSize = z[i] * k + 'px'; }); }); };

let paintBg = null, tint = null; const meta = $('meta[name=theme-color]');
const color = k => { let c = bg[0]; for (let i = 1; i < bg.length; i++) c = blend(c, bg[i], clamp((k - i + .8) / .45)); if (tint) c = tint(c, k); const v = css(c); if (v != paintBg) { paintBg = v; body.style.setProperty('--bg', v); meta.content = v; } };
const at = () => clamp(scrollY / Math.max(1, show.offsetHeight - innerHeight)) * (D.bg.length - 1);

const run = async () => {
  await Promise.all([...document.fonts].filter(f => D.fonts.includes(f.family.replace(/"/g, ''))).map(f => f.load().catch(() => { }))); fit(); body.classList.add('ready'); addEventListener('resize', fit); color(at());
  let S, step; try { S = stage(box); step = KIND[D.kind](S, { ...D, face: `"${D.fonts[0]}"`, text: `"${D.fonts[1] || D.fonts[0]}"` }); } catch (e) { console.warn(e); body.classList.add('flat'); addEventListener('scroll', () => color(at()), { passive: true }); return; }
  S.fit(); let k = at(), last = 0, id = 0, on = false, slow = 0, n = 0, age = 0; if (!still && D.kind != 'dial') S.v = S.sway ? 4 : 8;
  if (D.kind == 'dial') tint = (c, q) => q > .8 ? c : (h => blend(h < .5 ? blend(bg[0], [255, 226, 122], h * 2) : blend([255, 226, 122], bg[1], h * 2 - 1), c, clamp((q - .5) / .3)))(S.temp || 0);
  if (D.paints) { const b = $$('.paints button'); let own = null; b.forEach((e, i) => e.onclick = () => { b.forEach(o => o.setAttribute('aria-pressed', o == e)); S.paint(i); own = i; }); let cur = null; tint = c => { if (own == null) return c; const to = hex(D.paintBg[own]); cur = cur ? blend(cur, to, .12) : c; return cur; }; }
  const go = t => { const real = t - last, dt = clamp(real / 1000, 0, .05); last = t; age += dt; slow += real; if (++n == 50) { const pr = S.r.getPixelRatio(); if (slow / n > 24 && pr > 1) { S.r.setPixelRatio(Math.max(1, pr - .35)); S.fit(); } slow = n = 0; } k += (at() - k) * Math.min(1, dt * 10); color(at()); S.turn(dt, t / 1000); step(dt, t / 1000, k); const s = still || D.own ? 1 : Math.min(1, 1 - Math.pow(1 - clamp(age / .9), 4)); { const e = ss(k, .15, .85); S.T.scale.setScalar((.35 + .65 * s) * mix(1, S.grow, e)); S.T.position.y = -S.drop * e; back.style.opacity = 1 - ss(k, 1.5, 2.3); } S.r.render(S.scene, S.cam); if (!body.classList.contains('up')) body.classList.add('up'); id = requestAnimationFrame(go); };
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !on) { on = true; slow = n = 0; last = performance.now(); id = requestAnimationFrame(go); } else if (!e.isIntersecting) { on = false; cancelAnimationFrame(id); } }).observe(box);
  S.r.domElement.addEventListener('webglcontextlost', () => { cancelAnimationFrame(id); body.classList.add('flat'); }); window.FRONT = { S, get k() { return k; } };
};
const day = new Date().toLocaleDateString('en-US', { weekday: 'short', timeZone: 'America/New_York' }); $$('[data-d]').forEach(e => { if (e.dataset.d.split(' ').includes(day)) e.classList.add('today'); });
own(); run();
