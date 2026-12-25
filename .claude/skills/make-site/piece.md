# The piece: one moving 3D thing that could only be this business
10 minutes. It's the one strong accent on a practical page. It lives in a box in the top of the front page, about 340 pixels wide on a phone, and the page has to be good without it. The bar for how it looks is `tools/shop/kit/bar.jpg` in WAKEMONEY: look at it first. Chunky, detailed, readable at a glance, funny or satisfying, full bright color. Plain boxes and balls, thin wiry things, gray scenes and half-empty screens are below it.

## 1. The idea (1 minute)
Write one line in `piece.what`: what it is, what happens as you scroll (three beats), what a tap does. Get it from something this owner said: what they're known for, the odd thing in the shop, the truck, the dog, the name. "A wrench" is any garage. "The toolbox from his grandfather's truck that opens and hands you the right tool" is one garage. It must not be in `engine/taken.md`.
The three beats show three real things about their work.

## 2. Put it together from ready-made things (5 minutes)
Look at `engine/props/index.jpg`: ready-made 3D things, each with parts that move. `grep -B1 "^export const" engine/props/<file>.js` shows the options. `engine/props/moves.js` has ready-made ways to move them (fly in, explode, grow up, hop, swap, trail, confetti, spring). **Use two or three of them and put your work into what happens,** plus the one part nobody else has, made by you: their sign, their dog, their exact truck color, their name painted on it.

```js
// One line: what it is, what each beat does, what a tap does.
import { THREE, group, mesh, M, shiny, paint, ss, hump, pop, mix, lit, blob, still } from './engine/kit.js';
import { van } from './engine/props/cars.js';
import { moves } from './engine/props/moves.js';   // flyIn explode growUp hop swap trail confetti spring
export default (S, D) => {                 // D.main D.second (their two colors) D.back (what's behind it) D.ink D.face (headline lettering) D.name D.opt
  S.size = 1.6; S.tilt = .16; S.sway = .3; // size = the radius that has to fit, so a bigger number makes it smaller. sway = rocks gently (it has a front). Leave sway out and it turns all the way around (S.idle = speed)
  lit(S);                                  // bright flat colors
  const V = van({ color: D.pop, label: D.name }); V.position.y = -.9; S.R.add(V, blob(3.4, .35));   // S.R turns when dragged. S.T doesn't
  let tap = 0; S.tap = () => { tap = 1; };
  return (dt, t, k) => {                   // every frame. k = the scroll: 0 at the top, then 1, 2, 3 while the box goes by. It has to flow
    tap = Math.max(0, tap - dt * 1.6);
    V.move(ss(k, .3, 1) * (1 - ss(k, 1.4, 2)));                       // beat 1: the doors open
    V.position.y = -.9 + Math.sin(tap * Math.PI) * .35 + (still ? 0 : Math.sin(t * 2) * .015);
  };
};
```
- Three beats, three clearly different pictures. Big moves, one at a time. Always a little life in it, also when nobody scrolls.
- `still` is true for people who turned motion off: it has to look finished then.
- It has to fill its box, read at 340 pixels wide, and stand out from the color behind it.
- Behind it (`D.back`): the main color in classic and bold, a dark version of it in warm, a very light gray or tint in photo and clean. So in classic and bold nothing big in `D.pop` or `D.main`: that part is gone.
- `S.span` = how much of the box's width it may take (0.84), `S.tall` = its height for one width (a standing figure 1.3, a truck 0.6). The room it gets, wide x high, on a phone (402x744) and a computer (1280x720): bold 402x190 and 791x342, classic 402x190 and 629x606, clean 402x190 and 526x280, photo about 264x150 and 470x329, warm 192x166 (next to the sign) and 432x196. The button is under it, in warm and photo on a phone right of it.
- When it comes into view it plays its story once by itself, about 6 seconds, and ends in `S.best` (the k that looks best, 0 to 3). With motion off it stands still there.
- A tap that plays longer than 4 seconds: `S.show = 6400` (ms) keeps the button away that long, or say it yourself with `S.busy = true` and `false`. `S.here = 1`: it plays right where it is, else it goes back to the start first.
- Under 150 draws and 250,000 triangles.

## 3. Look, fix, look (4 minutes)
`node engine/look.mjs piece 0,1,2,3` after every round. In-between steps: `0.5,1.5,2.5`. A tap: `TAP=900 node engine/look.mjs piece 0`. A clean picture of it for another page: `node engine/look.mjs still 3 photos/turtle.webp`. Three or four rounds: shape and size, then light and color, then the moves, then the details.
Ask each time: what is it, in half a second? Would this owner laugh or say wow? What looks cheap? Fix that one thing.
Stop at 10 minutes. Take out what isn't finished; two beats that land beat three that don't.
