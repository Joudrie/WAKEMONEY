// A rubber glove blown up like a balloon, with a face. 0: things from the dentist's tray float around it. 1: they whirl, it gets dizzy. 2: hand up, everything stops in the air. 3: they come down in a row and it waves. Tap: hand up, everything stops.
import { THREE, group, mesh, M, shiny, chrome, paint, ss, mix, lit, blob, vase, fuse, still } from './engine/kit.js';
export default (S, D) => {
  S.size = 2.05; S.tilt = .1; S.sway = .25; S.tall = .62; S.best = 2; S.here = 1; S.show = 3200; lit(S, { env: .55, sun: 1.45 });
  const mint = shiny('#7fe6c6', { roughness: .25 }), mint2 = shiny('#5fcfae', { roughness: .3 }), ink = M('#2a1226', { roughness: .3 }), white = shiny('#ffffff');
  const sph = (r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = mesh(new THREE.SphereGeometry(r, 48, 36), m, x, y, z); o.scale.set(sx, sy, sz); return o; };
  // the glove
  const G = group(), body = group(), F = [];
  body.add(sph(.74, mint, 0, 0, 0, 1, .98, .68), sph(.6, mint, 0, -.36, 0, .92, .8, .7));
  body.add(mesh(vase([[.3, 0], [.36, -.1], [.33, -.2], [.42, -.34], [.52, -.44], [.55, -.47], [.52, -.5], [.4, -.46]]), mint, 0, -.72, 0));
  const ring = mesh(new THREE.TorusGeometry(.33, .07, 20, 60), mint2, 0, -.87, 0); ring.rotation.x = Math.PI / 2; body.add(ring);
  [[-.5, .44, .46, .185], [-.18, .6, .62, .195], [.18, .6, .58, .195], [.5, .44, .42, .18]].forEach(([x, y, l, r], i) => {
    const f = group(mesh(new THREE.CapsuleGeometry(r, l, 14, 32), mint, 0, l / 2 + .02, 0), sph(r * 1.13, mint, 0, l + .03, 0)); f.position.set(x, y, 0); f.lean = -x * .62; F.push(f); body.add(f);
  });
  const th = group(mesh(new THREE.CapsuleGeometry(.19, .4, 14, 32), mint, 0, .2, 0), sph(.215, mint, 0, .42, 0)); th.position.set(.6, -.1, .02); body.add(th);
  // the face
  const eye = x => { const e = group(sph(.17, white, 0, 0, 0, 1, 1.18, .55)), p = group(sph(.088, ink, 0, 0, 0, 1, 1.15, .5), sph(.03, white, .03, .045, .04)); p.position.z = .075; e.add(p); e.p = p; e.position.set(x, .13, .46); return e; };
  const E = [eye(-.21), eye(.21)], smile = mesh(new THREE.TorusGeometry(.17, .036, 14, 40, Math.PI), ink, 0, -.13, .5), oh = sph(.085, ink, 0, -.2, .49, 1, 1.15, .4); smile.rotation.z = Math.PI;
  const ch = M('#ff9db0'); body.add(...E, smile, oh, sph(.09, ch, -.41, -.08, .4, 1, .7, .35), sph(.09, ch, .41, -.08, .4, 1, .7, .35)); G.add(body); S.R.add(G);
  // the things from the tray
  const brush = (c, c2, k = 1) => { const g = group(), h = mesh(new THREE.CapsuleGeometry(.075, 1.05, 10, 24), shiny(c), 0, -.18, 0), hd = mesh(new THREE.CapsuleGeometry(.1, .26, 10, 24), shiny(c), 0, .55, 0); h.scale.z = .8; hd.scale.z = .55; g.add(h, hd);
    for (let r = 0; r < 5; r++) for (let q = 0; q < 2; q++) g.add(mesh(new THREE.CylinderGeometry(.042, .038, .17, 12).rotateX(Math.PI / 2), M(r % 2 ? c2 : '#ffffff'), q * .09 - .045, .41 + r * .073, .12));
    const o = fuse(g); o.scale.setScalar(k); return group(o); };
  const lab = (w, h, bg, fg, lines) => paint(w, h, g => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; for (const [s, y, z, x = .5] of lines) { g.font = `700 ${z}px ${D.face || 'sans-serif'}, sans-serif`; g.fillText(s, w * x, h * y); } });
  const tube = (() => { const g = group(), n = 40, geo = new THREE.CylinderGeometry(.27, .27, .95, 48, n), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const u = (p.getY(i) + .475) / .95; p.setZ(i, p.getZ(i) * mix(.06, .8, Math.pow(1 - u, .6))); p.setX(i, p.getX(i) * mix(1.22, 1, 1 - u)); } geo.computeVertexNormals();
    const t = lab(1024, 512, '#ff5d7a', '#ffffff', [['Kowalczyk', .4, 60, .5], ['& Rao', .58, 60, .5]]), m = shiny('#ffffff', { map: t }); geo.rotateY(Math.PI); g.add(mesh(geo, m, 0, .1, 0)); const cap = mesh(new THREE.CylinderGeometry(.17, .2, .24, 36), shiny('#ffd84d'), 0, -.5, 0); g.add(cap, mesh(new THREE.BoxGeometry(.67, .1, .07), shiny('#e2466a'), 0, .6, 0)); return group(g); })();
  const cup = (() => { const t = lab(1024, 256, '#ffd84d', '#47203f', [['RINSE', .54, 100, .5], ['RINSE', .54, 100, 0], ['RINSE', .54, 100, 1]]), g = group(mesh(new THREE.CylinderGeometry(.36, .27, .62, 56, 1, true).rotateY(Math.PI), shiny('#ffffff', { map: t, side: 2 })), mesh(new THREE.CircleGeometry(.33, 48).rotateX(-Math.PI / 2), shiny('#8fd8ff'), 0, .2, 0)); const r = mesh(new THREE.TorusGeometry(.36, .032, 14, 56), shiny('#ffe88f'), 0, .31, 0); r.rotation.x = Math.PI / 2; g.add(r, mesh(new THREE.CylinderGeometry(.27, .27, .03, 48), shiny('#e8bc2f'), 0, -.31, 0)); return group(g); })();
  const mir = (() => { const h = mesh(new THREE.CapsuleGeometry(.05, 1, 10, 24), shiny('#ff9a3d'), 0, -.25, 0), r = mesh(new THREE.TorusGeometry(.25, .05, 16, 56), shiny('#ff9a3d'), 0, .53, 0), m = mesh(new THREE.CircleGeometry(.25, 48), shiny('#d9f1ff', { roughness: .08 }), 0, .53, .012), b = m.clone(); b.rotation.y = Math.PI; b.position.z = -.012; return group(fuse(group(h, r)), m, b); })();
  const floss = (() => { const t = lab(512, 512, '#6c7bff', '#ffffff', [['FLOSS', .56, 128]]), sh = new THREE.Shape(), w = .3, q = .11; sh.moveTo(-w + q, -w); sh.lineTo(w - q, -w); sh.quadraticCurveTo(w, -w, w, -w + q); sh.lineTo(w, w - q); sh.quadraticCurveTo(w, w, w - q, w); sh.lineTo(-w + q, w); sh.quadraticCurveTo(-w, w, -w, w - q); sh.lineTo(-w, -w + q); sh.quadraticCurveTo(-w, -w, -w + q, -w);
    const b = mesh(new THREE.ExtrudeGeometry(sh, { depth: .2, bevelSize: .04, bevelThickness: .04, bevelSegments: 5, curveSegments: 12 }), shiny('#6c7bff'), 0, 0, -.1), f = mesh(new THREE.PlaneGeometry(.52, .52), M('#ffffff', { map: t }), 0, -.02, .142), c = new THREE.CatmullRomCurve3([[0, .3, 0], [.05, .5, .05], [.25, .55, .1], [.3, .4, .15], [.45, .42, .1]].map(a => new THREE.Vector3(...a))); return group(b, f, mesh(new THREE.TubeGeometry(c, 40, .018, 8), M('#ffffff'))); })();
  const T = [brush('#ff5d7a', '#ffc3cf'), cup, mir, tube, floss, brush('#ffb03a', '#ffe0a8', .8)];
  T.forEach(o => S.R.add(o)); const sh = blob(3.2, .32); sh.position.y = -1.32; S.R.add(sh);
  let ang = 0, tap = 0, calm = 0; const slot = Math.PI / 3, N = T.length; S.tap = () => { tap = 1; };
  return (dt, t, k) => {
    dt = Math.min(dt, .05); tap = Math.max(0, tap - dt / 2.9); const tp = tap > 0 ? ss(1 - tap, 0, .08) * (1 - ss(1 - tap, .82, 1)) : 0;
    const whirl = ss(k, .35, .95) * (1 - ss(k, 1.45, 1.6)), stop = Math.max(ss(k, 1.45, 1.65) * (1 - ss(k, 2.35, 2.6)), tp), down = ss(k, 2.35, 2.95) * (1 - tp);
    if (stop > .3 || down > .02 || still) { const to = Math.round(ang / slot) * slot; ang += (to - ang) * (still ? 1 : 1 - Math.pow(.0004, dt)); } else ang += dt * (.45 + 4.6 * whirl);
    const wide = S.box.clientWidth / S.box.clientHeight > 1.5, rx = wide ? 2.35 : 1.75, br = still ? 0 : Math.sin(t * 2.1) * .018, jig = still ? 0 : stop * Math.exp(-6 * Math.max(0, k - 1.6)) * Math.sin(t * 40) * .02;
    T.forEach((o, i) => {
      const a = ang + (i + .5) * slot, x = Math.sin(a) * rx * (1 + .5 * Math.max(0, Math.abs(Math.cos(a)) - .2)), z = Math.cos(a) * 1.25, y = -.2 - Math.cos(a) * (wide ? .52 : .95) + (1 - stop) * (still ? 0 : Math.sin(t * 1.7 + i * 1.9) * .07);
      const j = ((Math.round(ang / slot) + i) % N + N) % N, side = j < 3 ? 1 : -1, n = j < 3 ? j : 5 - j, rowx = side * (wide ? [1.1, 1.85, 2.45][n] : [1, 1.56, 2.02][n]), rowz = wide ? .3 : [.75, .55, -.1][n], lo = o === cup ? -.95 : o === floss ? -.98 : o === tube ? -.66 : o === T[5] ? -.72 : -.58;
      o.position.set(mix(x, rowx, down) + jig, mix(y, lo, down) + Math.sin(down * Math.PI) * .35, mix(z, rowz, down));
      const spin = (1 - stop) * (1 - down); o.rotation.set(0, whirl * Math.sin(a) * .5, mix((i % 2 ? .38 : -.38) + whirl * Math.sin(t * 7 + i) * .5 * spin + (still ? 0 : Math.sin(t * 1.3 + i) * .1 * spin), side * -.05, down));
    });
    // the glove: worried and small, then hand up, then waving
    const wave = down * (still ? 0 : Math.sin(t * 5.5)) * .2, st = 1 + stop * .13 - whirl * .1; body.scale.set((1 + whirl * .06 + stop * .05) - br, st + br, 1 + stop * .05); G.position.y = -.12 + stop * .1 + (still ? 0 : Math.sin(t * 1.6) * .03);
    G.rotation.z = (1 - stop) * (1 - down) * .1 + wave + whirl * (still ? 0 : Math.sin(t * 9) * .07); G.rotation.y = still ? 0 : Math.sin(ang) * .14 * (1 - stop);
    F.forEach((f, i) => { f.rotation.z = f.lean * (.45 + stop * .75 + down * .35) + (still ? 0 : Math.sin(t * 2 + i) * .02); f.rotation.x = whirl * .55 - stop * .06; f.scale.y = 1 - whirl * .2 + stop * .08; }); th.rotation.z = -.55 - stop * .35 + whirl * .35;
    const la = still ? .6 : ang * 1.0; E.forEach((e, i) => { e.p.position.x = mix(Math.sin(la + i * whirl * 2) * .065, 0, Math.max(stop, down)); e.p.position.y = mix(Math.cos(la + i * whirl * 2) * .05, 0, Math.max(stop, down)); const bl = still ? 1 : (t % 3.7 < .13 && !stop ? .12 : 1); e.scale.set(1 + stop * .14 + whirl * .1, (1 + stop * .16 + whirl * .1) * bl, 1); });
    const sad = Math.max(whirl, stop * .0); smile.scale.setScalar(Math.max(.001, 1 - sad)); smile.scale.x *= 1 + down * .25 + stop * .1; oh.scale.set(sad + .001, sad * 1.15 + .001, .4 * sad + .001);
  };
};
