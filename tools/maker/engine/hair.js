// Real-looking hair: thousands of flat strands that shine along their length. They can be straight, wavy, curly or braided.
import { THREE, seeded, clamp } from './kit.js';
const VERT = `
attribute vec3 aB, aN, aP2, aB2, aN2; attribute vec4 aD; // aD: how far along, which lock, own shade, how free it hangs
uniform float uT, uWave, uCurl, uFreq, uSway, uTwo, uW, uAll; uniform vec2 uPush;
varying vec3 vT, vN, vP; varying float vY; varying vec4 vD;
vec3 at(vec3 p, vec3 b, vec3 n, float s, float free, float lock) {
  float ph = lock * 6.2832, w = uWave * (.15 + .85 * smoothstep(0., .5, s));
  p += b * sin(s * uFreq + ph) * w + n * cos(s * uFreq + ph) * w * uCurl;
  float f = free * free * uSway; p.x += (sin(uT * 1.25 + lock * 3. + s * 3.) * .09 + uPush.x) * f; p.z += (cos(uT * 1.05 + lock * 5. + s * 2.) * .08 + uPush.y) * f; return p; }
void main() {
  float s = aD.x, m = smoothstep(0., 1., clamp((uTwo * 1.3 - s) / .3, 0., 1.)); vec3 b = normalize(mix(aB, aB2, m)), n = normalize(mix(aN, aN2, m)), q = mix(position, aP2, m);
  vec3 p = at(q, b, n, s, aD.w * (1. - m * .7), aD.y), t = normalize(cross(b, n)); float e = .012; vec3 p1 = at(q + t * e, b, n, s + e * .33, aD.w * (1. - m * .7), aD.y); t = normalize(p1 - p);
  float tip = 1. - smoothstep(.9, 1., s) * .8; p += b * uv.x * uW * tip * uAll; vY = p.y; vec4 mv = modelViewMatrix * vec4(p, 1.); vP = mv.xyz; vT = normalize(normalMatrix * t); vN = normalize(normalMatrix * n); vD = aD; gl_Position = projectionMatrix * mv; }`;
const FRAG = `
uniform vec3 uA, uB, uC; uniform float uShine, uFloor; varying float vY; varying vec3 vT, vN, vP; varying vec4 vD;
float lobe(vec3 t, vec3 h, float p) { float d = dot(t, h); return pow(max(0., sqrt(max(0., 1. - d * d))), p) * smoothstep(-1., 0., d); }
void main() {
  if (vY < uFloor + vD.z * .03) discard; vec3 v = normalize(-vP), n = normalize(vN); if (dot(n, v) < 0.) n = -n; vec3 l1 = normalize(vec3(.5, .8, .75)), l2 = normalize(vec3(-.8, .25, .5)); float r = vD.z;
  vec3 t = normalize(vT + n * (r - .5) * .34); float df = clamp(dot(n, l1) * .5 + .55, 0., 1.), rim = pow(1. - max(0., dot(n, v)), 2.);
  vec3 c = mix(uA, uB, clamp(r * 1.15 - .1 + (vD.x - .4) * .35, 0., 1.)); c *= (.34 + .78 * df) * (.78 + .4 * r) * (1. - rim * .3);
  c += uC * (lobe(t, normalize(l1 + v), 90.) * .75 + lobe(t, normalize(l1 + v), 14.) * .16 + lobe(t, normalize(l2 + v), 60.) * .3) * uShine * (.45 + r * .8);
  gl_FragColor = vec4(c, 1.);
  #include <colorspace_fragment>
}`;
export const TONES = { black: ['#0d0b10', '#2c2630', '#b9c6e6'], brown: ['#3a1d10', '#7a4526', '#ffd9a8'], copper: ['#7c2408', '#d9591c', '#ffe0b0'], blonde: ['#a8742e', '#f0c878', '#fff6dc'], pink: ['#c2226e', '#ff8cc0', '#ffffff'], blue: ['#123a9c', '#4d9bff', '#ffffff'], violet: ['#4b1a94', '#a875ff', '#ffffff'], silver: ['#8d929c', '#e6e9ee', '#ffffff'], green: ['#045c40', '#16b884', '#e6fff2'], fire: ['#a3121c', '#ff5a2a', '#ffe2b0'], teal: ['#075a78', '#25b9d6', '#ffffff'], gold: ['#b46a10', '#ffc83d', '#fffbe0'], plum: ['#3f0b33', '#9c2a72', '#ffd6ee'] };
// strands: [{ a: function(s) -> {p, b, n}, two?: same, free: function(s), lock, shade }]
export const hair = (list, { seg = 40, w = .02, tone = TONES.brown, wave = 0, curl = .7, freq = 20, sway = 1, shine = 1 } = {}) => {
  const n = list.length, vc = n * (seg + 1) * 2, F = k => new Float32Array(vc * k), pos = F(3), aB = F(3), aN = F(3), p2 = F(3), b2 = F(3), n2 = F(3), D = F(4), uv = F(2), ix = new Uint32Array(n * seg * 6); let q = 0, z = 0;
  list.forEach((o, i) => { for (let j = 0; j <= seg; j++) { const s = j / seg, A = o.a(s), B = o.two ? o.two(s) : A, f = o.free ? o.free(s) : s; for (const e of [-1, 1]) { A.p.toArray(pos, q * 3); A.b.toArray(aB, q * 3); A.n.toArray(aN, q * 3); B.p.toArray(p2, q * 3); B.b.toArray(b2, q * 3); B.n.toArray(n2, q * 3); D.set([s, o.lock, o.shade, f], q * 4); uv.set([e, s], q * 2); q++; } if (j < seg) { const v = q - 2; ix.set([v, v + 1, v + 2, v + 1, v + 3, v + 2], z); z += 6; } } });
  const g = new THREE.BufferGeometry(), at = (k, a, s) => g.setAttribute(k, new THREE.BufferAttribute(a, s)); at('position', pos, 3); at('aB', aB, 3); at('aN', aN, 3); at('aP2', p2, 3); at('aB2', b2, 3); at('aN2', n2, 3); at('aD', D, 4); at('uv', uv, 2); g.setIndex(new THREE.BufferAttribute(ix, 1));
  const c = tone.map(x => new THREE.Color(x)), u = { uT: 0, uWave: wave, uCurl: curl, uFreq: freq, uSway: sway, uTwo: 0, uW: w, uAll: 1, uShine: shine, uFloor: -99, uA: c[0], uB: c[1], uC: c[2] }, U = Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])); U.uPush = { value: new THREE.Vector2() };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: U, side: THREE.DoubleSide })); m.frustumCulled = false; m.u = U; let to = c.map(x => x.clone()); m.tone = t => { to = t.map(x => new THREE.Color(x)); }; m.step = (dt, t) => { U.uT.value = t; const f = Math.min(1, dt * 4); U.uA.value.lerp(to[0], f); U.uB.value.lerp(to[1], f); U.uC.value.lerp(to[2], f); }; return m;
};
// a rounded lock of hair that follows a curve. `side` keeps the flat of the lock facing the front.
export const lock = (pts, { n = 90, w = .2, d = .08, taper = .55, fan = 1.25, r = seeded(5), locks = 7, free = s => s, closed = 0, ten = .5 } = {}) => {
  const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', ten), N = 64, P = c.getSpacedPoints(N), T = P.map((_, i) => P[Math.min(N, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize()), Z = new THREE.Vector3(0, 0, 1);
  return Array.from({ length: n }, (_, i) => { const u = (i + .5) / n * 2 - 1, v = r(), a = u * 1.45, k = Math.floor((u + 1) / 2 * locks) / locks + r() * .06, late = r() * .1, sh = r(), jit = (r() - .5) * .3; return { lock: k, shade: sh, free, a: s => { const f = clamp(s * (1 - late)) * N, j = Math.min(N - 1, f | 0), p = P[j].clone().lerp(P[j + 1], f - j), t = T[j].clone().lerp(T[j + 1], f - j).normalize(), side = new THREE.Vector3().crossVectors(Z, t).normalize(), ww = w * (taper + (1 - taper) * Math.sin(Math.min(1, s * 5) * Math.PI / 2)) * (1 + (fan - 1) * Math.max(0, s - .75) * 4 * .6), x = Math.sin(a), y = Math.cos(a) * (.55 + .45 * v); p.addScaledVector(side, ww * x + jit * .02).addScaledVector(Z, d * y * (v > .25 ? 1 : -1)); const nn = Z.clone().multiplyScalar(Math.cos(a) * (v > .25 ? 1 : -1)).addScaledVector(side, x * .8).normalize(), b = new THREE.Vector3().crossVectors(nn, t).normalize(); return { p, b, n: nn }; } }; });
};
