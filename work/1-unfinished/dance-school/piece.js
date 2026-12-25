// A music box with the school's name on it. Ballet shoes, tap shoes and sneakers dance on it with nobody in them: up on their toes, tapping, jumping. A tap winds the key and they all dance.
import { THREE, group, mesh, M, shiny, chrome, paint, ss, hump, clamp, mix, lit, blob, still } from './engine/kit.js';
import { moves } from './engine/props/moves.js';
const PI = Math.PI, sg = Math.sign, V = (...a) => new THREE.Vector3(...a);

// a sheet of rows x around points, with a color for each point
const sheet = (rows, n, f, col, mat) => {
  const p = [], c = [], ix = [], C = new THREE.Color(), C2 = new THREE.Color();
  for (let r = 0; r <= rows; r++) for (let i = 0; i <= n; i++) {
    const a = i / n * PI * 2, q = f(a, r / rows, r); p.push(q.x, q.y, q.z); { const k = col(a, r / rows, q); Array.isArray(k) ? C.set(k[0]).lerp(C2.set(k[1]), k[2]) : C.set(k); } c.push(C.r, C.g, C.b);
    if (r < rows && i < n) { const k = r * (n + 1) + i; ix.push(k, k + 1, k + n + 1, k + 1, k + n + 2, k + n + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals();
  return new THREE.Mesh(g, mat);
};
const cord = (pts, r, m, flat = 1) => { const c = new THREE.CatmullRomCurve3(pts); const o = new THREE.Mesh(new THREE.TubeGeometry(c, 60, r, 8, false), m); if (flat != 1) o.scale.y = flat; return o; };

// one shoe, toe to +z, standing on y = 0. side: 1 left, -1 right
const shoe = (o, side) => {
  const { L = 1.15, W = .235, e = .9, heel = 0, sole = .05, soleW = 1.03, rim = [-.17, .3, .155], hf = .2, hb = .34, dip = .03, skin, inside = '#fbd9cf', soleC = '#fff', mat } = o;
  const base = z => heel * (1 - ss(z, -.3 * L, .16 * L)) + sole;
  const out = (a, s = 1) => { const c = Math.cos(a), n = Math.sin(a), z = L / 2 * sg(c) * Math.pow(Math.abs(c), e), w = W * (.8 + .2 * ss(c, -.9, .45)) * (1 - .06 * ss(c, .7, 1)); return V(sg(n) * Math.pow(Math.abs(n), e) * w * s - side * .035 * ss(z, -.1, .5) + side * .02, 0, z * (1 + (s - 1) * .5)); };
  const top = a => { const c = Math.cos(a), n = Math.sin(a); return V(n * rim[2], mix(hf, hb, ss(-c, -.6, 1)) - dip * n * n, rim[0] + c * rim[1]); };
  const skinAt = (a, v) => { const P = out(a), R = top(a), f = 1 - Math.cos(v * PI / 2), y = Math.pow(Math.sin(v * PI / 2), .85), bul = Math.sin(v * PI) * .012; const x = mix(P.x, R.x, f), z = mix(P.z, R.z, f); return V(x + Math.sin(a) * bul, base(z) + R.y * y, z + Math.cos(a) * bul); };
  const g = group(), G = group(); g.add(G);
  G.add(sheet(60, 220, skinAt, (a, v, q) => skin(a, v, q), mat));
  // the inside
  G.add(sheet(8, 60, (a, v) => { const R = top(a), z = R.z, s = v < .7 ? 1 - v * .1 : .93 * (1 - (v - .7) / .3), y = v < .7 ? mix(R.y, .03, v / .7) : .03; return V(R.x * s, base(z) + y, rim[0] + (R.z - rim[0]) * s); }, () => inside, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: THREE.DoubleSide })));
  // the edge around the opening
  const E = []; for (let i = 0; i < 40; i++) { const a = i / 40 * PI * 2, q = skinAt(a, 1); E.push(q); }
  G.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(E, true), 90, o.edge || .014, 8, true), o.edgeM || mat.clone()));
  if (!o.edgeM) { const m = G.children[2].material; m.vertexColors = false; m.color.set(o.edgeC || '#fff'); }
  // the sole
  const S = [[.9, 1], [soleW, .96], [soleW, .5], [soleW * .985, .08], [.93, 0], [0, 0]];
  G.add(sheet(5, 90, (a, v, r) => { const [s, h] = S[r], q = out(a, s), b = base(q.z); return V(q.x, b - sole + sole * h, q.z * (s ? 1 : 0)); }, () => soleC, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55, side: THREE.DoubleSide })));
  g.at = skinAt; g.top = top; g.base = base; g.in = G; g.L = L;
  // tip: plus = the heel comes up over the toe, minus = the toe comes up over the heel
  g.tip = (t, up = 0) => { const c = (t > 0 ? .49 : -.42) * L; G.rotation.x = t; G.position.set(0, Math.sin(t) * c + up, c - Math.cos(t) * c); };
  return g;
};
const pair = (make, gap) => { const a = make(1), b = make(-1), g = group(a, b); a.position.x = -gap; b.position.x = gap; a.rotation.y = -.16; b.rotation.y = .16; g.a = a; g.b = b; return g; };

const CORAL = '#f2796b', PEACH = '#fbd9cf', PLUM = '#5a2a62', SUN = '#ffc43a', GOLD = '#f3b63c';
const satin = c => new THREE.MeshPhysicalMaterial({ color: '#fff', vertexColors: true, roughness: .34, sheen: .4, clearcoat: .5, clearcoatRoughness: .3, side: THREE.DoubleSide });

const bow = (m, s = 1) => { const g = group(), loop = d => cord([V(0, 0, 0), V(d * .1, .07, .01), V(d * .2, .06, .02), V(d * .19, -.03, .02), V(d * .08, -.02, .01), V(0, 0, 0)], .019, m); const tail = d => cord([V(0, 0, 0), V(d * .05, -.07, .02), V(d * .1, -.17, .02)], .017, m); g.add(loop(1), loop(-1), tail(1), tail(-1), mesh(new THREE.SphereGeometry(.034, 14, 10), m)); g.scale.setScalar(s); return g; };

const ballet = side => {
  const g = shoe({ L: 1.16, W: .215, e: .96, sole: .03, soleW: .97, rim: [-.16, .33, .15], hf: .2, hb: .33, dip: .05, soleC: '#e8b7a4', inside: PEACH, edgeC: '#ffb3a6', mat: satin(), skin: (a, v, q) => [CORAL, PEACH, ss(q.z, .35, .385)] }, side);
  const m = M('#ffa99b', { roughness: .4, side: THREE.DoubleSide }), leg = group();
  // the ribbon goes around an ankle nobody can see
  const r = .15, P = d => { const L = []; for (let i = 0; i <= 26; i++) { const u = i / 26, a = d * (PI * .5 - u * PI * 2.5); L.push(V(Math.sin(a) * r * (1 - u * .12) * (1 + .05 * d * Math.sin(u * 9)), u * .46, Math.cos(a) * r)); } return L; };
  for (const d of [1, -1]) { const c = new THREE.CatmullRomCurve3(P(d)), N = 110, p = [], ix = []; for (let i = 0; i <= N; i++) { const q = c.getPointAt(i / N); for (const h of [-.032, .032]) p.push(q.x, q.y + h, q.z); if (i < N) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); b.setIndex(ix); b.computeVertexNormals(); leg.add(new THREE.Mesh(b, m)); }
  const B = bow(m, 1.05); B.position.set(0, .47, r + .02); leg.add(B); leg.position.set(0, .24, -.17); g.in.add(leg); g.leg = leg;
  const t = g.tip; g.tip = (x, up) => { t(x, up); leg.rotation.x = -x * .93; };
  return g;
};
const tapper = side => {
  const g = shoe({ L: 1.14, W: .235, e: .88, heel: .15, sole: .045, soleW: 1.05, rim: [-.17, .31, .165], hf: .2, hb: .31, dip: .03, soleC: '#2a1230', inside: PEACH, edgeC: '#8c4f97', mat: new THREE.MeshPhysicalMaterial({ color: '#fff', vertexColors: true, roughness: .2, clearcoat: 1, clearcoatRoughness: .05, side: THREE.DoubleSide }), skin: () => '#7a3a86' }, side);
  const H = mesh(new THREE.CylinderGeometry(.165, .15, .15, 28), M('#2a1230'), 0, .085, -.4); H.scale.z = 1.05;
  const s = chrome('#eef1f6', .2), T = mesh(new THREE.CylinderGeometry(.158, .158, .03, 28), s, 0, .012, -.4);
  // the toe tap: a silver plate that sticks out in front
  const toe = new THREE.Shape(); toe.absarc(0, 0, .215, 0, PI); toe.lineTo(-.215, -.05); toe.lineTo(.215, -.05); const pl = new THREE.Mesh(new THREE.ExtrudeGeometry(toe, { depth: .035, bevelSize: .008, bevelThickness: .008, bevelSegments: 2, curveSegments: 24 }), s); pl.rotation.x = PI / 2; pl.position.set(-side * .015, .036, .385);
  const strap = m => { const a = g.at(1.36, 1), b = g.at(-1.36, 1); return cord([V(a.x, a.y - .05, a.z), V(a.x * .8, a.y + .085, a.z), V(0, a.y + .13, a.z + .01), V(b.x * .8, b.y + .085, b.z), V(b.x, b.y - .05, b.z)], .034, m); };
  const S = strap(shiny('#7a3a86')), bk = mesh(new THREE.TorusGeometry(.046, .014, 10, 4), shiny(GOLD), -side * .125, .5, -.1); bk.rotation.set(0, -side * .9, PI / 4); const q = g.at(1.36, 1); bk.position.set(-side * Math.abs(q.x) * .98, q.y + .045, q.z + .02);
  const B = bow(M(CORAL), .8); const f = g.at(0, .93); B.position.set(f.x, f.y + .03, f.z + .03); B.rotation.x = -.7;
  g.in.add(H, T, pl, S, bk, B); return g;
};
const sneaker = side => {
  const W = '#ffffff', g = shoe({ L: 1.2, W: .25, e: .82, sole: .13, soleW: 1.07, rim: [-.2, .27, .16], hf: .37, hb: .42, dip: .06, soleC: W, inside: CORAL, edge: .026, edgeC: PLUM, mat: new THREE.MeshStandardMaterial({ color: '#fff', vertexColors: true, roughness: .45, side: THREE.DoubleSide }),
    skin: (a, v, q) => { const n = Math.abs(Math.sin(a)); if (q.z > .2) return [SUN, W, ss(q.z, .335, .355)]; if (q.z < -.36) return [PLUM, SUN, ss(q.z, -.41, -.395)]; const u = q.z + (q.y - .13) * .55, b = (x, y) => ss(u, x, x + .014) * (1 - ss(u, y - .014, y)); return [SUN, PLUM, n > .5 ? Math.max(b(-.21, -.1), b(-.03, .08)) : 0]; } }, side);
  const w = M(W, { roughness: .6 }), top = g.at(0, 1);
  const tg = new THREE.Mesh(new THREE.CapsuleGeometry(.09, .16, 6, 16), M(SUN)); tg.scale.z = .32; tg.position.set(0, top.y + .05, top.z - .035); tg.rotation.x = -.42; g.in.add(tg);
  for (let i = 0; i < 4; i++) { const v = .93 - i * .13, a = .3 + i * .03, p = g.at(a, v), q = g.at(-a, v), m = g.at(0, v); g.in.add(cord([p, V(m.x, m.y + .035, m.z + .015), q], .021, w)); }
  const B = bow(w, .95), f = g.at(0, .97); B.position.set(f.x, f.y + .055, f.z + .05); B.rotation.x = -.6; g.in.add(B);
  // a colored line around the sole
  const E = []; for (let i = 0; i < 60; i++) { const q = g.at(i / 60 * PI * 2, 0); E.push(V(q.x * 1.075, .075, q.z * 1.04)); } g.in.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(E, true), 120, .013, 6, true), M(CORAL)));
  return g;
};

export default (S, D) => {
  S.size = D.opt?.only ? 1.05 : 2.06; S.tilt = .22; S.sway = D.opt?.only ? 0 : .08; S.span = .97; S.tall = .5; S.best = 3; S.show = 5200; lit(S);
  const R = 1.86, H = .46, face = D.face || 'serif';
  // the box: plum, gold edges, their name around it
  const side = paint(4096, 300, (g, w, h) => { g.fillStyle = PLUM; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 0; i < 3; i++) { const x = w * (i / 3 + 1 / 6); g.fillStyle = PEACH; g.font = `900 190px ${face}`; g.fillText('Miss Odette’s', x, h * .53); g.fillStyle = CORAL; g.beginPath(); g.arc(x + w / 6, h / 2, 26, 0, 7); g.fill(); } });
  const drum = mesh(new THREE.CylinderGeometry(R, R, H, 120, 1, true), new THREE.MeshStandardMaterial({ map: side.isTexture ? side : side.map || side, roughness: .45 }), 0, -H / 2, 0); drum.rotation.y = PI / 3 * 1 + PI / 3 * 0;
  const ring = (y, r, t, c) => { const o = mesh(new THREE.TorusGeometry(r, t, 14, 120), shiny(c), 0, y, 0); o.rotation.x = PI / 2; return o; };
  // the floor turns: the old mill's boards
  const wood = paint(1024, 1024, (g, w) => { const C = ['#e2a869', '#d99a58', '#e8b47a', '#d4924f', '#e0a262']; for (let i = 0; i < 14; i++) { const x = i * w / 14; g.fillStyle = C[i * 3 % 5]; g.fillRect(x, 0, w / 14 + 1, w); g.strokeStyle = 'rgba(120,66,24,.22)'; g.lineWidth = 2; for (let j = 0; j < 4; j++) { g.beginPath(); const y = x + 12 + j * 16; g.moveTo(y, 0); g.bezierCurveTo(y + 7, w * .3, y - 7, w * .6, y + 3, w); g.stroke(); } g.fillStyle = 'rgba(94,48,14,.75)'; g.fillRect(x - 2, 0, 4, w); g.fillRect(x, (i * 389) % w, w / 14, 4); } });
  const plate = group(mesh(new THREE.CircleGeometry(R - .06, 100), new THREE.MeshStandardMaterial({ map: wood.isTexture ? wood : wood.map || wood, roughness: .5 }))); plate.children[0].rotation.x = -PI / 2; plate.position.y = .015;
  // the key
  const key = group(), km = shiny(GOLD), stem = mesh(new THREE.CylinderGeometry(.045, .045, .3, 16), km, .15, 0, 0); stem.rotation.z = PI / 2; key.add(stem); for (const d of [1, -1]) { const w = mesh(new THREE.TorusGeometry(.13, .042, 12, 32), km, .36, d * .15, 0); key.add(w); } key.position.set(R * .95, -.2, .35); key.rotation.y = -.2;
  const kk = group(...key.children); key.add(kk);
  const box = group(drum, ring(0, R, .05, GOLD), ring(-H, R + .02, .06, GOLD), plate, key), P = [pair(ballet, .25), pair(tapper, .28), pair(sneaker, .3)];
  box.position.set(D.opt?.only != null ? 0 : -.13, -.22, 0); const sh = blob(5.6, .34, '70,20,60'); sh.position.set(-.13, -.27 - H, 0); S.R.add(box, sh);
  const spots = P.map((p, i) => { const s = group(p), b = blob(1.7, .42, '70,30,10'); b.position.y = .012; s.add(b); s.p = p; plate.add(s); return s; });
  const note = c => { const m = M(c), g = group(mesh(new THREE.SphereGeometry(.075, 16, 12), m), mesh(new THREE.CylinderGeometry(.016, .016, .3, 8), m, .066, .15, 0)); g.children[0].scale.set(1.15, .8, .8); const f = cord([V(.066, .3, 0), V(.13, .25, 0), V(.16, .15, 0)], .02, m); g.add(f); return g; };
  const N = [CORAL, PLUM, CORAL, PLUM].map(note); N.forEach(n => S.R.add(n));
  const conf = moves.confetti({ n: 110, colors: [CORAL, PLUM, SUN, '#ffffff', '#ffa99b', '#3fb8c9'], wide: 1.9, high: .95, size: .085 }); conf.position.y = .3; S.R.add(conf);
  // each dance: how high up it is (0 to 1), and the time
  const dance = [
    (p, u, t) => { const f = still ? 0 : Math.sin(t * 7) * .03 * u; p.a.tip(1.42 * u, u * .02 + Math.max(0, f)); p.b.tip(1.42 * u, u * .02 + Math.max(0, -f)); p.a.position.x = mix(-.25, -.17, u); p.b.position.x = mix(.25, .17, u); p.a.rotation.y = mix(-.16, -.35, u); p.b.rotation.y = mix(.16, .35, u); },
    (p, u, t) => { const b = still ? .7 : Math.max(0, Math.sin(t * 11)), c = still ? 0 : Math.max(0, -Math.sin(t * 11)); p.a.tip(-.55 * u * b, 0); p.b.tip(u * c * .5, u * c * .02); },
    (p, u, t) => { const s = still ? .5 : (t * 1.5) % 1, h = 4 * s * (1 - s); p.a.tip(-.34 * u * h, u * h * .34); p.b.tip(.5 * u * h, u * h * .22); p.a.rotation.y = -.16 - .2 * u * h; p.b.rotation.y = .16 + .3 * u * h; p.a.position.x = -.3 - .05 * u; p.b.position.x = .3 + .05 * u; }];
  let tap = 0, wind = 0; S.tap = () => { if (tap <= 0) { tap = 1; conf.fire(0, .3, 0); } };
  const A = PI * 2 / 3, only = D.opt?.only;
  return (dt, t, k) => {
    tap = Math.max(0, tap - dt / 4.6); const go = tap > 0 ? ss(1 - tap, 0, .08) * (1 - ss(1 - tap, .86, 1)) : 0; wind += dt * (.6 + go * 9); kk.rotation.x = still ? .5 : wind;
    const turn = ss(k, 1.3, 1.85) + ss(k, 2.2, 2.75) + (tap > 0 ? 3 * ss(1 - tap, .04, .9) : 0), at = turn % 3;
    plate.children[0].rotation.z = -turn * A;
    const all = Math.max(go, ss(k, 2.75, 3)), on = [hump(k, .25, .85, 1.25, 1.6), hump(k, 1.55, 1.95, 2.2, 2.5), ss(k, 2.5, 2.9)];
    spots.forEach((s, i) => {
      let d = i - at; const a = d * A, fr = (1 + Math.cos(a)) / 2; s.position.set(Math.sin(a) * 1.08, 0, Math.cos(a) * .88 - .05); s.scale.setScalar(mix(1, 1.14, ss(fr, .3, 1)));
      const u = Math.max(on[i], all), id = still ? 0 : Math.sin(t * 2 + i * 2) * .04; s.p.rotation.y = -.42 * Math.cos(a) + Math.sin(a) * -.35 + id + (i == 0 ? -PI * 2 * ss(k, .3, .97) : 0);
      dance[i](s.p, u, t + i * .3);
      if (only != null) { s.visible = i == only; if (s.visible) { s.position.set(0, 0, 0); s.scale.setScalar(1.3); s.p.rotation.y = -.75; } }
    });
    N.forEach((n, i) => { const u = Math.max(on[1], go), q = still ? .4 + i * .12 : (t * .55 + i / 4) % 1; n.visible = u > .05 && only == null; n.position.set((i % 2 ? 1 : -1) * (.75 + q * .5 + (i > 1 ? .25 : 0)), .3 + q * .6, .5); n.rotation.z = Math.sin(t * 3 + i) * .3; n.scale.setScalar(u * Math.sin(q * PI) * 1.25 + .001); });
    if (tap > 0) conf.tick(dt); else { conf.position.set(0, .3, 0); conf.at(clamp((k - 2.5) / .85)); }
    if (only != null) { drum.visible = plate.children[0].visible = key.visible = sh.visible = false; box.children[1].visible = box.children[2].visible = false; conf.visible = false; }
    box.rotation.z = go ? Math.sin(t * 16) * .012 * go : 0;
  };
};
