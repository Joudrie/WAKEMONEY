// A barber pole. The stripes come off it and wrap around you as you scroll.
import { THREE, M, shiny, chrome, mesh, group, paint, ss, hump, still, blob } from './kit.js';
export default (S, { red = '#d3202c', blue = '#1d4fa8' }) => {
  S.size = 1.62; S.tall = 1.2; S.idle = .5; S.tilt = .1; S.r.toneMapping = THREE.NoToneMapping; S.scene.environmentIntensity = .7; const l = new THREE.DirectionalLight('#fff', 1.4); l.position.set(3, 4, 6); S.scene.add(l);
  const P = group(); P.rotation.z = -.16; S.R.add(P); const prof = (p, m, y, f = 1) => { const o = mesh(new THREE.LatheGeometry(p.map(([r, h]) => new THREE.Vector2(r, h)), 72), m, 0, y); o.scale.y = f; P.add(o); return o; };
  const st = paint(512, 512, g => { const im = g.createImageData(512, 512), C = [[250, 250, 248], [211, 32, 44], [250, 250, 248], [29, 79, 168]]; for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) { const u = ((x + y) / 512 % 1) * 4, i = u | 0, f = Math.min(1, (u - i) * 128), a = C[i], b = C[(i + 3) % 4], o = (y * 512 + x) * 4; for (let q = 0; q < 3; q++) im.data[o + q] = b[q] + (a[q] - b[q]) * f; im.data[o + 3] = 255; } g.putImageData(im, 0, 0); }, { wrap: true }); st.repeat.set(1, 1.1);
  const core = mesh(new THREE.CylinderGeometry(.42, .42, 2.0, 72, 1, true), new THREE.MeshStandardMaterial({ map: st, roughness: .5, emissive: '#fff', emissiveMap: st, emissiveIntensity: .12 })); P.add(core);
  P.add(mesh(new THREE.CylinderGeometry(.5, .5, 2.0, 72, 1, true), new THREE.MeshPhysicalMaterial({ color: '#fff', transparent: true, opacity: .14, roughness: .02, clearcoat: 1, envMapIntensity: 2.2, depthWrite: false })));
  const c = chrome(), cap = [[0, .34], [.2, .33], [.32, .27], [.38, .18], [.4, .1], [.55, .08], [.6, .03], [.6, -.05], [.53, -.09], [.5, -.09]]; prof(cap, c, 1.06); prof(cap, c, -1.06, -1).material = chrome(); P.children.at(-1).material.side = THREE.DoubleSide;
  P.add(mesh(new THREE.SphereGeometry(.25, 48, 32), c, 0, 1.6), mesh(new THREE.SphereGeometry(.13, 32, 24), c, 0, -1.5));
  const strip = (col, off) => { const N = 260, pos = [], ix = [], turns = 2.6; for (let i = 0; i <= N; i++) { const s = i / N, a = s * turns * Math.PI * 2 + off; for (const h of [-.15, .15]) pos.push(Math.cos(a), (s - .5) * 2 + h, Math.sin(a)); if (i < N) { const p = i * 2; ix.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); return mesh(g, shiny(col, { side: THREE.DoubleSide, roughness: .4 })); };
  const rib = group(strip(red, 0), strip(blue, Math.PI)); P.add(rib); let sp = 1; S.tap = () => { sp = 12; };
  return (dt, t, k) => {
    sp += (1 - sp) * Math.min(1, dt * 1.2); st.offset.y -= dt * (still ? 0 : .22) * sp; const e = hump(k, .2, 1, 1.4, 2) + ss(k, 2.25, 3) * 1.25; rib.visible = e > .004; const w = .42 + e * 1.0; rib.scale.set(w, 1 + e * .18, w); rib.rotation.y -= dt * (.6 + e * 1.4) * sp;
    P.rotation.z = -.16 - ss(k, 0, 1) * .12 + ss(k, 1, 2) * .5 - ss(k, 2, 3) * .3; P.scale.setScalar(1 - .1 * Math.min(1, e));
  };
};
