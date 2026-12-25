# How a front page is made
You make a sample website for a small business near Boston. Sean Joudrie shows it to the owner on a phone: "I already made your front page". **The website is the sundae, the moving piece is the cherry.** An owner cares about customers seeing the menu or prices, booking, calling, finding the hours. In five seconds it has to say "that's my place, and it looks expensive".

It's made with the same engine and the same five styles as the real websites (`tools/maker`, `tools/templates`). So when the owner says yes, the sample is already the start.

LOOK FIRST at `work/fronts/five-styles.jpg`. That is the bar.

## Get ready, once per computer
`bash tools/shop/setup.sh && bash tools/fronts/engine.sh`. The first makes `~/shop` (tools, facts, pictures), the second `~/fronts` (engine, styles, finished pages). `engine.sh` uses the versions named in `tools/fronts/engine.txt`, so every page keeps looking the way it was checked. `FRESH=1 bash tools/fronts/engine.sh` gets the newest; then look at all pages again.

## One place is one file: `tools/fronts/sites/<slug>.json`
All the fields are explained in `~/fronts/src/maker/tools/maker/SITE.md`. Copy the shape of two finished ones: `primp-salon.json` and `howes-towing.json`. Photos and the logo go in `tools/fronts/art/<slug>/` (webp, 1200 to 1600 wide for the big one, under 250 KB each). What only samples have:
- `actions.<id>` with `"soon": "one short sentence"`: a button that isn't built yet. A tap shows the sentence ("People will pick a time here"). Buttons that can really work (call, directions, their own booking page) do.
- `"logo": { "file": "logo", "big": 1 }`: the logo says the name, so it is the headline and the name isn't written again. `"card"` puts it on a white card, `"dark"` on their main color. Use it whenever the logo is sharp and says the name.
- `piece.on: 1`, by itself when there's a home photo: their photo big, the moving piece small on it in a circle. `piece.on: 0`: the piece is the picture. Right when no photo is good.
- `notes`: ours. `notes.src` = one sentence at the bottom about where something came from ("The logo is redrawn from your sign").
- `sites/<slug>.css`: a few lines for this place only. Last resort.

## The commands (from `tools/fronts`)
| | |
|---|---|
| `node page.mjs <slug> …` | builds it into `~/fronts/out/<slug>/` |
| `bash ~/fronts/engine/slot.sh node see.js x.png <slug> …` | the first phone screens. `--full` the whole page, `--desk` a computer, `--k 1` with the piece moving, `<slug>/menu` another page |
| `bash check.sh <slug> …` | phone and computer, every tap, every fact. Must end with `0 bad` |
| `bash ~/fronts/engine/slot.sh node show.js <slug> …` | the texted picture, the piece by itself and the 10 second clip, in `work/fronts/<slug>/`. About 40 seconds each |

## What makes it good
1. **First phone screen**: name big and breaking well, what they do and the town, their best photo not cropped badly, open now or the hours, the phone, and the button this owner's customers need most. No empty box, nothing touching or covered.
2. **`what`** is the plain word for the place: "Italian restaurant", "Concrete cutting", "Bowling alley".
3. **Six quick buttons** (`do`): what customers of this place ask for. No doubles. Labels fit in two lines.
4. **Read every line on every page.** The engine fills in lines for the kind of business ("Who's cooking"). Change or remove what isn't true here.
5. **Style**: `classic` formal and quiet, `clean` the job right on the first screen, `bold` like the side of a truck, `warm` a shopfront with an OPEN sign, `photo` a wall of pictures (six good ones or more). Two of the same trade in the same town never look alike.
6. **Colors** from their logo, sign or shop.
7. **Photos** do more than anything else. Best first, straight, sharp. Only ones the business itself put out. No faces, no kids, no readable plates, no reviewers' photos. Crop so the shop or its sign can be read (`"focus": "50% 40%"`), and keep the moving piece off signs, faces and words. No good photo is better than a poor one: then the piece is the picture.
8. **Logo**: readable, never stretched, never invented. Tiny or blurry: redraw it with the same words, colors and shapes, and say so in `notes.src`.

## Words
Plain, short, like a person talking. No exclamation marks, no long dashes, no "elevate", "nestled", "passion". `home.say` is one or two plain sentences with the town.
**True only.** Everything comes from the fact file. No made-up price, year, review, award, staff, hours or claim such as "licensed", "best", "free", "family owned". Prices only if they published them, and every line in a list makes sense alone ("Full highlights, with a cut").
A home address, or one you're not sure about, stays off: leave `at` out and give `area`.

## The piece
`piece: { "use": "<kind>", "hint": "Two words", "what": "what it shows", "opt": {…} }`. The kinds are the files in `tools/fronts/src/`. Open the file to see which `opt` it reads, recolor it, put their name on it. If it can't, teach it an `opt` with the old look as the default. Two places of the same kind in the same town never share one. **Never a tooth on a dentist’s page**, not moving, not in a logo we drew, not as an icon: an old state law bans tooth pictures on dentists’ signs and printed ads, and nobody could say if websites count. Use `toothbrush` (their name on the handle: `opt.words`, `brush`, `letters`, `stripe`). A new one only when nothing fits: read `src/beef.js` and `src/kit.js` first; `S.tap` answers a tap, `S.size` how much fits across, `S.tall` height over width, everything looks finished when nothing moves. Nothing fits and there's no time: leave it out. The page has to stand without it.

## Getting it online
**Nothing goes online until Sean says yes.** Then, with Sean's site repo `joudrie.github.io` next to this one and nobody else publishing:
1. `bash tools/fronts/engine.sh`
2. `node tools/fronts/page.mjs <slug …|all> --out ../joudrie.github.io`. Same web address as before, `joudrie.github.io/<slug>/`. It replaces the folder.
3. Copy `work/fronts/<slug>/` (preview.jpg, look.webp, clip.mp4) into `joudrie.github.io/<slug>/`.
4. Look at a few, then commit and push that repo. Open one real address on a phone.
