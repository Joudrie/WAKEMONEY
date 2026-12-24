// Stands in for tools/fronts/src/kit.js when a moving piece runs inside a box in the hero: same tools, but the stage fits the box, and play() runs it.
import * as THREE from 'three'; import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'; import { still, clamp, group } from '../../fronts/src/kit.js';
export * from '../../fronts/src/kit.js';

// fit = [half width, bottom, top] of the piece at rest, measured (see pieces.json). Without it S.size and S.tall are used
export const stage = (box, fit) => {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true }), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, .1, 80), R = group(), T = group(R), c = r.domElement; r.setPixelRatio(Math.min(devicePixelRatio, 1.75)); r.toneMapping = THREE.ACESFilmicToneMapping; scene.add(T);
  const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose();
  const S = { r, scene, cam, R, T, size: 1.5, tilt: .12, sway: 0, idle: .35, a: 0, v: 0, wide: false, box, grow: 1, drop: 0 };
  S.fit = () => {
    const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; r.setSize(w, h, false); S.wide = w / h > .95; const tall = S.size * (S.tall || 1), [X, lo, hi] = fit || [S.size, -tall, tall], view = Math.max((hi - lo) / .92, X * 2 / .92 * h / w);
    S.dist = view / 2 / Math.tan(cam.fov * Math.PI / 360); cam.position.set(0, 0, S.dist); cam.aspect = w / h; cam.setViewOffset(w, h, 0, -(lo + hi) / 2 * h / view, w, h); cam.updateProjectionMatrix(); S.fresh?.();
  };
  let on = false, x = 0, x0 = 0, y0 = 0, far = 0; const ray = new THREE.Raycaster(), hit = (u, v) => { ray.setFromCamera(new THREE.Vector2(u, v), cam); return ray.intersectObject(R, true)[0]; };
  c.addEventListener('pointerdown', e => { if (e.button) return; on = true; x = x0 = e.clientX; y0 = e.clientY; far = 0; S.v = 0; });
  addEventListener('pointermove', e => { if (on) { const d = e.clientX - x; x = e.clientX; far = Math.max(far, Math.hypot(x - x0, e.clientY - y0)); S.a += d * .0105; S.v = d * .55; if (Math.abs(x - x0) > 12) { c.classList.add('held'); S.touched?.(); } } else if (e.pointerType == 'mouse') { mo.x = e.clientX / innerWidth - .5; mo.y = e.clientY / innerHeight - .5; } });
  const mo = { x: 0, y: 0 }, up = e => { if (on && far < 7 && e.type == 'pointerup') { const b = c.getBoundingClientRect(), h = hit((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); if (h) { S.touched?.(); S.tap ? S.tap(h) : S.v = 7; } } on = false; c.classList.remove('held'); }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  // what the hint button does: the same as a tap, on the first part of the piece that's in the way
  S.poke = () => { for (const [u, v] of [[0, 0], [0, -.2], [0, .25], [.2, 0], [-.2, 0], [0, -.45], [.35, -.2], [-.35, -.2]]) { const h = S.tap && hit(u, v); if (h) return S.tap(h); } S.v = 7; };
  S.turn = (dt, t) => { if (!on) { S.a += S.v * dt; S.v *= Math.pow(.05, dt); if (S.sway) S.a *= Math.pow(.35, dt); else if (!still) S.a += S.idle * dt; } T.rotation.y += (mo.x * .3 - T.rotation.y) * .08; T.rotation.x += (S.tilt + mo.y * .16 - T.rotation.x) * .08; R.rotation.y = S.a + (S.sway && !still ? Math.sin(t * .75) * S.sway : 0); };
  return S;
};

// Where on its own little story the piece is, 0 to 3. Usually it rests in one pose. beats [0, 1, 2] = slowly visits those and comes back; with scroll, it follows how far the hero has scrolled away
const follow = ({ rest = 0, beats, scroll }, box) => {
  if (still || !(beats?.length > 1)) return () => beats?.length == 1 ? beats[0] : rest; const ease = f => f * f * (3 - 2 * f);
  if (scroll) { const h = box.closest('.hero') || box; let k = 0; return dt => { const b = h.getBoundingClientRect(); k += (clamp(-b.top / (b.height * .7)) * (beats.length - 1) - k) * Math.min(1, dt * 6); const n = Math.min(beats.length - 2, Math.floor(k)); return beats[n] + (beats[n + 1] - beats[n]) * (k - n); }; }
  const L = [...beats, ...beats.slice(1, -1).reverse()], REST = 5, GO = 3.5; let u = 0; return dt => { u += dt; const n = Math.floor(u / (REST + GO)), a = L[n % L.length], b = L[(n + 1) % L.length]; return a + (b - a) * ease(clamp((u - n * (REST + GO) - REST) / GO)); };
};

export const options = d => { const q = f => `"${f}"`; return { name: '', ink: '#1b1c22', pop: d.main, bg: [d.second, d.main, d.second, d.main], ...d, short: d.short || d.name, ...d.opt, face: q(d.face), text: q(d.text || d.face) }; };
export const play = async (box, make, d) => {
  await Promise.all([d.face, d.text].map(f => f && document.fonts.load(`700 40px "${f}"`).catch(() => { }))); const S = stage(box, d.fit), step = make(S, options(d)), c = S.r.domElement, at = follow(d, box); S.fit(); if (d.turn) S.a = d.turn;
  S.T.rotation.x = S.tilt; let id = 0, on = false, last = 0, age = 0, seen = 0, n = 0, slow = 0, every = 1, f = 0;
  const draw = dt => { age += dt; seen += dt; S.turn(dt, age); step(dt, age, at(dt)); S.T.scale.setScalar(still ? 1 : 1 - .12 * Math.pow(1 - clamp(seen / 1.1), 3)); S.r.render(S.scene, S.cam); };
  // slow phone: fewer dots first, then every second or third frame
  const go = now => { id = requestAnimationFrame(go); const real = now - last; last = now; slow += Math.min(real, 200); if (++n == 45) { const pr = S.r.getPixelRatio(); if (slow / n > 24) { if (pr > 1) { S.r.setPixelRatio(Math.max(1, pr - .4)); S.fit(); } else every = Math.min(3, every + 1); } slow = n = 0; } f += real; if (n % every) return; draw(clamp(f / 1000, 0, .05)); f = 0; };
  // whatever it does to arrive is over before anybody sees it
  for (let i = 0; i < (still ? 90 : 60); i++) { age += .033; S.turn(.033, age); step(.033, age, at(0)); }
  if (S.r.extensions.has('KHR_parallel_shader_compile')) await S.r.compileAsync(S.scene, S.cam).catch(() => { }); c.addEventListener('webglcontextlost', () => { cancelAnimationFrame(id); io.disconnect(); box.classList.remove('live'); box.classList.add('flat'); });
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting == on || still) return; on = !on; cancelAnimationFrame(id); if (on) { last = performance.now(); slow = n = f = 0; id = requestAnimationFrame(go); } });
  S.fresh = () => S.r.render(S.scene, S.cam); box.append(c); new ResizeObserver(S.fit).observe(box); S.fit(); io.observe(box); S.draw = draw; return S;
};
