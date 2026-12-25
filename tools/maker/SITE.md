# One customer's website, in one file
Every website is its own folder (`~/sites/<slug>/`, later the customer's private repo). **Nothing about a customer ever goes in WAKEMONEY.**

| In the folder | |
|---|---|
| `answers.txt` | what the owner said, as is. The check compares the website with it |
| `site.json` | everything below, plain data |
| `photos/in/` `photos/` | pictures as they came, and the ones that are used (webp), made by engine/photo.py |
| `piece.js` `extra.css` `parts/` | only when really needed |
| `engine/` | a copy of tools/maker/engine from the day the site was started |
| `site/` | the finished website. This folder goes online |
| `ASK.md` `times.txt` `live.json` `live/` | what to ask the owner, when each step ran, where it is online and the zips |

| From inside the folder | |
|---|---|
| `node engine/build.mjs` | site.json → site/. `--quick` = no new pictures (sharing, icon, piece), a second. Once without before you hand over |
| `node engine/look.mjs home services` | whole pages, phone and computer, in `shots/look.png` (`before.png` = the one before). `home --first` = the first screen in five sizes. `--at "Mon 10:00"` or `"2026-12-25 10:00"` = as if it were then. `--tap "Book a time" "Your name=Rosa"` = after a tap, or filled in. `piece 0,1,2,3` = the moving piece at each scroll step. `--help` = the rest |
| `python3 engine/photo.py` | fixes photos/in, says what's too small or blurry, makes `shots/photos.jpg` and `photos/look.txt`: fill in a line per photo |
| `node engine/check.mjs` | the one check. Ends with `0 bad` or what to fix |
| `node engine/live.mjs` | online, off, back on, hand over (skill `site-live`) |

## site.json
Facts exactly as the owner gave them. What they didn't say is left out. A guess only with `"guess": 1`, and the owner has to OK it. No comments in the real file. The build names fields it doesn't know.

**What every site needs:**
```js
{
  "kind": "garage", "style": "classic",          // names in engine/kinds.mjs and engine/styles. The kind fills in pages, sections and buttons you leave out
  "name": "Tony’s Garage",                       // what's on the sign, short: it's the big lettering
  "at": "12 Lincoln Ave", "town": "Saugus", "state": "MA", "zip": "01906",      // no "at" = they come to you, then "area" matters
  "area": ["Saugus", "Lynn"],
  "phone": "(781) 555-0142", "text": "(781) 555-0143", "email": "tony@example.com",   // text = a number that gets texts
  "hours": { "mon": ["8:00-17:00"], "thu": ["11:00-14:00", "17:00-21:00"], "sat": "appt", "sun": [] },   // [] = closed, "appt" = by appointment. A day nobody mentioned: leave it out, then it's nowhere and ASK.md asks
  "license": ["Repair shop RS 1234"],
  "colors": { "main": "#b3261e", "second": "#ffc21a" },
  "home": { "head": ["Honest car repair", "in Saugus"], "say": "One or two plain sentences.", "photo": "bay", "parts": [["list", { "max": 4 }], ["photos", {}]] },
  "first": "book", "second": "call",             // the two buttons on the first screen
  "list": [{ "name": "Brakes", "items": [{ "name": "Front pads", "note": "Most cars", "price": "$180" }] }],
  "photos": [{ "file": "bay", "alt": "A Civic on the lift", "say": "New struts" }],
  "pages": [{ "id": "services", "nav": "Services", "head": ["What we fix"], "say": "One plain sentence.", "photo": "", "parts": [["list", {}], ["faq", {}]] }],   // left out = the pages for this kind. Only a photo or a sentence is enough. Home, top and bottom make themselves
  "ask": ["Do you do inspections?"]              // the owner's real decisions, most important first. 6 on top of ASK.md, the rest under Later
}
```
**All the others, only when there is something to say:**
| Who and where | |
|---|---|
| `type` | the smaller kind (types in engine/kinds.mjs). Left out = from the name |
| `full` | the whole name for Google, the footer and the small print. Over about 25 letters belongs here |
| `voice: "I"` | works alone: our own sentences say I, me and my. The owner's words never change |
| `what` | what goes in “… in Saugus”, “Auto body shop” |
| `spot` | how to find the door: stairs, side door. Its first sentence (under 60 letters) is on the first screen |
| `phones` | `[{ number, label: "Northgate Towing", say: "Need a tow?" }]` other numbers and whose. With a label = a button |
| `web` `social` | the final address. `{ facebook, instagram, google, yelp }` |
| `license` | at the bottom of every page. The owner's name where the law wants one too: “Dr. Rosa Vance, owner”. One without a long number (“Master electrician since 2006”) is on the first screen too |
| `speaks` | `[{ "say": "Teodora fala português.", "lang": "pt" }]` under the first screen, on contact and at the bottom. Only in the owner's words, or with `"guess": 1` |

| When | |
|---|---|
| `come` | when people can come, if that isn't all day: `{ "label": "Drop off", "hours": "8:00-9:30", "after": "Pick up until 4" }`. `hours` can be a list or per day (`{ "tue": "8:00-9:30" }`). The sign and the table say both. Booking offers only these times. `hours` stays when the door is open |
| `hoursNote` | “There’s a key slot”. Only this and no hours: its first sentence (up to 64 letters) is the headline there |
| `holidays` | `[{ "on": "2026-12-25", "name": "Christmas", "hours": [] }, { "on": "2027-02-14", "until": "2027-02-16", "hours": [] }]`. `name` = the reason, only if they gave one, else it says when they open again. Days in a row are one line. `hours` for a short day. It's at the top by itself, several days two weeks before, one day a week before. Other words there: `say: "Classes start back Monday, January 4."`. `"12-25"` = every year, only December 25, January 1, July 4. A big holiday that isn't here: “hours may be different”, and ASK.md asks |
| `break` | `"12:00-13:00"` or per day: open, nobody picks up, and it says so next to Call. Really closed for lunch = two stretches |
| `kitchen` | `15` minutes before closing, `"21:45"` or per day. |
| `notice` | `{ say, from, until, to: "contact" }` a line at the top that comes and goes by itself. More = a list. `to: "quote#Plowing"` (any button too) opens the form with that one picked |

| Look | |
|---|---|
| `colors` | `third` only when they named three. Or a set: `"navy"` (navy brick forest teal plum rose sun charcoal), `{ "set": "navy", "second": "#f2b705" }`. `"ours": 1` = they left the look to us: ASK.md says what we chose and asks OK |
| `vars` | any other color of the style, `{ "bg": "#fff8ee" }` (names under A style) |
| `fonts` | `[headline, text]` or `{ head, title, text, name }` (title = only the headings, name = only the business name). Any Google font: `node engine/font.mjs "Lobster" "wght@400"`, then its name works |
| `motif` | another trade pattern (engine/motifs.mjs), `"plain"` = none |
| `letters: "large"` | everything a size up, for older customers. `{ caps: 0 }` = no all capitals in bold, `line` = color of the line around the letters |
| `styles` | `{ "warm": { "home": { "photo": "door" } } }` changes for one style only |
| `logo` | `{ file, plate: 1 }` their own, never invented. plate = a rectangle, not a cut-out. Small words under the drawing: cut out the drawing, `{ "mark": "logo-drawing" }`, and the name is real letters. `named: 1` = it says the whole name already |
| `piece` | `{ file: "piece.js", what: "A tow truck that …", hint: "Honk", opt: {}, big: 1 }` only when they want something that moves. With a home.photo it sits small in its corner, `big` = in place of the photo. `ride: 0` in the section = it doesn't ride along between the lines. A moving logo is drawn exactly like theirs or not at all, and never bigger than a real photo of the same thing |
| `season` | see Seasonal looks |

| First screen | |
|---|---|
| `home.rows` | `[["First meeting, 45 minutes", "$150"]]` or `{ name, price, to: "contact" }` (a page, `page#section`, an address, `0` = only to read), up to 2 lines by the address and hours. Both halves together at most 30 letters, or it's two lines on a phone. A price only with a $ in it |
| `home.google` | the text under the name in Google, if not `say` |
| `hero.above` | one short line, or a list of two, by home’s call button. A page: `above` |
| `dock` | the bar at the bottom of a phone after `first`, `["prices", "directions", "call"]` |
| `do` | the other quick buttons |
| `actions` | `{ "book": { label, short, url, icon: "truck" } }` only to change one. short = up to 10 letters, left out it's made from the label |
| `wants` | the owner's yes and no: `{ "book": 1, "order": 0 }`. 0 takes off that section only, and the build says what went |

| What they have | |
|---|---|
| `list` | also `cols: ["Small", "Large"]` with `price: ["$9", "$14"]` (`""` = not in that size, `["", "Call us"]` = only in the second), a group's `note`, `photo` in an item, `only: "North Reading only"`. For ordering, on a line or a group: `extra: 1` or `0` (goes on the other things in the group, `["Pizza"]` = on that group), `pick: ["Hot", "Mild"]` or `0`, `order: 0` = can't be ordered. A price can be words: “Call us” calls on a phone. No price next to ones that have one says “Ask us”, and ASK.md asks |
| `listAsOf` | “Prices checked December 2026”, only when the owner said it |
| `photos` | also `in: ["Suspension"]` (groups), `focus: "50% 20%"` (what stays in when it's cut: from the left, from the top), `hide: 1` (not in the photo sections), `small: 1` (at most half the row, after the sharp ones. By itself under 640 pixels, or “no” in `look.txt`). **Take one off:** delete its line here and its name wherever else it is (`home.photo`, a page, `about`, an item …). A file no line names never goes online |
| `beforeAfter` | `[{ before, after, say }]` |
| `book` `quote` `order` | `{ "with": "Square", "url": "https://…" }` = their own page |
| `declines` | `["Divorce", { name, note }]` or `{ items, text }`: what they don't do. Also in the email box |
| `classes` | `[{ name, day: "mon", from: "16:00", to: "16:45", who: "Ages 5 to 7", price, with: "Dana", group: "Ballet" }]`, `ages: [5, 7]` only when `who` doesn't say it. “11 and up” ends at 17 in the form, unless it says grownups or `ages: [11, 99]`. `classesUrl` = one sign up page |
| `about` | `{ text: ["paragraph"], photo, caption, sign }` |
| `people` | `[{ name, job, say, photo }]` |
| `insurance` | `{ takes: ["MetLife"], some: [["MassHealth", "Kids only"]], no: [], else: ["Anything else", "Call and we’ll look it up"] }` only plans they named |
| `faq` `said` | `[["Question?", "Answer."]]`. `[{ say, who }]` only reviews the owner gave us |
| `homes` `docs` | `[{ at, town, price, facts, status: "For sale", photo, url }]`. `[{ name, file, url, say }]`, files in `docs/` |
| `gift` `jobs` | links, only when they have them |

| For us | |
|---|---|
| `asked` | `["hours"]` questions the build adds by itself that are answered. |
| `ok` | `{ "24": "their phone line is 24 hours" }` a number or claim the check stopped at that is fine, and why |
| `left` | `{ "781-555-0199": "his own cell" }` what they gave us that stays off the site, and why |
| `sample: 1` | a made-up business: says so at the bottom, Google leaves it out. `"answers"` = a real shop, made-up answers |
| `credit: 0` | without “Website by Sean Joudrie” at the bottom |

## Buttons (actions)
`call` `text` `email` `directions` `hours` `book` `quote` `order` `services` `menu` `prices` `photos` `classes` `about` `contact` `people` `faq` `area` `homes` `docs` `facebook` `instagram`. Each goes where it really can. One that can't is left out. The id of one of your own pages is a button too (`"second": "new"`). One page, one name: button, menu and title say the same.

## Seasonal looks
```jsonc
"season": [{ "look": "christmas", "from": "2026-12-01", "until": "2026-12-27" },
           { "look": "sale", "from": "2027-03-05", "until": "2027-03-07", "say": "20% off all color, Friday to Sunday", "to": "book" }]
```
Looks: `christmas` `newyear` `valentines` `spring` `july4` `summer` `fall` `halloween` `sale`. The second color, a line across the top, two small drawings.
- No `from` and `until` = the usual dates, every year. `12-01` = every year too.
- `say` = the line. Left out, a plain greeting. **A sale without the owner's own words and dates stays off.** `to` = a page, a button or an https address.
- `quiet` 1 = only the line, the trim and a hint of color (lawyers, dentists, clinics, accountants by themselves), 0 = everything.
- Any day: `?look=christmas`, `?look=none`.

Many sites at once, from WAKEMONEY (only `season` changes, never uploads):
```
node tools/maker/season.mjs christmas --from 2026-12-01 --until 2026-12-27 ~/sites/*
node tools/maker/season.mjs --year ~/sites/*              spring, summer, Halloween (or fall), Christmas
node tools/maker/season.mjs --off christmas ~/sites/*     takes it out again
```
`--plan` = only customers on the year-round plan (`plan` in live.json, `node engine/live.mjs paid "…" --plan "year-round, $10 a month"`). `--year` keeps the looks a site has and fills up to four, `--year spring,july4,fall,christmas` = these.

## Sections (parts)
`list` `pick` `declines` `facts` `feature` `photos` `beforeafter` `book` `quote` `order` `classes` `hours` `find` `area` `about` `people` `faq` `said` `homes` `docs` `insurance` `note` `do` `html`.

A section is `["name", { options }]`. All can have `head: ["Two", "lines"]`, `say: "one sentence"`, `tone: "plain" | "tint" | "main" | "ink"`, `id` (its spot, for a link), `quiet: 1` = small, for what few people need. Nothing to show = left out. The section wins over site.json.

**Only some of the time**, on a section, a line in `home.rows` (`{ name, price, … }`) or a button in `actions` (not the `first`): `from` and `until` (“2026-12-01”, or “12-01” every year). `when: "open"` = only while somebody picks up, `"before 10:00"` = that, and before 10. `else: "other words"` = what it says the rest of the time.

**What a button is about** goes along: “Ask about a wall” opens the form with “Patio, wall or walkway” picked. `for: "Guardianship"` on a section says it outright.

| | |
|---|---|
| `list` | `only: ["Pizza"]` or `{ "Pizza": 6, "Subs": ["Italian"] }`, `max: 6` = six of each group, `more` = that button's words, `index: 1` = the group names as links, `cards: 1` = picture cards (2 to 9 things), `as: "board"` = a departures board (words up to 16 letters). A line is a link when it has its own page (same name, or `to: "page"` on it) or the quote form has that job and is a first button or on the page. Else plain. A page that ends with the list gets the two first buttons. “from $45” needs its note |
| `pick` | “Which one is yours?”: tap a size, see its price. All from `list`: `only: ["By size"]`, `draw: "dogs"` or `"cars"` (goes by the names) or `{ "Medium": "dog-medium" }`, `act`, `label` |
| `declines` | `items`, `text`, `act` = a button under it, `label` |
| `facts` | `items`: `"A fact"` or `{ name, say }`, with a button like `feature`. `to: "Brakes"` (a group, a page or `page#spot`) = the whole line is a link. `steps: 1` = numbered, `"line"` = stops on a line. `more: ["about", "Words"]` |
| `feature` | one thing by itself: a `photo` (or none) next to the headline, `price: "$60 a storm"`, `text`, `caption` and one button: `act` (or a page), `words` (a text that starts like this), `tel` or `url`, with `label`. `flip: 1` = photo on the right |
| `photos` | `only: ["bay"]`, `max`, `more` (the button to the rest, by itself). |
| `beforeafter` | a slider. `max` |
| `book` | Asks for a time, never says booked. `book`: `what: ["Haircut", ["Skin fade", "$32"], ["Full groom", "$80", 180]]` (180 = minutes it takes, `min` = for all of them), `ask`, `lead` (days ahead), `step` (minutes between times), `label`, `how`, `photo` |
| `quote` | Writes a text or email that asks for a price. `quote`: `what` + `whatAsk` (jobs to pick from, more than one; `one: 1` = only one), `ask: ["What car is it?", { ask: "Does it run?", pick: ["Yes", "No"] }, { ask: "Anything else?", long: 1 }]`, `photos: 1`, `label`, `how`, `photo`. |
| … first words | “Can I get a price?”, or “Can you come look?” when they charge to come or it depends. `opening` = the owner's own. `about: "catering"` = what the price is for |
| … an answer that needs something | `then: { "No": { "say": "Call Northgate Towing, tell them Lorne sent you.", "call": "(781) 555-0132" } }` next to `pick` (or in `quote`, for `what`) |
| … not for them | `{ name: "Solar", no: 1 }` in `what` (or `no: "Words"`) |
| … days | “What day?” is a date, never one they're closed (`anyDay: 1` = those too). `notice: 2` = days ahead |
| … town | “What town are you in?” has to be filled in, says “We work in …” from `area`, and “Send it anyway?” to another town. A choice with `only: "North Reading"`: “We only plow in North Reading”, or its `then` |
| … `before` | a line over the form and in the email box (“Please, no details yet”) |
| … pictures | nobody said the phone gets texts: “Have pictures? Call…”. It does: `"text": "same"` |
| `quote`, `type: "ask"` | "Get back to me", nothing about prices, keeps nothing. `words` (its first sentence), `need: "phone"` or `"email"` = only that one counts, `message: 1` or its label. Section: `pick: 1` or `"Guardianship"` = that one is picked |
| `quote`, `type: "try"` | A class to try: pick an age, see what fits. From `classes` (`try: 0` = without it, `1` = free though it has a price), or `what: ["Toddler room", { name, ages: [1, 2], say }]`. `whatAsk`, `words`, `message`, `label`, `how`, `photo` |
| `order` | `how: "text"` = pick from the menu and it writes a text, `"call"` = the same to read on the phone. With a `url`: a button to their page. `toppings: ["Pepperoni"]` (else the ones the menu names, ASK.md asks), `ready` = minutes until the first pickup (15), `last` = the last pickup, minutes before closing, `"20:30"` or per day (else `kitchen`), `days` = how far ahead (7), `pay: 0` = without “You pay when you pick it up” (`1` = also with call), or their words, `note` = a line under the button, `only`, `label`. Never takes a card or sells alcohol |
| `classes` | `group: "Ballet"`. A class with a `note` or `ask: 1` says Call first, `drop: 1` “Drop in”, `url` = its own page |
| `hours` `find` | hours, address, phone, directions. find = without the hours. `photo` |
| `area` | only towns they go to. `ask: "Not on the list? Call me."` = the owner's words, with a button. One they don't go to: `left: { "Lawrence": "too far" }`, on no page, and the form says so |
| `about` | `max: 2` + `more` = a short one. A button like `feature` |
| `people` `faq` `said` | `max`. faq also `items` |
| `homes` `docs` | homes: `status: "For sale"`, `max`, `more` |
| `insurance` | a line per plan. `act`, `label` |
| `note` | one big `line`, `say` under it and a button: `act`, never to the page they're on |
| `do` | `do: ["call", "hours"]` |
| `html` | `html: "<p>…"` or `file` |

Only a phone number: the words are on the page and the button calls. `beside` (next to `book` and `quote` on a computer): `"hours"`, `"bay"` = that photo, `0` = nothing, left out = it picks.

## Changes for one customer
`parts/<name>.mjs` (+ `.css`, `.js`) in the customer's folder goes before ours with that name, or adds one. `client/<name>.js` = its script. Ours keeps both unless you bring one (an empty file = none). `styles/<name>/` = a whole style, copied from `engine/styles`. A few lines: `extra.css`, it comes last.
```js
// parts/plates.mjs, then ["plates", { "line": "…" }] in a page. Look: parts/plates.css (colors only as var(--main) …). Script: js: 1
import list from '../engine/parts/list.mjs';     // ours inside it: list.html(site, options, h)
export default { html(site, o, h) { return `<p class="big">${h.esc(o.line)}</p>${h.pic(o.photo)}<div class="row">${h.act('call', { cls: 'btn main' })}</div>`; } };
```
Words through `h.esc`, pictures `h.pic`, buttons `h.act` (a page's id works too). `head`, `say` and the section around it come from the build: don't print them again. Its own background in `parts/<name>.css` (`.p-plates{background:#17306b}`): the words get the color that reads best. Forms: `ends()` `field()` `picks()` from `engine/parts/send.mjs`, `finish()` from `engine/client/send.js`. **A child's full name, or age with a class or street, never goes on a site.**

## A style
`bold` a headline that fills the screen: garages, trades. `classic` a sign on a dark wall: lawyers, barbers, old restaurants. `clean` white, the form right there: home trades, clinics, offices. `photo` only with good photos of their own. `warm` a drawn shop with an awning and an open sign, only for places people walk into.
A folder `engine/styles/<name>/`: `style.mjs`, `style.css`, sometimes `client.js`. Chat 5 makes them on their own branch, `bash tools/maker/styles.sh` copies them in. Never change those copies, use `engine/fixes.css` or `engine/parts/*.css`.
```js
export default {
  says: 'Formal and quiet. Law offices, good restaurants',        // for the picker
  fonts: ['Libre Caslon Condensed', 'Public Sans'], also: [],     // from engine/fonts
  colors: { main: '#143c33', second: '#dcab4a' },                 // when the owner has none
  use: { list: { form: 'board' }, hours: { tone: 'main' } },      // options for a section. site.json wins
  vars(site, c, C) { return { '--bg': '…' } },                    // the colors, from the owner's two. C = engine/color.mjs
  header(site, h) {}, hero(site, h) {}, footer(site, h) {}, title(site, page, h) {}, // left out = engine/frame.mjs
  parts: { list(site, o, h) {} }, js: 1 }                         // its own HTML for a section. client.js: export default t => {…}
```
Order: `base.css`, `box.css`, colors, sections, `style.css`, `fixes.css`, their own sections, lettering, `extra.css`. The build fixes words that don't read on their background, never the owner's color.
Colors: `--bg` `--ink` `--tint` `--main` `--on` `--second` `--on2` `--line` `--motif`. Letters: `--face` `--text` `--w` `--ls` `--lh` `--h1` `--h2`. Room: `--rad` `--pad` `--gap` `--max`.
Shared: `.btn` `.btn.main` `.row` `.field` `.pick` `.part` `.part>header` `.tone-main` `.tone-tint` `.tone-ink` `.top` `.nav` `.burger` `.hero` `.piece` `.now` `.week` `.notice` `.foot` `.dock` (phone) `.tbar` (the slim bar on a computer).
The piece goes where the style prints `h.piece()`: a still first, at most a third of a phone's screen. `h.piece({ small: 1 })` = the small one in the photo. A tap runs `S.tap`, the button is back after 4 seconds, `S.show` ms or while `S.busy`. `S.front = 1` = it stays facing people. The button first takes it back to the start, `S.here = 1` = right where it is. Scrolling: `k` in `step(dt, t, k)` goes 0 to 3, and it ends well at 3.

## How a section is made
`engine/parts/<name>.mjs`: `export default { js: 1, html(site, o, h) { return '…' } }`, '' = left out. The build wraps it: `<section class="part p-list tone-plain" id="list" data-part="list">` + `<header>` + this. Script: `engine/client/<name>.js`, `export default (el, data, t) => {…}`, once per section and per `data-use="<name>"` box. Also: `head` when site.json gives none; `prep(site, o, h)` = the site this section sees; `mine(site, o, h)` true = draw ours, even when the style has its own; `after(site, o, h)` = under the one a style drew.
`h`: `esc(text)`; `head(lines, tag, cls)`; `pic(name, { alt, sizes, cls, eager, focus })` throws when it's missing; `shape(name)` `tone(name)`; `icon(name)`; `act(id, { cls, label, icon, short })` a finished `<a>` or ''; `href(id)` `page(id)` an address or ''; `label(id)` `short(id)`; `here()` this page; `on(section)` on this page; `has(section)` anywhere; `kind`; `tel(number)` `sms(number, words)` `mail(words, subject)`; `place()`; `file(name)` `bytes(name)` in docs/; `data(object)` for the script; `uid()`; `time('17:00')` `span(hours)` `hoursText(day)` `week()` `openNow()`; `and(list)`; `wants(id)`; `nav()` `name()` `piece()`.
`t`: `$` `$$` `still` (no motion) `now()`; `open(at)` → `{ on, until }` or `{ on: false, next }`; `hoursOn(date)` `mins` `clock` `iso` `plus` `DAYS` `LONG` `esc`; `toast(words)`; `dialog(html)`; `send({ to, words, subject })`. `engine/client/every.js` keeps `[data-open]`, today, the notice and the holidays right.
Classes of ours that a style may touch (without the dot here): `notice n-say n-shut` | `now holiday v-copy v-mail v-num v-num2 v-also v-big no-hours has-spot w-come speaks` | in forms `b-told b-miss is-miss b-opt b-more b-say b-ways b-out b-clear b-where b-phone b-reach b-line pick p-no beside b-side` | `sendit s-to s-warn s-form s-num` | `q-pics q-add q-one q-again q-fast q-to q-no q-then q-area q-far q-before q-try q-age q-class q-hint` | `o-note o-shut o-bar o-help o-name o-when` | `c-off c-join c-start` | `home-*` | `d-size` | `ba no-before no-after` | `minis mini` | `towns.is-many` | `plain-rows names plans` | `jump j-do` | `slides` | `nots no-say` | `facts f-t steps` | `goes g-t g-s` | `allergy`. `holidays()`, `where()`, `phones()` in `parts/hours.mjs`.
Text at least 16px, taps 48px high, layouts switch at `min-width: 900px`.

## Marks the check looks for
`data-fact="phone|hours|price|address|email"` on what shows it, `data-guess` on a guess (taken out of the page, kept in ASK.md), `data-part` on every section, `data-live` on anything worked out from the date or in the browser. No page may contain: sample, lorem, placeholder, TODO, undefined, NaN, [object, “coming soon”.
