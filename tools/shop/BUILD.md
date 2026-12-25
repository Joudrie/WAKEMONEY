# Build guide: a sample front page for a local shop

You build one-page sample websites for small businesses in Massachusetts. Sean Joudrie shows them to the owner on a phone: "I already made your front page". The first second has to land: huge name, one moving 3D thing that could only belong to THIS business, bold flat color. Then scrolling makes the 3D thing do something real about their work, three times. More than a hundred exist already (`node tools/shop/ideas.mjs` lists every idea, font and color). The owner is told theirs is one of a kind, so it must be.

LOOK FIRST at `bar.jpg` in the work folder (four finished pages, four scroll steps each). That is the bar: chunky, detailed, readable at a glance, funny or satisfying, full bright color. Plain boxes and balls, thin wiry things, gray scenes and half-empty screens are below it.

## Your workshop
Once per computer: `bash tools/shop/setup.sh` makes the work folder `~/shop`. Have the `joudrie.github.io` repo next to this one first. Then `bash ~/shop/new.sh <name>` makes `~/shop/w/<name>`, one for each builder. Work only in yours, never in the repo itself. When a page is finished, `python3 ~/shop/add.py <name> <slug>` brings it into the repo.
- `tools/fronts/places.mjs`, `needs.mjs`, `art.mjs`, `icons.mjs`, `src/main.js` (the KIND list), `src/kit.js` (helpers), `front.css`, `art/<slug>/*.webp`
- `bash v.sh phone 0,1,2,3 <slug> [<slug>]` builds and puts a picture of every scroll step in `shots/v.png` (rows = pages, columns = steps). `bash v.sh desk 0,1,2,3 <slug>` is a computer. In-between steps such as 0.5,1.5,2.5 show the changes. `T=900 bash v.sh phone 0,1,2 <slug>` taps the piece and takes the picture 0.9 s later.
- `bash own.sh <slug>` takes pictures of the lower half on phone and computer: the buttons, their own photos and list, the hours (`shots/own.png`).
- `bash check.sh <slug> [<slug>]` runs the real tests. It must end with 0 bad for your slugs.
- `node icon.mjs <name>` copies an icon from the Lucide set (names are the files in `~/shop/node_modules/lucide-static/icons/`) into your icons.mjs.
The computer is shared with other builders and slow at 3D. Build and look at one or two pages at a time, never more. Each look takes 10 to 25 seconds. Always look at the pictures yourself with the Read tool. On a crowded computer put `SIM=1` in front of `bash v.sh`: the page then runs on a steady clock, so the picture shows what a real phone would show. Keep any one command under a minute.

## The page
One entry in each file. Copy the style of the entries that are there (one line each).
- **places.mjs**: `slug`, `id` (given to you), `name`, `full` (exact full name if different), `kind` (name of your piece, one new word), `lines` (the name in huge letters, 1 to 4 short lines, each line is stretched to the full width, so break it into lines of similar length; a very short line gets enormous), `fonts` [headline, text], `w` weight, `st` stretch (Archivo only), `ls` letter spacing, `lh`, `ink` (text color), `on` (color of text on an ink-colored button), `inks` (optional [ink,on] per scene), `bg` (4 colors: top, then one per beat), `say` (one plain sentence under the piece), `phone`, `at` (street address; leave out if they have none public), `town` (`'Stoneham, MA 02180'`, needed for every place outside Wakefield), `come` (headline over the address, such as `['Come see', 'the showroom']`; `['Give us', 'a call']` when there is no address), `spot` (short hint such as "Next to the CVS"), `hint` (1 to 3 words telling them to tap: "Honk", "Squash it"), `beats` (three of `[[headline lines], 'one or two short sentences']`), `list` (what their list is called: Services, Menu, Prices, Classes), `hours` (`[['Mon Tue Wed', 'Monday to Wednesday', '9 to 5'], …]`, leave out if nobody agrees on them), `book: [button words, address, bar word]` only if they really have a booking page.
  Headline fonts: any name in `docs/demo/fonts/fonts.css`. Pick one that fits the trade and isn't used by a page in the same line of work. Text fonts: Barlow, Karla, Archivo, Jost, Hanken Grotesk, Bricolage Grotesque, Rubik, Onest.
- **needs.mjs**: the buttons this owner asks about first. `h` headline over them, `main` the big one, `bar` its one short word, `do` exactly SIX more, `on` social icons. Tapping one shows a short note that says what it will do, so write the note for the owner: "They snap a picture of it and send it to you." Read the list B at the top and a few entries of similar shops. Think about what makes THIS owner's phone ring and put that first. Never two buttons that do the same thing.
- **art.mjs**: their own logo, sign, photos and list. `logo: 1` (a cut-out with see-through background) or `'plate'` (a rectangle), file `art/<slug>/logo.webp`. `sign: 'spin'` turns it all the way around as a thick slab, `'swing'` rocks it. `art`/`says` if the sign is another picture. `ring` = 4 to 8 photos on a turning ring (`ar` is their shared width/height, crop them all to it; `max` is width in px), or `stills` = 1 or 2 big photos with `head`. `front` = photo of the place by the address. `mhead` + `menu` = `[[name, small note, price, ring index], …]` 4 to 8 rows. `mine: 1` when the list is our guess. `src` = one sentence that says where the logo and photos came from, if the automatic sentence would be wrong (read build.mjs, near `<small>`).
- **src/<kind>.js**: your piece. Add it to KIND in main.js.

## The piece
`export default (S, D) => { …build… return (dt, t, k) => { …every frame… } }`. `k` is the scroll: 0 at the top, 1, 2, 3 at the beats. `t` seconds. `D.ink`, `D.pop`, `D.face` (headline font, for lettering painted on things with `paint`), `D.opt`.
- Read these before you start, they show how far to go: `src/beef.js`, `src/mascot.js`, `src/boot.js`, `src/tree.js`, and all of `src/kit.js`. Copy no idea from the ones that exist (`node tools/shop/ideas.mjs`).
- Put things in `S.R` (turns when dragged) or `S.T` (doesn't). `S.size` = radius that must fit on the screen, so bigger number = smaller piece. `S.tall` = height over width if it is taller than wide or flat. `S.sway` = gentle rocking instead of full turns (good when it has a front), `S.idle` = turning speed. `S.tilt`. `S.tap = hit => {…}` answers a tap and must do something obvious and fun. Put an invisible box around the whole piece so a tap in a gap counts too: the clip taps the middle of the screen, 55% down. For the first 8 seconds without a tap the top must show the finished thing, because `preview.jpg` is taken then.
- `lit(S, …)` turns off tone mapping so colors stay bright. Use it for painted, colorful things.
- Three beats = three different things to see, driven by k with `ss` (smooth step), `hump` (in and out), `pop` (bounce), `mix`. Something should always be moving a little, also when nobody scrolls. Big, clear moves. Avoid many things at once.
- On a phone the top scene has the piece between the name and the sentence, about 40% of the height. In the beats it sits lower, under the headline and text. It must never cover words or buttons, never be cut off by the edge by accident, and must fill its space. On a computer it sits on the right.
- Real materials: `shiny`, `chrome`, `M`, painted textures with `paint` for wood, brick, dough, fabric, labels. Round the edges (RoundedBoxGeometry). Give it a soft shadow with `blob`. Add the small true details of the trade.
- `still` is true for people who turned motion off: everything must look finished then.
- Under about 150 draw calls and 250k triangles. Use InstancedMesh for many copies. Phones run this.

## Colors
Four flat, bright, happy backgrounds that belong to the business (from its sign or its trade), different from each other but a family. No beige, cream, gray or black pages unless your job says so. Words need contrast 4.5 to 1 on every one of the four colors (check.sh tells you). The piece must stand out from the color behind it. Buttons on the board take colors from `bg`, so at least two must be clearly different from the last one.

## Words
Plain, short, like a person talking. No "elevate", "seamless", "crafted", "passion", "experience", "your trusted". No exclamation marks unless it is their own slogan. Headlines 1 to 4 words. Use ’ for apostrophes. No long dashes.
**True only.** Everything about the business must be in its fact file. No made-up prices, years, reviews, awards, staff, hours, results or claims such as "licensed", "best", "free". If the list of services is a sensible guess for that trade, set `mine: 1`. Obey the "must not say" part of the fact file. No star ratings.

## Pictures
**Pages for the other towns have none of the shops' logos or photos.** The owner hasn't said yes yet, so their name is set in our lettering, nothing is redrawn, and the addresses of their own pictures are saved in `work/fronts/<slug>/pictures.md`. When an owner says yes, or sends the originals, put them in as below.
Only pictures the business itself put out, listed as fine in the fact file. No faces of recognizable people, no kids, no readable plates, no reviewers' photos. If only a tiny or blurry logo exists, redraw it cleanly with the same words, colors, shapes and lettering (SVG or canvas drawn at 2x in the browser, then webp) and say "redrawn" in `src`. Don't invent a logo for a place that has none; skip it. Don't edit photos beyond crop, straighten, light and color. Save as webp with PIL at quality 84, longest side at most 1100, no metadata. Look at each one. If a place has no usable pictures, that is fine: the list and the piece carry it.

## Work order
1. Read the fact file, the bar picture, the example pieces.
2. Write down in one line what the piece is and what happens in each beat. If it could belong to another shop, make it more theirs.
3. Build the shape and look at it early. Then fix proportions and light, then motion, then details. Look at least six times. Ask yourself: would the owner laugh or say "wow"? Is it obvious what it is in half a second? What looks cheap? Fix that.
4. Look at every step on phone AND computer, the in-between steps, a tap, and the lower half.
5. `bash check.sh <slugs>` until 0 bad.
6. Final message: for each page one line each: what the piece does, what it does when tapped, which pictures are used, anything you were unsure of (facts, pictures) that Sean should know. Plus any change you made to shared files (kit.js, front.css, build.mjs: avoid it; if you must, only add).
Your work gets picked up from the workshop: src/<kind>.js, art/<slug>/, and your lines in places, needs, art, icons, main.

## Publishing finished pages
1. `python3 ~/shop/add.py <workshop> <slug> [<slug> …]` brings single finished pages in, one line each, and is safe to run again after a fix. (`merge.py <name>` brings a whole workshop in, but only once: after a fix it would keep the old line too.) Read the lines that start with `!!`.
2. Give each new place its `town` in places.mjs if it isn't Wakefield.
3. `. ~/shop/env.sh; node tools/fronts/build.mjs $W/front` builds everything into the work folder. `cd ~/shop && node preview.js 8123 <slug> <slug>` makes `preview.jpg` and `look.webp` for each (two or three at a time).
4. Test all pages: `cd ~/shop; for t in front own do; do node $t.test.js local $((9000 + RANDOM % 900)) 0/40; done`, for parts 0/40 to 39/40, three at a time, with nothing else running. 0 bad. If the computer is overloaded a picture can be late: run that part again before changing anything.
5. Clips: `cd ~/shop; node srv.js & node clip.js 0/1 <slug>` films 10 seconds into `out/<slug>.mp4`, about two minutes each, two at a time. `bash ~/shop/save.sh <slug> …` does steps 3 and 5 in one go and puts all three files in `work/fronts/<slug>/`. Film when nobody is building: with ten builders on the computer one clip took ten minutes.
6. Sean's site is the repo `joudrie.github.io` next to this one. Copy `preview.jpg`, `look.webp` and `clip.mp4` into its `<slug>/` folders, run `node tools/fronts/build.mjs $S`, commit, push `main`.
7. Cards: `private/calls.json` needs `fp` (page address), `cl: 1` (has a clip) and a picture in `private/photos/`. Copy the shape of a card that has them.
