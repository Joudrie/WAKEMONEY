# Build guide: a sample front page for a local shop

You build the home page of a real website for a small business in Massachusetts. Sean Joudrie shows it to the owner on a phone: "I already made your front page". **The website is the sundae. The moving piece is the cherry.** An owner cares about customers seeing the menu or prices, booking, calling, finding the hours. So the page has to work like the best website in that trade: clear, quick, good looking, true. Then the small moving piece makes them smile.

Most of your effort goes, in this order, into: what the page says, the photos, the buttons, how it's laid out on a phone, how it looks on a computer, and only then the piece.

LOOK FIRST at `work/fronts/new-layout.jpg` in the repo (the "After" side). That is the bar.

## Your workshop
Once per computer: `bash tools/shop/setup.sh` makes the work folder `~/shop`. Then `bash ~/shop/new.sh <name>` makes `~/shop/w/<name>`, one for each builder. `cd` into it and work only there, never in the repo itself. When it's finished, `python3 ~/shop/merge.py <name>` brings it into the repo.
- `bash look.sh <slug> [<slug>]` builds, then takes the whole page: `shots/P_<slug>.png` (phone, read it left to right in columns) and `shots/D_<slug>.png` (computer). About 25 seconds. `SIZE=tiny bash look.sh <slug>` takes only the first screen on a small phone (also `se`, `side`, `tab`, `big`).
- `bash check.sh <slug> [<slug>]` makes the pictures again and runs the real test. It must end with `bad 0`. Up to a minute a page, so give it a long timeout, two or three pages at a time.
- `node icon.mjs <name>` copies an icon from the Lucide set (names are the files in `~/shop/node_modules/lucide-static/icons/`) into your icons.mjs.
- `node ~/shop/used.mjs` lists the pieces, letterings and top colors that are taken.
The computer is shared and slow at 3D. One or two pages at a time. Always look at the pictures yourself with the Read tool.

## What's on the page, top to bottom
The builder lays all of this out by itself from your entries. You choose what goes in.
1. **Bar**, always there: logo or name, menu, main button, Call.
2. **First screen**: the name big, one plain line that says what they do and which town, today's hours, the two buttons customers need most, their own photo if there's a good one, and the moving piece. The piece is never more than about a third of the screen and never pushes a button off.
3. **Six more buttons** that kind of owner asks about.
4. **Menu, services or prices.** Prices only if the business published them.
5. **Three things they're known for** (`beats`), each on its own color with a still of the piece. Shows by itself when there are fewer than three photos. `known: 1` or `known: 0` on the place forces it.
6. **Photos**, a gallery that opens big.
7. **About**, two or three true sentences, with their logo big.
8. **Hours, address, phone.** Then social links.

## The entries
One entry in each file. Copy the style of the entries that are there (one line each).
- **places.mjs**
  - `slug`, `id` (given to you), `name`, `full` (exact full name if different), `short2` (a shorter name for the bar and headings, if the name is long), `phone`, `at` (street address; **leave it out if it's a home, or if you're not sure**), `spot` (such as "Next to the CVS"), `town` (such as `'Saugus, MA 01906'`; leave out for Wakefield).
  - `say`: the one plain line. What they do and the town, under 95 letters. "Breakfast all day and lunch on North Avenue in Wakefield."
  - `about`: `['…', '…']`, one or two short paragraphs, two or three sentences in all. Only things you know are true. `ahead` changes the heading ("About …").
  - `lines`: the name in 1 to 3 short lines for the phone. All lines get the same size, so the longest one decides how big it can be. On a computer it runs on one line.
  - `fonts` [headline, text], `w` weight, `st` stretch (Archivo only), `ls` letter spacing, `lh`, `rad` (how round the corners are, 10 if you leave it out; 0 to 4 for a formal place, 16 or more for a soft one).
  - `bg`: four colors. The first is the page's own color (bar, first screen, About). The other three go behind the three things. `ink` is the lettering on them, `on` the lettering on an ink-colored button, `inks` an own [ink, on] for a color where the usual ink can't be read.
  - `kind` the piece, `hint` (1 to 3 words telling them to tap it: "Honk", "Squash it"), `opt` (settings for the piece), `beats` (three of `[[headline words], 'one or two short sentences']`: real services or facts a customer cares about, not steps of an animation).
  - `list`: what their list is called (Menu, Services, Prices, Classes). `hours`: `[['Mon Tue Wed', 'Monday to Wednesday', '9 to 5'], …]`, left out if nobody agrees on them. For places open early or late write AM and PM. `book: [button words, address, bar word]` only if they really have a booking page.
- **needs.mjs**: the buttons this owner asks about first. `h` headline over them, `main` the big one, `bar` its one short word for the bar, `do` exactly SIX more, `on` social icons. Buttons that aren't built show a short note, so write it for the owner: "They snap a picture of it and send it to you." Read the list B at the top and a few entries of similar shops. What makes THIS owner's phone ring? That goes first. Never two that do the same thing.
- **art.mjs**: their own things.
  - `logo: 1` (see-through background) or `'plate'` (a rectangle), file `art/<slug>/logo.webp`. It has to be readable at 40 px high in the bar. `art` + `says` shows another picture, such as their sign, in About.
  - `hero: ['file', 'what it shows', '50% 40%']`: their best wide photo on the first screen, with the piece in front of it. The last part says which spot must stay in view. Only a really good, sharp photo. No photo is better than a poor one.
  - `ring` and `stills`: the gallery photos, `[['file', 'what it shows'], …]`. Best first. Nothing gets cropped.
  - `menu` = `[[name, small note, price, photo number in ring], …]`, 4 to 10 rows. With three or more photos the rows become picture cards. `sections` for a whole menu in parts. `mhead` = its headline. `mine: 1` when the list is our sensible guess.
  - `front` = a photo of the place, next to the hours. `src` = one sentence that says where the logo and photos came from, if the automatic one would be wrong.

## Photos
Good photos do more for the page than anything else. Look at every one before you use it. Straighten, crop, and gently fix light and color; nothing more. Only pictures the business itself put out, listed as fine in the fact file. No recognizable faces, no kids, no readable plates, no reviewers' photos. Save as webp with PIL at quality 84, longest side at most 1400 for `hero`, 1100 for the rest, no metadata.
If only a tiny or blurry logo exists, redraw it cleanly with the same words, colors, shapes and lettering (SVG or canvas at 2x in the browser, then webp) and say "redrawn" in `src`. Don't invent a logo for a place that has none: the bar shows the name.

## Words
Plain, short, like a person talking. No "elevate", "seamless", "crafted", "passion", "experience", "your trusted". No exclamation marks unless it is their own slogan. Use ’ for apostrophes. No long dashes.
**True only.** Everything about the business must be in its fact file. No made-up prices, years, reviews, awards, staff, hours, results or claims such as "licensed", "best", "free". If the list of services is a sensible guess for that trade, set `mine: 1`. Obey the "must not say" part of the fact file. No star ratings.

## Colors and lettering
Colors come from their sign, logo or trade. Flat and clean, no gradients. Words need contrast 4.5 to 1 on every color (check.sh tells you). A lawyer or a dentist can be calm and formal; a pizza place can shout. Pick a headline lettering that fits the trade and isn't used by a page in the same line of work in the same town. Text fonts: Barlow, Karla, Archivo, Jost, Hanken Grotesk, Bricolage Grotesque, Rubik, Onest.

## The piece
**First look for one that exists** and fits (`used.mjs`), and recolor or reletter it with `opt`. Two places of the same kind in the same town never share one. Only build a new one when nothing fits, or when the business has something so much its own that everyone would remember it.
- `src/<kind>.js`: `export default (S, D) => { …build… return (dt, t, k) => { …every frame… } }`. Live, `k` is always 0: the piece sits there, moves a little by itself, and does ONE clear, fun thing when it's tapped. `k` = 1, 2, 3 are only for the three stills: three things worth seeing, one for each of `beats`. Add a new piece to KIND in main.js.
- Read `src/beef.js`, `src/mascot.js` and `src/kit.js` first. Chunky, detailed, readable at a glance at 200 px high.
- Put things in `S.R` (turns when dragged) or `S.T` (doesn't). `S.size` = how much must fit across, so a bigger number = a smaller piece. `S.tall` = height over width. `S.sway` = gentle rocking instead of full turns (good when it has a front), `S.idle` = turning speed, `S.tilt`. `S.tap = hit => {…}` answers the tap.
- `lit(S, …)` turns off tone mapping so colors stay bright. Real materials: `shiny`, `chrome`, `M`, painted textures with `paint`. Round the edges. A soft shadow with `blob`.
- `still` is true for people who turned motion off: everything must look finished then. Under about 150 draw calls and 250k triangles.

## Work order
1. Read the fact file and look at every picture in it.
2. Decide what a customer of this place wants in the first five seconds. Write `say`, the two main buttons, the six, the list and `about`.
3. Prepare the photos and the logo.
4. Pick the piece.
5. `bash look.sh <slug>`. Read the phone picture top to bottom as the owner would, then the computer one. Fix. Look again until you'd be proud to hand it over. What looks cheap? What's missing? Is anything untrue?
6. `bash check.sh <slug>` until `bad 0`.
7. Final message, for each page: what the main buttons are, which photos, which piece and what a tap does, and anything Sean should know or check. Plus any change to shared files (avoid it; if you must, only add).

## Getting finished pages in
1. `python3 ~/shop/merge.py <name>` for each workshop, one at a time. Read the lines that start with `!!`.
2. `bash ~/shop/finish.sh <slug> [<slug> <slug>]` builds, makes the pictures, runs the test, films the clip, and puts it all in `work/fronts/<slug>/`. `bad 0`.
3. Add the place to `work/fronts/cards.json`.
4. **Nothing goes online until Sean says yes.** The command chat publishes: it copies the pictures and the clip into Sean's site repo `joudrie.github.io` (`<slug>/`), runs `node tools/fronts/build.mjs $S`, and pushes `main`.
