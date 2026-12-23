# The 56 front pages trailer

How `docs/demo/trailer.mp4` is made: 32 seconds, 150 beats a minute, 24 frames to a beat. It runs the front pages' own moving pieces, colors and lettering. Copy `tools/` somewhere outside the repo first, because it makes about 2 GB of pictures.

1. Build the front pages into a folder, `npm i three esbuild playwright`, then in this folder run `python3 prep.py <folder> <list of page names>`
2. `node srv.js <folder>` and leave it running
3. `node cap.js wall 0/1` and `node cap.js phone 0/1` film the real pages for the wall and the phones
4. `npx esbuild film.src.js --bundle --splitting --format=esm --outdir=out`
5. `mkdir st`, then `node still.js 8.5,24.8,57 a` makes test pictures at those beats
6. `node render.js 0 1920 b fin` makes every frame, with motion blur. Run a few ranges at once to go faster
7. `python3 music.py`, then `bash mux.sh fin 19 trailer.mp4`
8. `python3 flash.py fin` checks that nothing flashes more than three times a second

The order, words and timing are in `film.src.js`, in the order you see them.
