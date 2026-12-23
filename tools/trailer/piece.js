// Runs the front pages' own 3D pieces on one shared film camera and a film clock.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
export { THREE };
export const W = 1080, H = 1920;
export const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(W, H, false); R.autoClear = false; R.domElement.className = 'gl';
export const env = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture;
export const PAGES = await (await fetch('pages.json')).json(), BY = Object.fromEntries(PAGES.map(p => [p.slug, p]));
await Promise.all([...document.fonts].map(f => f.load().catch(() => console.log('font', f.family))));
const KIND = { wheel: () => import('../fronts/src/wheel.js'), car: () => import('../fronts/src/car.js'), pole: () => import('../fronts/src/pole.js'), gauge: () => import('../fronts/src/gauge.js'), blade: () => import('../fronts/src/blade.js'), pipes: () => import('../fronts/src/pipes.js'), dial: () => import('../fronts/src/dial.js'), arch: () => import('../fronts/src/arch.js'), ink: () => import('../fronts/src/ink.js'), house: () => import('../fronts/src/house.js'), stack: () => import('../fronts/src/stack.js'), disco: () => import('../fronts/src/disco.js'), crate: () => import('../fronts/src/crate.js'), speaker: () => import('../fronts/src/speaker.js'), pasta: () => import('../fronts/src/pasta.js'), tooth: () => import('../fronts/src/tooth.js'), tow: () => import('../fronts/src/tow.js'), bloom: () => import('../fronts/src/bloom.js'), eyes: () => import('../fronts/src/eyes.js'), pins: () => import('../fronts/src/pins.js'), numbers: () => import('../fronts/src/numbers.js'), pizza: () => import('../fronts/src/pizza.js'), hotdog: () => import('../fronts/src/hotdog.js'), umbrella: () => import('../fronts/src/umbrella.js'), dog: () => import('../fronts/src/dog.js'), shifter: () => import('../fronts/src/shifter.js'), wings: () => import('../fronts/src/wings.js'), braid: () => import('../fronts/src/braid.js'), dryer: () => import('../fronts/src/dryer.js'), shears: () => import('../fronts/src/shears.js'), fringe: () => import('../fronts/src/fringe.js'), glow: () => import('../fronts/src/glow.js'), lion: () => import('../fronts/src/lion.js'), train: () => import('../fronts/src/train.js'), mirror: () => import('../fronts/src/mirror.js'), nails: () => import('../fronts/src/nails.js'), engine: () => import('../fronts/src/engine.js'), layers: () => import('../fronts/src/layers.js'), neon: () => import('../fronts/src/neon.js'), dent: () => import('../fronts/src/dent.js'), room: () => import('../fronts/src/room.js'), chair: () => import('../fronts/src/chair.js'), curls: () => import('../fronts/src/curls.js'), faces: () => import('../fronts/src/faces.js'), pajamas: () => import('../fronts/src/pajamas.js'), knot: () => import('../fronts/src/knot.js'), clip: () => import('../fronts/src/clip.js'), petals: () => import('../fronts/src/petals.js'), mascot: () => import('../fronts/src/mascot.js'), boot: () => import('../fronts/src/boot.js'), beef: () => import('../fronts/src/beef.js'), roof: () => import('../fronts/src/roof.js'), bricks: () => import('../fronts/src/bricks.js'), tree: () => import('../fronts/src/tree.js'), press: () => import('../fronts/src/press.js'), dress: () => import('../fronts/src/dress.js') };
const nil = document.createElement('div'); nil.height = 1920; nil.width = 1080;
export const DT = 1 / 240;
export const make = async (slug, o = {}) => {
  const D = BY[slug], P = await KIND[D.kind]();
  const build = () => {
    let sd = 7; const rnd = Math.random; Math.random = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, W / H, .1, 80), Rg = new THREE.Group(), T = new THREE.Group(); T.add(Rg); scene.add(T); scene.environment = env;
    const own = { toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1, localClippingEnabled: false }; Object.assign(R, own);
    const fake = new Proxy(R, { get: (r, n) => n == 'domElement' ? nil : n == 'getPixelRatio' ? () => 1 : n == 'setPixelRatio' ? () => { } : typeof r[n] == 'function' ? r[n].bind(r) : n in own ? own[n] : r[n], set: (r, n, v) => { if (n in own) own[n] = v; r[n] = v; return true; } });
    const S = { r: fake, scene, cam, R: Rg, T, size: 1.5, tilt: .12, sway: 0, idle: .35, a: 0, v: 0, wide: false, box: nil, fit() { }, dist: 10, grow: 1, drop: 0 };
    const step = P.default(S, { ...D, ...D.opt, face: `"${D.fonts[0]}"`, text: `"${D.fonts[1] || D.fonts[0]}"` }); T.rotation.x = S.tilt; Math.random = rnd; S.v = 0; R.setRenderTarget(null); R.setScissorTest(false);
    let t = 0, k = 0;
    const me = {
      S, D, t: 0, sub: 0, scene,
      // move the clock one sub-step; K = scroll place 0..3, spin = extra push
      step(K, spin = 0) { S.v += spin * DT; S.a += S.v * DT; S.v *= Math.pow(.05, DT); if (S.sway) S.a *= Math.pow(.35, DT); else S.a += S.idle * DT; t += DT; me.t = t; T.rotation.x = S.tilt; Rg.rotation.y = S.a + (S.sway ? Math.sin(t * .75) * S.sway : 0); step(DT, t, K); me.sub++; },
      tap() { if (S.tap) S.tap({ point: new THREE.Vector3(0, 0, 1), object: Rg }); },
      // cx, cy: middle on the picture; px: how wide it is
      draw(cx, cy, px, q = {}) {
        const view = S.size * 2 * H / px; S.dist = view / 2 / Math.tan(cam.fov * Math.PI / 360); cam.position.set(0, 0, S.dist); cam.aspect = W / H; cam.near = Math.max(.1, S.dist - 14); cam.far = S.dist + 60; cam.setViewOffset(W, H, W / 2 - cx, H / 2 - cy, W, H); if (q.up) cam.up.set(Math.sin(q.up), Math.cos(q.up), 0); cam.updateProjectionMatrix();
        T.rotation.y = q.ry || 0; T.rotation.x = S.tilt + (q.rx || 0); T.rotation.z = q.rz || 0; T.scale.setScalar(q.s ?? 1); T.position.set(q.x || 0, q.y || 0, q.z || 0);
        Object.assign(R, own); R.autoClear = false; if (q.clip) { R.setScissorTest(true); R.setScissor(q.clip[0], H - q.clip[1] - q.clip[3], q.clip[2], q.clip[3]); } R.clearDepth(); R.render(scene, cam); if (q.clip) R.setScissorTest(false);
      }
    }; return me;
  }; return build;
};
