# Ready-made 3D things
So a new site's moving piece can be put together in minutes and still look as good as `tools/shop/kit/bar.jpg`. **They are bricks, not finished pieces.** Two sites may both use the car, but never doing the same thing. Look at `index.jpg`, pick, then make it belong to that one business.

```js
import { THREE, group, mesh, M, shiny, chrome, paint, ss, hump, pop, mix, lit, blob, still } from './engine/kit.js';
import { sedan } from './engine/props/cars.js';
const car = sedan({ color: '#e8242f' }); S.R.add(car); car.parts.wheels.forEach(w => { w.rotation.x += dt * 4; });
```

- Each one is a named export: `(o = {}) => THREE.Group`. Its first options are colors, then `label` when it can carry words. Every option has a good default.
- It stands on the ground: lowest point at y = 0, centered on x and z, front toward +z. Longest side is about 2.
- `g.parts` has the bits that move, by name, with their pivots where a real one would turn (a door on its hinge, a wheel on its axle).
- `g.move(k)` runs its own best move from 0 to 1 (opens, turns on, folds out), when it has one.
- `node view.mjs <out.png> <name> …` shows it from the front, turned, and moved. `node view.mjs index.jpg all` makes the index again.
