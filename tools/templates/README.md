# Website templates
Any kind of business, in any of five styles, from one settings file. **Changing the style is one word.**

```
node engine/build.mjs sites/garage.json ~/out/garage --photos photos/garage               # the whole website, ready to put online
node engine/build.mjs sites/garage.json ~/out/garage --photos photos/garage --style bold  # the same website in another style
node all.mjs                                                                              # every kind in every style into docs/templates, plus the page to flip through them
```
Needs `esbuild` (`bash tools/shop/setup.sh` gets it) and Python with Pillow.

| Style | Who it's for |
|---|---|
| `classic` | Formal and quiet, like a brass plate by the door. Lawyers, nice restaurants |
| `clean` | The first screen does the job: book, order or ask for a price. Dentists, salons, takeout |
| `bold` | The side of a truck. Garages, gyms, trades |
| `warm` | The page is the shopfront, with a live OPEN sign. Bakeries, groomers, daycares |
| `photo` | A wall of their pictures with the facts set into it. Needs 6 good photos |

## The settings file
The format is chat 1's: `tools/maker/SITE.md`, every field explained. `sites/` has a finished example for each kind. Only the name, kind, style, phone and town are needed. Everything left out is filled in from the kind (`engine/kinds.mjs`), and a section with nothing to show isn't there.

**The owner's yes and no** goes in `wants`: `{ "book": 1, "order": 0, "quote": 1, "gallery": 1, "reviews": 0, "moving": 0 }`. A 0 takes it off every page, and the buttons to it go too. Any section name works: `"faq": 0`.

On top of chat 1's format:
| Field | |
|---|---|
| `"colors": { "main", "second" }` | the owner's two colors. Everything else is worked out from them and stays readable |
| `"colors": "navy"` | or one of the eight ready-made sets in `engine/colors.json`: navy, brick, forest, teal, plum, rose, sun, charcoal |
| `"styles": { "bold": { "colors": … } }` | a change for one style only |
| `"motif"` | another pattern than the trade's own, a name from `engine/motifs.mjs` |
| `"gift"`, `"jobs"` | links to gift cards and jobs, shown at the bottom |
| `"order": { "how": "text" }` | customers pick from the menu and it writes the order as a text message. No account needed. `"url"` sends them to Toast or Square instead |
| `"book"`, `"quote"` without `url` | the same: it writes the text message. With `url` it goes to what they already use |
| `"notice"` without dates | a strip that's always there: "Taking new patients" |
| `"piece": { "use": "pizza" }` with `wants.moving: 1` | something that moves on the first screen. The names are in `engine/pieces.json`. Every page is finished without one |
| `"sample": 1` | says at the bottom that the business is made up, and keeps it out of Google. Take it out for a real one |

## What's where
| | |
|---|---|
| `engine/build.mjs` | makes the pages. The `h` helpers are at the top |
| `engine/kinds.mjs` | the 22 kinds: buttons, pages, order of the home page |
| `engine/parts/`, `engine/client/` | the sections, and what makes them work |
| `engine/base.css`, `engine/styles/<name>/` | the look. A style is one folder, see `STYLE-BRIEF.md` |
| `engine/font.mjs`, `engine/icons.sh` | get another lettering (Google Fonts) or icon (Lucide) |
| `sites/`, `photos/`, `files/` | the samples. Where each photo came from is in `photos/CREDITS.md` |
| `picker/` | the page to flip through |

## Checks
`node all.mjs ~/out`, then:
| | |
|---|---|
| `node check.js ~/out all all 0/8` … `7/8` | every page on a phone and a computer: too wide, tiny text, small buttons, colors nobody can read, dead links, weight |
| `node do.test.js ~/out` | taps everything: books, orders, asks for a price, opens photos, checks open or closed on different days |
| `node slow.js ~/out barber/bold gym/warm` | how fast a front page opens on a slow phone and a slow connection. Eight tried on Dec 24, 2026: 1.0 to 1.8 seconds |
| `node moves.test.js ~/out` | the moving piece shows up for every kind |
| `node grid.js out.jpg ~/out barber,gym bold,warm` | first screens next to each other |
| `node look.js out.png ~/out barber/bold gym/warm/classes.html` | whole pages |
Start each through `bash slot.sh …` so there are never more than three browsers.

## Before a real customer gets one
- Take out `sample`, and every line in the example that isn't theirs: prices, promises, "insured", license numbers, rules about permits or deposits. They're made up or from memory.
- `-worn` photos are only to show the before and after slider. Never use one for a real place.
- Swap the photos for the owner's own. The free ones are allowed, but people can tell.
