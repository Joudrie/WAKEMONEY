// Salon 941: the number is made of hair. Tap for a new color. Scroll and it goes straight, wavy, curly.
import { THREE, chrome, shiny, lit, mesh, group, ss, mix, clamp, pop, seeded, still, hump } from './kit.js';
import { hair, lock, TONES } from './hair.js';
export default S => {
  S.size = 1.72; S.span = .94; S.tall = .9; S.sway = .3; S.tilt = .02; lit(S, { env: .7, sun: 1.6 }); const r = seeded(17), G = group(); S.R.add(G);
  const L = [], add = (p, o) => L.push(...lock(p, { r, ...o }));
  // 9
  add([[-.72, .62, .02], [-.86, .93, .04], [-1.2, 1, .05], [-1.5, .76, .04], [-1.52, .38, .03], [-1.28, .12, .02], [-.96, .2, .03], [-.74, .5, .06], [-.7, .72, .1], [-.7, .3, .12], [-.74, -.2, .1], [-.86, -.72, .06], [-1.02, -1.18, .02], [-1.0, -1.55, .06]], { n: 330, w: .15, d: .1, free: s => clamp((s - .62) / .38) });
  // 4
  add([[.2, 1.02, 0], [-.02, .62, .01], [-.26, .2, .02], [-.42, -.1, .03], [-.3, -.24, .06], [.02, -.22, .1], [.34, -.2, .1], [.62, -.24, .06]], { n: 270, w: .135, d: .09, free: s => clamp((s - .85) / .15) * .5 });
  add([[.24, 1.02, .02], [.25, .6, .05], [.24, .1, .08], [.24, -.4, .1], [.2, -.9, .08], [.28, -1.3, .05], [.22, -1.62, .04]], { n: 280, w: .15, d: .1, free: s => clamp((s - .4) / .6) });
  // 1
  add([[.88, .56, 0], [1.04, .74, .02], [1.2, 1.02, .04], [1.3, .92, .1], [1.3, .5, .1], [1.29, 0, .1], [1.29, -.5, .1], [1.24, -.95, .08], [1.34, -1.32, .06], [1.28, -1.6, .05]], { n: 300, w: .15, d: .1, free: s => clamp((s - .45) / .55) });
  const H = hair(L, { seg: 46, w: .0125, tone: TONES.blonde, freq: 26, curl: .8 }); G.add(H); G.position.y = .24;
  const order = ['blonde', 'pink', 'violet', 'blue', 'black', 'brown', 'copper']; let i = 0, kick = 0, age = 0, px = 0; S.tap = () => { i = (i + 1) % order.length; H.tone(TONES[order[i]]); kick = 1; };
  let own = -1; const byScroll = ['blonde', 'brown', 'copper', 'blonde'];
  return (dt, t, k) => {
    age += dt; const at = Math.round(clamp(k, 0, 3)); if (at != own) { if (own >= 0) { i = order.indexOf(byScroll[at]); H.tone(TONES[byScroll[at]]); } own = at; } kick *= Math.pow(.1, dt);
    H.step(dt, still ? 0 : t); const u = H.u, w = ss(k, 1.2, 1.8), c = ss(k, 2.2, 2.8); u.uWave.value = mix(mix(.012, .035, w), .06, c) + kick * .02; u.uFreq.value = mix(mix(9, 19, w), 40, c); u.uCurl.value = mix(.4, 1, c); px += ((S.v * -.05) - px) * Math.min(1, dt * 5); u.uPush.value.set(clamp(px, -.5, .5) + Math.sin(t * 9) * kick * .12, 0); u.uFloor.value = k > 2.6 ? mix(-1.26, -1.9, ss(k, 2.6, 3)) : mix(-2, -1.26, ss(k, .35, .85)); u.uAll.value = still ? 1 : pop(clamp(age * 1.3));
  };
};
