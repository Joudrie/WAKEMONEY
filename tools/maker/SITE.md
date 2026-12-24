# One customer's website, in one file
Every website is a folder of its own (`~/sites/<slug>/`, later the customer's private repo). **Nothing about a customer ever goes in WAKEMONEY.**

```
<site>/
  answers.txt     what the owner said, pasted as is. The check compares the website with this file
  site.json       everything below: the facts, the words, which sections, which style. Plain data, no code
  photos/in/      the pictures as they came
  photos/         the pictures that are used, fixed and named (webp), made by engine/photo.py
  piece.js        only when the owner wants something that moves
  extra.css       only for this site, only when really needed
  engine/         a copy of tools/maker/engine made the day the site was started, so it always builds the same
  site/           the finished website. This folder is what goes online
  ASK.md          made by the build: what to ask the owner, and every guess they have to OK
  times.txt       when each step was run
  live.json live/ where it is online, and the zips to drop in by hand. Made by engine/live.mjs
```

Commands, all from inside `<site>/`:
| | |
|---|---|
| `node engine/build.mjs` | site.json → site/ |
| `node engine/look.mjs home services` | whole pages, phone and computer, in `shots/look.png` |
| `node engine/look.mjs piece 0,1,2,3` | the moving piece at each scroll step, in `shots/look.png` |
| `python3 engine/photo.py` | fixes everything in photos/in, says which are too small or blurry, and makes `shots/photos.jpg` |
| `node engine/check.mjs` | the one check. Ends with `0 bad` or a list of what to fix |
| `node engine/live.mjs` | online, off, back on, hand over (skill `site-live`) |

**Three things are kept apart, so any one can change without the others:** the facts and words (`site.json`), the working parts (`engine/parts`), and the look (`engine/styles/<name>`). Changing the style is one word in site.json.

## site.json
Plain facts, exactly as the owner gave them. Something they didn't say is left out, never made up. A sensible guess is allowed only where a `"guess": 1` can sit next to it, and the owner has to OK it. (Comments here are only to explain. The real file is plain JSON.)

```js
{
  "kind": "garage",                     // one of the names in engine/kinds.mjs. Fills in the pages, sections and buttons that are left out here
  "type": "body",                       // the smaller kind inside it (types in engine/kinds.mjs). Left out = worked out from the name
  "style": "classic",                   // a folder in engine/styles. Left out = the one that suits the kind
  "wants": { "book": 1, "quote": 1, "order": 0, "gallery": 1, "moving": 0 },   // the owner's yes and no taps. 0 takes a section off even if there's something to show

  "name": "Tony’s Garage", "full": "Tony’s Garage, Inc.",
  "at": "12 Lincoln Ave", "town": "Saugus", "state": "MA", "zip": "01906", "spot": "Next to the car wash",   // no "at" = they come to you
  "area": ["Saugus", "Lynn", "Melrose"],
  "phone": "(781) 555-0142", "text": "(781) 555-0143", "email": "tony@example.com",   // text = a number that gets texts
  "web": "https://www.tonysgarage.com",                              // the final address, when there is one
  "social": { "facebook": "https://…", "instagram": "https://…", "google": "https://…", "yelp": "https://…" },
  "license": ["Repair shop RS 1234"],
  "hours": { "mon": ["8:00-17:00"], "sat": ["8:00-12:00"], "sun": [], "wed": "appt" },   // 24 hour clock. [] = closed, "appt" = by appointment. Missing day = we don't know. Two stretches: ["11:00-14:00", "17:00-21:00"]
  "hoursNote": "Drop off any time, there’s a key slot",   // no hours, only this (“Visits are by appointment”) = the site says By appointment where the hours go
  "holidays": [{ "on": "2026-12-25", "name": "Christmas", "hours": [] }],   // shows two weeks before, and changes "Open now"
  "notice": { "say": "Closed for vacation July 1 to 7", "from": "2027-06-20", "until": "2027-07-07", "to": "contact" },   // strip across the top. Comes and goes by itself

  "colors": { "main": "#b3261e", "second": "#ffc21a" },              // the owner's colors. The style works out the rest and keeps every word readable
  "fonts": [],                          // [headline, text] to use other lettering than the style's own. The build sets it as wide as the style's, so it always fits
  "motif": "",                          // another trade pattern than the kind's (names in engine/motifs.mjs), "plain" for none
  "what": "Auto body shop",             // what goes in “… in Saugus”. Left out = from the kind
  "letters": "",                        // "large" = everything a size up, for places with older customers
  "styles": { "warm": { "home": { "photo": "door" } } },             // small changes that only count in one style
  "logo": { "file": "logo", "plate": 0 },                            // their own logo, never an invented one. plate = it's a rectangle, not a cut-out
  "piece": { "file": "piece.js", "what": "A tow truck that …", "hint": "Honk", "opt": {} },   // only when they want something that moves

  "home": { "head": ["Honest car repair", "in Saugus"], "say": "One or two plain sentences.", "photo": "bay", "parts": [ …sections, in order… ],
    "rows": [["First meeting, 45 minutes", "$150"]],                 // up to 2 extra lines on the first screen, next to the address and hours
    "google": "" },                                                  // the text under the name in Google, when it should be another one than "say"
  "first": "book",                      // the button customers need most
  "second": "call",
  "do": ["services", "directions", "hours"],                         // the other quick buttons
  "actions": { "book": { "label": "Book a time", "short": "Book", "url": "https://…" } },   // only to change one

  "list": [{ "name": "Brakes", "note": "", "cols": [], "items": [{ "name": "Front pads", "note": "Most cars", "price": "$180" }] }], "listAsOf": "Prices checked December 2026",
  "photos": [{ "file": "bay", "alt": "A Civic on the lift", "say": "New struts", "in": ["Suspension"], "focus": "50% 20%" }],   // focus = the spot that has to stay in when the photo is cut: from the left, from the top
  "beforeAfter": [{ "before": "dent-1", "after": "dent-2", "say": "Shopping cart, one afternoon" }],
  "book": { "with": "Square", "url": "https://…" },                  // no url: { "what": ["Oil change"], "lead": 1 } and they ask for a time by text or email
  "quote": { "ask": ["What car is it?", "What happened?"], "photos": 1, "url": "" },
  "order": { "with": "Toast", "url": "https://…" },                  // no url: { "how": "call" }
  "classes": [{ "name": "Ballet 1", "day": "mon", "from": "16:00", "to": "16:45", "who": "Ages 5 to 7", "price": "$18", "with": "Dana", "group": "Ballet" }], "classesUrl": "",
  "about": { "text": ["paragraph"], "photo": "shop" },
  "people": [{ "name": "Tony", "job": "Owner", "say": "", "photo": "tony" }],
  "faq": [["Do you take walk-ins?", "Yes, before noon."]],
  "said": [{ "say": "Fixed it same day.", "who": "Maria, Saugus" }], // only reviews the owner gave us to use
  "homes": [{ "at": "9 Elm St", "town": "Lynn", "price": "$599,000", "facts": "3 bed, 2 bath", "status": "For sale", "photo": "elm", "url": "" }],
  "docs": [{ "name": "New patient form", "file": "new-patient.pdf" }],

  "pages": [                            // left out = the pages for this kind. Home and the top and bottom of every page are made by themselves
    { "id": "services", "nav": "Services", "head": ["What we fix"], "say": "One plain sentence.", "photo": "", "parts": [["list", {}], ["faq", { "head": ["Good to know"] }]] }
  ],

  "ask": ["Do you do inspections?"],    // the owner's real decisions, most important first. The first 6 are on top of ASK.md, the rest under Later. Never on the website
  "asked": ["hours"],                   // questions the build adds by itself and that are answered already. It prints their names after every build
  "ok": { "24": "their phone line is 24 hours" },                    // a number or claim the check stopped at that is fine, and why
  "left": { "781-555-0199": "his own cell, he said not to post it" },   // something the owner gave us that is kept off the site, and why
  "gift": "https://…", "jobs": "https://…",                          // links, only when they have them
  "sample": 0,                          // 1 = a made-up business: says so at the bottom, and Google leaves it out
  "credit": 1                           // “Website by Sean Joudrie” in small print at the bottom
}
```

## Buttons (actions)
`call` `text` `email` `directions` `hours` `book` `quote` `order` `services` `menu` `prices` `photos` `classes` `about` `contact` `people` `faq` `area` `homes` `docs` `facebook` `instagram`. Each one goes where it really can: a phone call, a text, the owner's own booking or ordering page, or the page on this site that has it. One that can't go anywhere is left out by itself. There are no buttons that do nothing.

## Changes for one customer
`parts/<name>.mjs` (+ `.css`, `.js`) in the customer's own folder goes before the engine's section with that name, or adds a new one. `styles/<name>/` does the same with a whole style: copy it from `engine/styles` first. For a few lines, `extra.css` is enough: it comes last.

## Sections (parts)
`do` `list` `photos` `beforeafter` `book` `quote` `order` `classes` `hours` `find` `area` `about` `people` `faq` `said` `homes` `docs` `note` `piece` `html`

Every section takes plain data and can have `head: ["Two", "lines"]`, `say: "one sentence"`, `tone: "plain" | "tint" | "main" | "ink"` (which of the style's backgrounds). A section with nothing to show is left out by itself.
`list` on the home page can be short: `{ "only": ["Brakes"], "max": 6 }`, with a button to the whole list. `photos` too: `{ "max": 6 }`.

## A style
A folder `engine/styles/<name>/` with `style.mjs`, `style.css` and sometimes `client.js`. Chat 5 makes them (`tools/templates`, how: STYLE-BRIEF.md there). `bash tools/maker/styles.sh` copies the newest into `engine/`, together with the `base.css`, motifs, icons and lettering they stand on. Never change those copies here: what our engine adds is in `engine/box.css` and `engine/parts/*.css`.
```js
// style.mjs
export default {
  says: 'Formal and quiet. Law offices, good restaurants, old-school barbers', // one line for the picker
  fonts: ['Libre Caslon Condensed', 'Public Sans'], also: [],     // from engine/fonts
  colors: { main: '#143c33', second: '#dcab4a' },                 // when the owner has none
  use: { list: { form: 'board' }, hours: { tone: 'main' } },      // options it wants for a section. What site.json says for that section wins
  vars(site, c, C) { return { '--bg': '…' } },                    // works out the colors from the owner's two. C = engine/color.mjs
  header(site, h) {}, hero(site, h) {}, footer(site, h) {}, title(site, page, h) {}, // its own HTML. Left out = the standard ones in engine/frame.mjs
  parts: { list(site, o, h) {} },                                 // its own HTML for a section
  js: 1,                                                          // 1 = also has client.js: export default t => {…}, run after the sections
}
```
What counts, first to last: `base.css`, `box.css`, the colors from `vars`, the sections' css, `style.css`, the owner's own lettering, `extra.css`. After `vars` the build checks the words on every background and moves the words, never the owner's color, and says so in one line. An owner's color never stops the build.
Colors: `--bg` `--ink` (page), `--tint` (a light band), `--main` `--on` (their color and the words on it), `--second` `--on2`, `--line`, `--motif` (the trade pattern), and `--face` `--text` (lettering), `--w` (headline weight), `--ls` `--lh`, `--rad` (corners), `--pad` (page edges), `--gap` (between sections), `--max` (widest), `--h1` `--h2` (headline sizes).
Shared pieces: `.btn` `.btn.main` `.row` `.field` `.pick` `.part` `.part>header` `.tone-main` `.tone-tint` `.tone-ink` `.top` `.nav` `.burger` `.hero` `.piece` `.now` `.week` `.notice` `.foot` `.dock` (the bar at the bottom of a phone).
The moving piece goes where the style prints `h.piece()`. It shows a still picture first, takes at most a third of a phone's screen, and everything has to look finished without it.

## How a section is made
`engine/parts/<name>.mjs`
```js
export default { js: 1,                       // 1 = also has engine/client/<name>.js
  html(site, o, h) { return '…' } }           // what goes inside the section. '' = nothing to show, leave the section out
```
The build wraps it: `<section class="part p-list tone-plain" id="list" data-part="list">` (+ `as-<form>`) + `<header>` with the headline and `.say` + this. Its own style is `engine/parts/<name>.css` (only sent when used). Its script is `engine/client/<name>.js`: `export default (el, data, t) => {…}`, run once for every such section, and for every `data-use="<name>"` box a style put the section in.
Helpers in `h`: `esc(text)` · `head(lines, tag, cls)` a headline · `pic(name, { alt, sizes, cls, eager, focus })` a real `<img>`, throws when the picture is missing · `shape(name)` wide, tall or square · `tone(name)` its color · `icon(name)` · `act(id, { cls, label, icon, short })` a finished `<a>` for a button, or '' (icon 0 = none) · `href(id)` where it goes, or '' · `label(id)` `short(id)` · `page(id)` link to a page, or '' · `here()` this page · `on(section)` is it on this page · `has(section)` is it anywhere · `kind` (`kind.list` = menu, prices or services) · `tel(number)` `sms(number, words)` `mail(words, subject)` · `place()` · `file(name)` `bytes(name)` something in docs/ · `data(object)` hands it to the script · `uid()` · `time('17:00')` → `5` / `5:30` / `noon` · `span(hours)` `hoursText(day)` · `week()` days with the same hours together · `openNow()` · `and(list)` · `wants(id)` · `nav()` `name()` `piece()`.
In the script `t` has: `$` `$$` `still` (motion turned off) `now()` the time in Massachusetts · `open(at)` → `{ on, until }` or `{ on: false, next }` · `hoursOn(date)` `mins` `clock` `iso` `plus` `DAYS` `LONG` `esc` · `toast(words)` · `dialog(html)` · `send({ to, words, subject })` opens a text, or an email, or offers to copy it on a computer. `engine/client/every.js` runs on every page and keeps `[data-open]`, today in the hours, the notice and the holidays right.
Smallest text is 16px. Everything you tap is at least 48px high. Layouts switch at `min-width: 900px`.

## Marks the check looks for
`data-fact="phone|hours|price|address|email"` on the thing that shows it, `data-guess` on a guess (taken out of the finished page, kept in ASK.md), `data-part` on every section, `data-live` on anything worked out from today's date or in the browser (open now, day pickers, totals), so it isn't held against the answers. No page may contain: sample, lorem, placeholder, TODO, undefined, NaN, [object, “coming soon”.
