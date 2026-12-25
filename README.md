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

`node tools/columns.mjs` fills in the columns for every business and scores each one: how well they fit, not the odds they buy. Run it after changing `private/all.json`, `private/calls.json` or `private/facts.json`. Then `python3 tools/sheet.py` puts the same columns in the spreadsheet, then build the site. To add a town, put its name and busy streets in `private/towns.json`, gather it with `tools/town.py` (the steps are at the top of the file), then run `node tools/columns.mjs add <folder>/town.json`. To check a list again, `tools/recheck.py` opens every website and reads the phone numbers on it, and `tools/phone.js` opens them as an iPhone and says which ones fit. `tools/score.mjs` is the old, simpler score, so don’t run it. `tools/film/clip.js` films the 10 second clip of each front page.

## Starting in a new chat

Work from the branch `claude/keen-mayer-lpr33q`, which is what the site is served from. `main` is a copy of it, so a new chat starts with everything. Run `node tools/site.mjs open` first. The site is rebuilt as one file, `docs/data.json`, so only one chat at a time should build and publish it; any other chat keeps its results in its own folder.

`bash tools/shop/setup.sh` gets a new computer ready to build front pages and run the tests, in the work folder `~/shop`. `tools/shop/BUILD.md` is how to build, test, film and publish a front page. `tools/shop/FACTS.md` is how to check that a place is open and gather its facts and pictures. The tests of the team site are there too: `cd ~/shop && node sheet.test.js local 0` (also 1 and 2), `deck.test.js local`, `swipe.test.js local`, `next.test.js local`, `maker.test.js` and `reach.test.js local 0/2`. With `live` in place of `local` they test the published site.
