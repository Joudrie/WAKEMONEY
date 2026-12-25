// Shared bits for the spinning pieces: the 3D stage, easing, lettering on things, and dragging.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
export { THREE };
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t;
export const ss = (x, a, b) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const hump = (x, a, b, c, d) => ss(x, a, b) * (1 - ss(x, c, d));
export const pop = t => t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
export const seeded = s => () => (s = s * 16807 % 2147483647) / 2147483647;
export const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .5, ...o });
export const shiny = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .32, clearcoat: 1, clearcoatRoughness: .08, ...o });
export const chrome = (color = '#d4d7dc', roughness = .16) => new THREE.MeshStandardMaterial({ color, metalness: 1, roughness });
export const lathe = (p, n = 96) => { const g = new THREE.LatheGeometry(p.map(([r, z]) => new THREE.Vector2(r, z)), n); g.rotateX(Math.PI / 2); return g; };
// one lash: a thin curl that tapers
export const lashGeo = () => { const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -.1, .34), new THREE.Vector3(0, .34, .52)), n = 14, m = 7, p = [], ix = []; for (let i = 0; i <= n; i++) { const u = i / n, o = c.getPoint(u), R = .026 * (1 - u * .94); for (let j = 0; j <= m; j++) { const a = j / m * 6.2832; p.push(o.x + Math.cos(a) * R, o.y + Math.sin(a) * R * .8, o.z + Math.sin(a) * R * .3); if (i < n && j < m) { const q = i * (m + 1) + j; ix.push(q, q + 1, q + m + 1, q + 1, q + m + 2, q + m + 1); } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
export const vase = (p, n = 72) => new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), n);
// a smooth body through rings of [height, half width, half depth, x, z]
export const loft = (R, m, o = {}) => { const N = o.n || 64, rows = o.rows || 72, cv = new THREE.CatmullRomCurve3(R.map(q => new THREE.Vector3(q[1], q[0], q[2]))), cc = new THREE.CatmullRomCurve3(R.map((q, i) => new THREE.Vector3(q[3] || 0, i, q[4] || 0))), e = 2 / (o.e || 2), p = [], uv = [], ix = []; for (let j = 0; j <= rows; j++) { const v = cv.getPoint(j / rows), c = cc.getPoint(j / rows); for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, C = Math.sin(a), Q = -Math.cos(a); p.push(c.x + Math.sign(C) * Math.pow(Math.abs(C), e) * Math.max(0, v.x), v.y, c.z + Math.sign(Q) * Math.pow(Math.abs(Q), e) * Math.max(0, v.z)); uv.push(i / N, j / rows); if (i < N && j < rows) { const s = j * (N + 1) + i; ix.push(s, s + N + 1, s + 1, s + 1, s + N + 1, s + N + 2); } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); const n = g.attributes.normal; for (let j = 0; j <= rows; j++) { const A = j * (N + 1), B = A + N, x = n.getX(A) + n.getX(B), y = n.getY(A) + n.getY(B), z = n.getZ(A) + n.getZ(B), l = Math.hypot(x, y, z) || 1; n.setXYZ(A, x / l, y / l, z / l); n.setXYZ(B, x / l, y / l, z / l); } return new THREE.Mesh(g, m); };
export const lit = (S, o = {}) => { S.r.toneMapping = THREE.NoToneMapping; S.scene.environmentIntensity = o.env ?? .6; const l = new THREE.DirectionalLight(o.color || '#fff', o.sun ?? 1.7); l.position.set(...(o.from || [3, 5, 5])); S.scene.add(l); return l; };
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
export const group = (...a) => { const g = new THREE.Group(); if (a.length) g.add(...a); return g; };
export const paint = (w, h, f, o = {}) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); f(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = o.data ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.anisotropy = 8; t.g = g; if (o.wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
export const arcText = (g, txt, x, y, r, mid, flip) => { g.save(); g.translate(x, y); const w = [...txt].map(c => g.measureText(c).width), tot = w.reduce((a, b) => a + b, 0) / r; let a = mid - (flip ? -1 : 1) * tot / 2; g.textAlign = 'center'; [...txt].forEach((c, i) => { const s = w[i] / r * (flip ? -1 : 1); a += s / 2; g.save(); g.rotate(flip ? a - Math.PI : a); g.translate(0, flip ? r : -r); g.fillText(c, 0, 0); g.restore(); a += s / 2; }); g.restore(); };
export const blob = (size, op = .4, c0 = '0,0,0') => { const t = paint(256, 256, g => { const r = g.createRadialGradient(128, 128, 10, 128, 128, 128); r.addColorStop(0, `rgba(${c0},${op})`); r.addColorStop(1, `rgba(${c0},0)`); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; return m; };
export const dust = (n, color, size) => { const g = new THREE.BufferGeometry(), a = new Float32Array(n * 3); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); const t = paint(64, 64, c => { const r = c.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.35, '#fffc'); r.addColorStop(1, '#fff0'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); }); const p = new THREE.Points(g, new THREE.PointsMaterial({ color, size, map: t, transparent: true, depthWrite: false, opacity: 1 })); p.a = a; p.frustumCulled = false; p.push = () => { g.attributes.position.needsUpdate = true; }; return p; };

// One see-through canvas over the whole first screen, with the piece sitting in its own spot (zone). Everything goes in S.R, which turns when you drag it.
// S.size: how much of the scene fits across. S.span: how much of the spot's width it may take. S.tall: how tall it is next to its width.
export const stage = (box, zone) => {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); r.setPixelRatio(Math.min(devicePixelRatio, 1.75)); r.toneMapping = THREE.ACESFilmicToneMapping; box.append(r.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, .1, 80), R = group(), T = group(R); scene.add(T);
  const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  const S = { r, scene, cam, R, T, size: 1.5, tilt: .12, sway: 0, idle: .35, a: 0, v: 0, wide: false, box, zone, cx: 0, cy: 0, px: 1 };
  S.fit = () => {
    const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; r.setSize(w, h, false); const b = box.getBoundingClientRect(), z = zone.getBoundingClientRect(); S.cx = z.left - b.left + z.width / 2; S.cy = z.top - b.top + z.height / 2;
    S.px = Math.min(z.width * (S.span || .84), Math.min(z.height + 8, innerHeight * (innerWidth < 900 ? innerHeight > 500 ? .35 : .5 : .52)) / (S.tall || 1)); const view = S.size * 2 * h / S.px; S.dist = view / 2 / Math.tan(cam.fov * Math.PI / 360);
    cam.position.set(0, 0, S.dist); cam.far = S.dist + 60; cam.aspect = w / h; cam.setViewOffset(w, h, w / 2 - S.cx, h / 2 - S.cy, w, h); cam.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(S.fit); ro.observe(box); ro.observe(zone);
  let on = false, x = 0, x0 = 0, y0 = 0, far = 0;
  zone.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; on = true; x = x0 = e.clientX; y0 = e.clientY; far = 0; S.v = 0; });
  addEventListener('pointermove', e => { if (!on) { return; } const d = e.clientX - x; x = e.clientX; far = Math.max(far, Math.hypot(e.clientX - x0, e.clientY - y0)); S.a += d * .0105; S.v = d * .55; if (far > 24) { document.body.classList.add('spun'); } });
  const ray = new THREE.Raycaster(), up = e => { if (on && far < 7 && e.type == 'pointerup' && S.tap) { const b = r.domElement.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); const hit = ray.intersectObject(R, true)[0]; if (hit) { S.tap(hit); document.body.classList.add('spun'); } } on = false; }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  const mo = { x: 0, y: 0 }; addEventListener('pointermove', e => { if (e.pointerType == 'mouse') { mo.x = e.clientX / innerWidth - .5; mo.y = e.clientY / innerHeight - .5; } });
  S.turn = (dt, t) => { if (!on) { S.a += S.v * dt; S.v *= Math.pow(.05, dt); if (S.sway) { S.a *= Math.pow(.35, dt); } else if (!still) S.a += S.idle * dt; } T.rotation.y += (mo.x * .3 - T.rotation.y) * .08; T.rotation.x += (S.tilt + mo.y * .16 - T.rotation.x) * .08; R.rotation.y = S.a + (S.sway && !still ? Math.sin(t * .75) * S.sway : 0); };
  T.rotation.x = S.tilt; return S;
};
