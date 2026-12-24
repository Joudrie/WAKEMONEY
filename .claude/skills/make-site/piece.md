# The piece: one moving 3D thing that could only be this business
20 minutes. It's what the owner remembers. The bar is `tools/shop/kit/bar.jpg` in WAKEMONEY: look at it first. Chunky, detailed, readable at a glance, funny or satisfying, full bright color. Plain boxes and balls, thin wiry things, gray scenes and half-empty screens are below it.

## 1. The idea (2 minutes)
Write one line in `piece.what`: what it is, what happens in each of the three beats, what a tap does. Get it from something this owner said: what they're known for, the odd thing in the shop, the truck, the dog, the name. "A wrench" is any garage. "The toolbox from his grandfather's truck that opens and hands you the right tool" is one garage. It must not be in `engine/taken.md`.
The three beats show three real things about their work, and match the three headlines on the front page.

## 2. Put it together from ready-made things (10 minutes)
Look at `engine/props/index.jpg`: ready-made 3D things, each with parts that move. `grep -B1 "^export const" engine/props/<file>.js` shows the options. `engine/props/moves.js` has ready-made ways to move them (fly in, explode, pour, hop, wave, unroll, confetti). **Use two or three of them and put your work into what happens,** plus the one part nobody else has, made by you: their sign, their dog, their exact truck color, their name painted on it.

```js
// One line: what it is, what each beat does, what a tap does.
import { THREE, group, mesh, M, shiny, paint, ss, hump, pop, mix, lit, blob, still } from './engine/kit.js';
import { van } from './engine/props/cars.js';
import { hop } from './engine/props/moves.js';
export default (S, D) => {                 // D.ink D.pop D.bg D.face (headline lettering) D.name D.opt
  S.size = 1.6; S.tilt = .16; S.sway = .3; // size = the radius that has to fit, so a bigger number makes it smaller. sway = rocks gently (it has a front). Leave sway out and it turns all the way around (S.idle = speed)
  lit(S);                                  // bright flat colors
  const V = van({ color: D.pop, label: D.name }); V.position.y = -.9; S.R.add(V, blob(3.4, .35));   // S.R turns when dragged. S.T doesn't
  let tap = 0; S.tap = () => { tap = 1; };
  return (dt, t, k) => {                   // every frame. k = the scroll: 0 at the top, then 1, 2, 3 at the beats. Between them it has to flow
    tap = Math.max(0, tap - dt * 1.6);
    V.move(ss(k, .3, 1) * (1 - ss(k, 1.4, 2)));                       // beat 1: the doors open
    V.position.y = -.9 + Math.sin(tap * Math.PI) * .35 + (still ? 0 : Math.sin(t * 2) * .015);
  };
};
```
- Three beats, three clearly different pictures. Big moves, one at a time. Always a little life in it, also when nobody scrolls.
- `still` is true for people who turned motion off: it has to look finished then.
- On a phone it sits between the name and the sentence and has to fill that space. It never covers words. It stands out from the color behind it in all four scenes.
- Under 150 draws and 250,000 triangles.
- The other pages show it at rest at their own `k`, so every beat has to look good standing still, and small.

## 3. Look, fix, look (8 minutes)
`node engine/look.mjs home 0,1,2,3` after every round. In-between steps: `0.5,1.5,2.5`. A tap: `TAP=900 node engine/look.mjs home 0`. At least four rounds: shape and size, then light and color, then the moves, then the details.
Ask each time: what is it, in half a second? Would this owner laugh or say wow? What looks cheap? Fix that one thing.
Stop at 20 minutes. Take out what isn't finished; two beats that land beat three that don't.
