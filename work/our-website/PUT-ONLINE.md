# Putting Sean's website online
**Live since December 24, 2026.** For an update, do the same steps again. Only after Sean says yes. Nothing gets deleted, so every link already out there keeps working.

1. Copy everything in `work/our-website/site/` into the top of `Joudrie/joudrie.github.io`, folders and all: `cp -r work/our-website/site/. ../joudrie.github.io/`
2. **These four get replaced:** `index.html`, `privacy.html`, `404.html`, `sitemap.xml`. Everything else is new: `work/`, `questions/`, `samples/`, `fonts/`, `img/wall/`, `names.js`.
3. **Leave alone:** `demo/`, `front/`, every business folder, `robots.txt`, `style.css`, `site.js`, the old pictures in `img/`.
4. Commit and push, wait a minute, then open these on a phone:
   - https://joudrie.github.io/
   - https://joudrie.github.io/work/ (our work, the first link callers text)
   - https://joudrie.github.io/questions/ (common questions, the second link)
   - https://joudrie.github.io/work/?see=barber-classic&for=Sean%27s%20Deli
   - https://joudrie.github.io/?for=Sean%27s%20Deli&kind=garage (an old link)
   - https://joudrie.github.io/demo/ and any one front page
5. `tools/mysite.sh` and `docs/sean/` are the old site. Don't copy them over this one.

**To undo:** take back that one commit.

## Changing it
Words are in `src/words.mjs`. Then `cd src && node build.mjs`.
- **The logo:** `src/logo.svg`, one color, `fill="currentColor"` so it's white on red and black on yellow.
- **Sean's photo:** save it as `site/img/wall/sean.jpg` and build. It shows up in "Hey, I'm Sean".
- **A real review:** one line in `REVIEWS` in `src/words.mjs`. The block shows up by itself.
- **Newer samples from chat 5:** build them with `STILL=1 node tools/templates/all.mjs` (skips the moving versions), then `node src/samples.mjs <that folder>`, and with the site running (see Test) `node src/pics.mjs` for new pictures.
- **Test:** `cd site && python3 -m http.server 8124`, then `node src/test.mjs taps`, and `names 390`, `names 1280`, `links`, `slow`.
