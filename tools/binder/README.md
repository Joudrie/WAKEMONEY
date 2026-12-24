# The binder
The words are in `pages.mjs`, the styles and colors in `sets.mjs`, the logos in `logos.py`. Needs `bash tools/shop/setup.sh`, then `. ~/shop/env.sh`, and `pip install fonttools brotli skia-pathops`.

```
node shots.mjs <chat 5's tools/templates> <shots>   # pictures of the sample websites. Give names after it to do only some: mix, food, office
python3 img.py <shots>/raw <build>/img              # makes them the right size
node build.mjs <build> [1-stack|2-square|3-joint]   # binder.html, Binder.pdf, one/ and pages/. Says if something doesn't fit
node overview.mjs <build>                           # work/binder/pages.jpg
node screen.mjs <build>                             # work/binder/screen/
node screen.test.js <pictures>                      # turns and taps every page on two phones and a computer, and opens it with no signal
```
Copy `one/` from the build folder to `work/binder/`, and join `Binder.pdf` with chat 4's `Agreement-large-print.pdf` (`pdfunite`).
`wire-p.webp`, the outline on page 8, comes from chat 7's `work/our-website/looks/img/`; put it in `<shots>/raw` first. Put a photo of Sean at `<build>/img/sean.jpg` and it goes on the cover.
The pizza that moves needs `tools/fronts` and `node_modules` with `three` next to chat 5's templates.
