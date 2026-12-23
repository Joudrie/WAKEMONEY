# WAKEMONEY

**[Open the site](https://joudrie.github.io/WAKEMONEY/)**

Open to anyone, no password.

**[Website demo](https://joudrie.github.io/WAKEMONEY/demo/)** is open to anyone. It shows four kinds of business in three styles each. Files are in `docs/demo/`.

**Front pages** are samples made for one place each, at `https://joudrie.github.io/<name>/`. The facts, words and colors are in `tools/fronts/places.mjs`, the buttons each kind of owner asks about are in `tools/fronts/needs.mjs`, and each spinning piece is in `tools/fronts/src/`. Each place’s own logo, photos and price list are in `tools/fronts/art.mjs` and `tools/fronts/art/`; to take a picture down, delete its line there and build again. Build them into a copy of the joudrie.github.io repo with `node tools/fronts/build.mjs <folder>`; it needs `esbuild` and `three`.

## Changing the site

```
node tools/site.mjs open    # puts the working files in private/
# edit or add pages in private/docs/scripts, instructions or documents; downloads go in private/files/ and card photos in private/photos/
node tools/site.mjs build   # rebuilds docs/, then commit and push docs/
```

Everything in `docs/` is public. `private/` is only a working folder and never gets committed.

`node tools/score.mjs` gives every lead a score out of 100 and puts the best ones first. Run it after changing `private/calls.json`, then build the site. `tools/film/clip.js` films the 10 second clip of each front page.
