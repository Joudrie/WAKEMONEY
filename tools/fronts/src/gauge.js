// A dashboard gauge. The needle climbs as you scroll, then it flips over to a green check.
import { THREE, M, shiny, chrome, lathe, mesh, group, paint, arcText, ss, mix, still } from './kit.js';
// opt: top = the last number, steps = how many numbers after 0, zones = the three colors of the ring
export default (S, { face, dial = ['', ''], top = 100, steps = 10, zones = ['#d3202c', '#ffc21a', '#1f9d55'] }) => {
  S.size = 1.4; S.sway = .38; S.tilt = .06; S.r.toneMapping = THREE.NoToneMapping; S.scene.environmentIntensity = .62; const l = new THREE.DirectionalLight('#fff', 1.35); l.position.set(-3, 4, 6); S.scene.add(l); const G = group(); S.R.add(G);
  G.add(mesh(lathe([[0, -.2], [1.2, -.2], [1.3, -.14], [1.32, 0], [1.3, .14]]), M('#15171c', { roughness: .4, side: THREE.DoubleSide }))); G.add(mesh(lathe([[1.17, .1], [1.2, .2], [1.27, .24], [1.34, .2], [1.37, .1], [1.36, -.06], [1.3, -.12]], 128), chrome()));
  const A0 = -Math.PI * .75, A1 = Math.PI * .75, tx = paint(1024, 1024, g => {
    g.fillStyle = '#fbfbf7'; g.fillRect(0, 0, 1024, 1024); g.translate(512, 512); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 34; [[zones[0], A0, -1.1], [zones[1], -1.1, .55], [zones[2], .55, A1]].forEach(([c, a, b]) => { g.strokeStyle = c; g.beginPath(); g.arc(0, 0, 452, a - Math.PI / 2, b - Math.PI / 2); g.stroke(); });
    for (let i = 0; i <= steps * 5; i++) { const a = mix(A0, A1, i / steps / 5), big = i % 5 == 0; g.save(); g.rotate(a); g.fillStyle = '#15171c'; g.fillRect(big ? -6 : -2.5, -428, big ? 12 : 5, big ? 62 : 34); if (big) { g.translate(0, -322); g.rotate(-a); g.font = `800 66px ${face}`; g.fillText(i / 5 * top / steps, 0, 4); } g.restore(); }
    g.fillStyle = '#15171c'; g.font = `800 50px ${face}`; g.fillText(dial[0], 0, 196); g.fillStyle = '#a3131f'; g.font = `800 38px ${face}`; g.fillText(dial[1], 0, 250);
  }); const fc = mesh(new THREE.CircleGeometry(1.2, 96), new THREE.MeshStandardMaterial({ map: tx, roughness: .7 })); fc.position.z = .06; G.add(fc);
  const sh = new THREE.Shape([[-.035, -.26], [.035, -.26], [.012, .92], [-.012, .92]].map(p => new THREE.Vector2(...p))), needle = mesh(new THREE.ExtrudeGeometry(sh, { depth: .03, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 2 }), shiny('#e0202c')); needle.position.z = .1; G.add(needle); const hub = mesh(new THREE.CylinderGeometry(.13, .15, .1, 48), M('#15171c', { roughness: .3 })); hub.rotation.x = Math.PI / 2; hub.position.z = .15; G.add(hub);
  const glass = mesh(new THREE.SphereGeometry(3.2, 48, 12, 0, Math.PI * 2, 0, .375), new THREE.MeshPhysicalMaterial({ color: '#fff', transparent: true, opacity: .09, roughness: 0, clearcoat: 1, envMapIntensity: 1.6, depthWrite: false })); glass.rotation.x = Math.PI / 2; glass.position.z = -2.77; G.add(glass);
  // the back: a green check
  const back = group(); back.rotation.y = Math.PI; back.position.z = -.2; G.add(back); back.add(mesh(new THREE.CircleGeometry(1.24, 96), shiny('#17a35a'), 0, 0, .012)); const ck = new THREE.Shape([[-.62, .02], [-.42, .22], [-.14, -.08], [.46, .58], [.68, .36], [-.14, -.52]].map(p => new THREE.Vector2(...p))); back.add(mesh(new THREE.ExtrudeGeometry(ck, { depth: .1, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 4 }), shiny('#ffffff'), 0, 0, .04)); back.add(mesh(lathe([[1.12, 0], [1.14, .05], [1.2, .06], [1.24, 0]], 96), chrome('#ffffff', .3), 0, 0, .012));
  let a = A0, v = 0, rev = 0, age = 0; S.tap = () => { rev = 1; };
  return (dt, t, k) => {
    age += dt; rev *= Math.pow(.12, dt); const boot = still ? 0 : ss(age, .5, 1.3) * (1 - ss(age, 1.5, 2.3)), idle = still ? 0 : (Math.sin(t * 9) * .008 + Math.sin(t * 23) * .006), to = mix(A0, A1, Math.min(1, .12 + Math.max(boot * .88, ss(k, .1, 1) * .34 + ss(k, 1.1, 2) * .3 + ss(k, 2.1, 2.6) * .24, rev))) + idle; v += (to - a) * 110 * dt; v *= Math.pow(.0009, dt); a += v * dt * 3.2; needle.rotation.z = -a; hub.rotation.y = -a;
    const f = ss(k, 2.3, 2.95); G.rotation.y = f * Math.PI; G.position.z = Math.sin(f * Math.PI) * .5; G.scale.setScalar(1 + Math.sin(f * Math.PI) * .06);
  };
};
