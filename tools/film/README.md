# The showcase video

How `docs/demo/video.mp4` is made. Copy this folder somewhere outside the repo first, because it makes about 1 GB of pictures.

1. `npm i three gsap esbuild`, link the demo with `ln -s <repo>/docs/demo demo`, and make a `st` folder
2. Serve `docs/` on port 8123 and this folder on port 8124
3. `node cap.js <shot>` films one shot from the demo. The shots are listed in `clips.js`
4. `python3 cnt.py`, then `python3 models.py`
5. `npx esbuild film.src.js --bundle --format=esm --outfile=film.js`
6. `node still.js 4,8.5,20 a` makes test pictures at those seconds
7. `node render.js 0 3720 1 out` makes all 3,720 frames. Run a few ranges at once to go faster
8. `python3 music.py` makes the music and sounds
9. `bash mux.sh 19 film.mp4` puts it together

The timing, words and colors are in `film.src.js`, in the order you see them.
