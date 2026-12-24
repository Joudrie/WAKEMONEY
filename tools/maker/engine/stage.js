// The live 3D piece in its box. One canvas for each box. The scroll moves it: k goes from 0 to 3 while the box goes by.
import * as THREE from 'three'; import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'; import { group, still, clamp } from './kit.js';
export const FAR = 7.4; // how far away the camera is, in sizes of the piece
export const make = (box, o = {}) => {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!o.shoot }); r.setPixelRatio(o.shoot ? 1 : Math.min(devicePixelRatio, 1.75)); r.toneMapping = THREE.ACESFilmicToneMapping; box.append(r.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, .1, 120), R = group(), T = group(R); scene.add(T); const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  // S.front = 1: it has a front (a bear, a sign). It comes in facing people, without the push, sways a little and turns back after a drag
  const S = { r, scene, cam, R, T, size: 1.5, tilt: .12, sway: 0, idle: .35, a: 0, v: 0, wide: false, box, grow: 1, drop: 0, n: 0 };
  // px = how many pixels the piece may take, worked out like the still picture in base.css
  S.fit = () => { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; r.setSize(w, h, false); const px = o.px || Math.min(w * (S.span || .84), h * .9 / (S.tall || 1)), view = S.size * 2 * h / px; S.dist = S.size * FAR + (S.n++ % 2) * 1e-4; cam.fov = Math.atan(view / 2 / S.dist) * 360 / Math.PI; cam.position.set(0, 0, S.dist); cam.aspect = w / h; cam.setViewOffset(w, h, 0, 0, w, h); cam.updateProjectionMatrix(); };
  let on = false, x = 0, x0 = 0, y0 = 0, far = 0; const c = r.domElement, mo = { x: 0, y: 0 }, ray = new THREE.Raycaster();
  c.addEventListener('pointerdown', e => { on = true; x = x0 = e.clientX; y0 = e.clientY; far = 0; S.v = 0; }); addEventListener('pointermove', e => { if (e.pointerType == 'mouse') { mo.x = e.clientX / innerWidth - .5; mo.y = e.clientY / innerHeight - .5; } if (!on) return; const d = e.clientX - x; x = e.clientX; far = Math.max(far, Math.hypot(e.clientX - x0, e.clientY - y0)); S.a += d * .0105; S.v = d * .55; });
  const hit = (cx, cy) => { const b = c.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((cx - b.left) / b.width * 2 - 1, 1 - (cy - b.top) / b.height * 2), cam); return ray.intersectObject(R, true)[0]; };
  const up = e => { if (on && far < 7 && e.type == 'pointerup' && S.tap) { const q = hit(e.clientX, e.clientY); if (q) S.tap(q); } on = false; }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  // the button under it taps the middle of the piece
  S.poke = () => { const b = c.getBoundingClientRect(); let q; for (const [u, v] of [[.5, .5], [.5, .6], [.5, .4], [.4, .5], [.6, .5], [.5, .7], [.5, .3]]) if (q = hit(b.left + b.width * u, b.top + b.height * v)) break; S.tap?.(q || { point: new THREE.Vector3(), object: R }); if (!S.tap) S.v = 9; };
  S.turn = (dt, t) => { if (!on) { S.a += S.v * dt; S.v *= Math.pow(.05, dt); if (S.sway) S.a *= Math.pow(.35, dt); else if (!still) S.a += S.idle * dt; } T.rotation.y += (mo.x * .3 - T.rotation.y) * .08; T.rotation.x += (S.tilt + mo.y * .16 - T.rotation.x) * .08; R.rotation.y = S.a + (S.sway && !still ? Math.sin((t - (S.t0 || 0)) * .75) * S.sway : 0); };
  return S;
};
const one = async (piece, site, el, t) => {
  const box = el.querySelector('.spin'), steps = +el.dataset.steps || 1, k0 = +el.dataset.k || 0, D = { ...site.D, ...site.D.opt, logo: site.logo }; if (t.$$) await Promise.all([...document.fonts].map(f => D.face.includes(f.family.replace(/["']/g, '')) ? f.load().catch(() => 0) : 0));
  const S = make(box), step = piece(S, D); if (S.front) S.sway ||= .3; S.T.rotation.x = S.tilt; S.fit(); new ResizeObserver(S.fit).observe(box);
  // k: still while the box is all in view at the top, then on to 3 as it leaves. The end comes while two thirds of it is still on the screen. A tall box (steps) walks through one step at a time
  const top = () => el.getBoundingClientRect(), at = () => { if (window.PIECE_K != null) return window.PIECE_K; const b = top(), run = b.height - innerHeight; if (steps > 1 && run > 60) return clamp(-b.top / run) * 3; const y = scrollY + b.top, from = Math.max(0, y + b.height - innerHeight * .92), to = y + b.height * .3; return k0 + clamp((scrollY - from) / Math.max(80, to - from)) * (3 - k0); };
  let k = at(), tt = 0, last = 0, id = 0, on = false, slow = 0, n = 0, ready = false;
  // let it settle first without showing it, a little at a time, so nothing pops in
  for (let i = 0, a = performance.now(); i < 46; i++) { tt += .05; S.turn(.05, tt); step(.05, tt, k); if (performance.now() - a > 9) { await new Promise(r => setTimeout(r)); a = performance.now(); } } if (!still && !S.sway) S.a = 0;
  const go = q => { const real = q - last, dt = clamp(real / 1000, 0, .05); last = q; tt += ready == 2 ? dt : 0; slow += real; if (++n == 50) { const pr = S.r.getPixelRatio(); if (slow / n > 24 && pr > 1) { S.r.setPixelRatio(Math.max(1, pr - .35)); S.fit(); } slow = n = 0; } k += (at() - k) * (window.PIECE_K != null ? 1 : Math.min(1, dt * 9)); if (ready == 2) { S.turn(dt, tt); step(dt, tt, k); } else if (ready === false) { S.turn(0, tt); step(0, tt, k); } S.r.render(S.scene, S.cam); if (ready === false) ready = 1; else if (ready == 1) { ready = 2; el.classList.add('live'); if (S.front) S.t0 = tt; else if (!still) S.v += S.sway ? 2.4 : 4; } id = requestAnimationFrame(go); };
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !on) { on = true; slow = n = 0; last = performance.now(); id = requestAnimationFrame(go); } else if (!e.isIntersecting) { on = false; cancelAnimationFrame(id); } }, { rootMargin: '80px' }).observe(el);
  S.r.domElement.addEventListener('webglcontextlost', () => { cancelAnimationFrame(id); el.classList.remove('live'); }); el.querySelector('.hint')?.addEventListener('click', S.poke);
  // its button is gone while the thing plays, and comes back after. S.busy (true or false) says so itself, S.show = how many ms it takes, else 4 seconds
  if (S.tap) { const tap = S.tap; let w = 0; S.tap = q => { const x = tap(q); el.classList.add('plays'); clearInterval(w); const t0 = performance.now(); w = setInterval(() => { if (S.busy === true || performance.now() - t0 < (S.busy === false ? 600 : S.show || 4000)) return; clearInterval(w); el.classList.remove('plays'); }, 200); return x; }; } window.FRONT = { S, get k() { return k; } };
};
export default (piece, site, boxes, t) => Promise.all(boxes.map(b => one(piece, site, b, t)));
