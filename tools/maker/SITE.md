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
| `node engine/build.mjs --quick` | the same without new pictures (share picture, icon, still of the piece): a second instead of waiting for a browser. Run it once without before you hand over |
| `node engine/look.mjs home services` | whole pages, phone and computer, in `shots/look.png` |
| `node engine/look.mjs home --at "Mon 10:00"` | the same, as if it were that time. Also `"2026-12-25 10:00"` |
| `node engine/look.mjs piece 0,1,2,3` | the moving piece at each scroll step, in `shots/look.png`. The one before it stays as `shots/before.png` |
| `node engine/look.mjs home --tap ".btn"` | the same page after a tap on something |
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

  "name": "Tony’s Garage", "full": "Tony’s Garage, Inc.",     // name = what's on the sign, short: it's the big lettering. full = the whole name, for Google, the footer and the small print. A name of more than about 25 letters belongs in full
  "voice": "I",                         // one person? Then every sentence of ours says I and me, not we and us. The owner's own words never change
  "at": "12 Lincoln Ave", "town": "Saugus", "state": "MA", "zip": "01906", "spot": "Next to the car wash",   // no "at" = they come to you. spot = how to find the door: it's under the address on the first screen, in the hours and at the bottom
  "area": ["Saugus", "Lynn", "Melrose"],
  "phone": "(781) 555-0142", "text": "(781) 555-0143", "email": "tony@example.com",   // text = a number that gets texts
  "phones": [{ "number": "(781) 555-0177", "label": "Northgate Towing", "say": "Need a tow?" }],   // other numbers, and whose they are. With a label it's a button under the address ("Call Northgate Towing"), without one it's only allowed on the site
  "voice": "I",                         // somebody who works alone: our own sentences say I, me and my. Left out = we
  "phones": [{ "number": "(781) 555-0188", "label": "Northgate Towing" }],   // another number people may need, and whose it is
  "web": "https://www.tonysgarage.com",                              // the final address, when there is one
  "social": { "facebook": "https://…", "instagram": "https://…", "google": "https://…", "yelp": "https://…" },
  "license": ["Repair shop RS 1234"],   // at the bottom of every page. One without a long number (“Master electrician since 2006”) is on the first screen too
  "hours": { "mon": ["8:00-17:00"], "sat": ["8:00-12:00"], "sun": [], "wed": "appt" },   // 24 hour clock. [] = closed, "appt" = by appointment. Missing day = we don't know. Two stretches: ["11:00-14:00", "17:00-21:00"]
  "hoursNote": "Drop off any time, there’s a key slot",   // no hours, only this (“Visits are by appointment”) = the site says By appointment where the hours go, and the first sentence (up to 64 letters) is the big headline over them. So make that one short and good on its own
  "holidays": [{ "on": "2026-12-25", "name": "Christmas", "hours": [] }, { "on": "2026-12-28", "until": "2027-01-03", "name": "winter break", "hours": [] }],   // until = several days. Shows two weeks before, and changes "Open now". A big holiday that isn't in here: the site says "Holiday, call first" that day. Without a year ("12-25") it comes back every year, only for December 25, January 1 and July 4
  "break": "12:00-13:00",              // open, but nobody picks up the phone then (or { "mon": "12:00-13:00" }). The sign says "Phones are back at 1 pm". Really closed for lunch = two spans in hours
  "kitchen": 15,                       // the kitchen stops 15 minutes before closing, or "21:45", or { "fri": "21:45" }. The open sign then says "Kitchen’s closed, open until 10". Read from hoursNote by itself when it says so
  "notice": { "say": "Closed for vacation July 1 to 7", "from": "2027-06-20", "until": "2027-07-07", "to": "contact" },   // strip across the top. Comes and goes by itself. More than one: a list

  "colors": { "main": "#b3261e", "second": "#ffc21a", "third": "#17306b" },   // the owner's colors, third only when they named three. The style works out the rest and keeps every word readable
                                        // or a ready set by name: "colors": "navy" (navy brick forest teal plum rose sun charcoal, in engine/colors.json). A set with one change: { "set": "navy", "second": "#f2b705" }
  "vars": { "bg": "#fff8ee" },          // any other color of the style (names in “A style” below, without the --). Reaches the phone's browser bar, the sharing picture and the icon too
  "fonts": [],                          // [headline, text] to use other lettering than the style's own, or { "head": "", "text": "", "name": "" }: name = only the business name. The build measures it, so it always fits
                                        // any Google font: node engine/font.mjs "Lobster" "wght@400" (or "wght@400..800" when it has weights) puts it in engine/fonts, then its name works here
  "motif": "",                          // another trade pattern than the kind's (names in engine/motifs.mjs), "plain" for none
  "what": "Auto body shop",             // what goes in “… in Saugus”. Left out = from the kind
  "letters": "",                        // "large" = everything a size up, for places with older customers
  "styles": { "warm": { "home": { "photo": "door" } } },             // small changes that only count in one style
  "logo": { "file": "logo", "plate": 0 },                            // their own logo, never an invented one. plate = it's a rectangle, not a cut-out
                                        // a drawing with small words under it gets unreadable at the top of a phone: cut out only the drawing, "logo": { "mark": "logo-drawing" }, and it sits next to the name in real letters
  "piece": { "file": "piece.js", "what": "A tow truck that …", "hint": "Honk", "opt": {} },   // only when they want something that moves. With a home.photo the photo stays big and the piece sits small in its corner. "big": 1 = the piece takes the photo's place
                                        // a logo that moves has to be drawn exactly the way the owner's logo is: the same shapes, the same number of them, the same colors. Can't? Then the piece is something else, not the logo. A drawing is never bigger than the owner's real photo of the same thing

  "home": { "head": ["Honest car repair", "in Saugus"], "say": "One or two plain sentences.", "photo": "bay", "parts": [ …sections, in order… ],
    "rows": [["First meeting, 45 minutes", "$150"]],                 // up to 2 extra lines on the first screen, next to the address and hours. The second value counts as a price only with a $ in it
    "google": "" },                                                  // the text under the name in Google, when it should be another one than "say"
  "hero": { "above": "New patients welcome" },                       // one short line right before the call button on a phone's first screen and on the contact page
  "first": "book",                      // the button customers need most. first and second are always the two on the first screen, in that order, in every style
  "second": "call",
  "dock": ["prices", "directions", "call"],                          // the bar at the bottom of a phone, after "first". Left out = the list, directions, call                      // any button here, in second and in do can also be the id of one of your own pages: "second": "new"
  "do": ["services", "directions", "hours"],                         // the other quick buttons
  "actions": { "book": { "label": "Book a time", "short": "Book", "url": "https://…" } },   // only to change one. short = the word where there's little room (the top bar, the bar at the bottom), up to 10 letters. "icon": "truck" = another icon (any lucide name)

  "list": [{ "name": "Brakes", "note": "", "cols": [], "items": [{ "name": "Front pads", "note": "Most cars", "price": "$180" }] }], "listAsOf": "Prices checked December 2026",   // listAsOf only when the owner said it, never by yourself
  "photos": [{ "file": "bay", "alt": "A Civic on the lift", "say": "New struts", "in": ["Suspension"], "focus": "50% 20%" }],   // focus = the spot that has to stay in when the photo is cut: from the left, from the top. "hide": 1 = not in the photo sections, for a picture that is only used in one place
  "beforeAfter": [{ "before": "dent-1", "after": "dent-2", "say": "Shopping cart, one afternoon" }],
  "book": { "with": "Square", "url": "https://…" },                  // no url: { "what": ["Oil change"], "lead": 1 } and they ask for a time by text or email. All options: under Sections
  "quote": { "ask": ["What car is it?", "What happened?"], "photos": 1, "url": "" },   // "type": "ask" = no prices, only "get back to me". "type": "try" = try a class
  "order": { "with": "Toast", "url": "https://…" },                  // no url: { "how": "call" } or "text"
  "declines": ["Divorce", { "name": "Solar", "note": "Night calls too" }],   // what they don't do
  "classes": [{ "name": "Ballet 1", "day": "mon", "from": "16:00", "to": "16:45", "who": "Ages 5 to 7", "price": "$18", "with": "Dana", "group": "Ballet", "ages": [5, 7] }], "classesUrl": "",   // ages only when "who" doesn't say it
  "about": { "text": ["paragraph"], "photo": "shop" },
  "people": [{ "name": "Tony", "job": "Owner", "say": "", "photo": "tony" }],
  "insurance": { "takes": ["Delta Dental", "MetLife"], "some": [["MassHealth", "Kids only"]], "no": [], "else": ["Anything else", "Call and we’ll look it up"] },   // dentists, doctors, counselors. Only plans they named. some = yes, but. else = their words
  "faq": [["Do you take walk-ins?", "Yes, before noon."]],
  "said": [{ "say": "Fixed it same day.", "who": "Maria, Saugus" }], // only reviews the owner gave us to use
  "homes": [{ "at": "9 Elm St", "town": "Lynn", "price": "$599,000", "facts": "3 bed, 2 bath", "status": "For sale", "photo": "elm", "url": "" }],
  "docs": [{ "name": "New patient form", "file": "new-patient.pdf" }],

  "pages": [                            // left out = the pages for this kind. Home and the top and bottom of every page are made by themselves
    { "id": "services", "nav": "Services", "head": ["What we fix"], "say": "One plain sentence.", "photo": "", "parts": [["list", {}], ["faq", { "head": ["Good to know"] }]] }
  ],

  "ask": ["Do you do inspections?"],    // the owner's real decisions, most important first. The first 6 are on top of ASK.md, the rest under Later. Never on the website
  "asked": ["hours"],                   // questions the build adds by itself and that the owner answered already. It prints their names after every build
  "ok": { "24": "their phone line is 24 hours" },                    // a number or claim the check stopped at that is fine, and why
  "left": { "781-555-0199": "his own cell, he said not to post it" },   // something the owner gave us that is kept off the site, and why
  "gift": "https://…", "jobs": "https://…",                          // links, only when they have them
  "sample": 0,                          // 1 = a made-up business: says so at the bottom, and Google leaves it out
  "credit": 1                           // “Website by Sean Joudrie” in small print at the bottom
}
```

## Buttons (actions)
`call` `text` `email` `directions` `hours` `book` `quote` `order` `services` `menu` `prices` `photos` `classes` `about` `contact` `people` `faq` `area` `homes` `docs` `facebook` `instagram`. Each one goes where it really can: a phone call, a text, the owner's own booking or ordering page, or the page on this site that has it. One that can't go anywhere is left out by itself. There are no buttons that do nothing.

## Seasonal looks
```jsonc
"season": [
  { "look": "christmas", "from": "2026-12-01", "until": "2026-12-27" },
  { "look": "sale", "from": "2027-03-05", "until": "2027-03-07", "say": "20% off all color, Friday to Sunday", "to": "book" }
]
```
Looks: `christmas` `newyear` `valentines` `spring` `july4` `summer` `fall` `halloween` `sale`. A look changes the second color, puts a line across the top and adds two small drawings where nothing is written. It comes on and goes off by the date in Massachusetts, in the visitor's browser, with no new upload. On every other day the site is exactly what it was. Facts, prices and hours never change.
- `from` and `until` left out = the look's usual dates, every year. `12-01` without a year = every year too. When two are on, the shorter one shows.
- `say` = the line at the top. Left out, it's a plain greeting (“Merry Christmas and happy holidays”). **A sale has no words or dates of its own: they're the owner's, and without them the sale stays off and the build says so.** `to` makes the line a link: a page, a button from the list above, or an https address.
- `quiet` 1 = only the line, the trim and a hint of color. That's how lawyers, dentists, clinics and accountants get it. 0 = everything.
- Look at it any day: `?look=christmas` at the end of the address. `?look=none` = without.

Many sites at once, from WAKEMONEY. Changes only `season` in each site.json, builds, takes a picture of every front page and says which ones to look at. It never uploads, it prints how. Measured with three browsers and nothing else running: 100 sites in 1 minute 44, four looks each in 6 minutes. It uses two, so expect about half as long again:
```
node tools/maker/season.mjs christmas --from 2026-12-01 --until 2026-12-27 ~/sites/*
node tools/maker/season.mjs --year ~/sites/*              spring, summer, Halloween (fall for the quiet ones), Christmas
node tools/maker/season.mjs --year spring,july4,fall,christmas ~/sites/<one>
node tools/maker/season.mjs --off christmas ~/sites/*     takes it out again
```
`--plan` with any of these = only customers on the year-round plan (`plan` in live.json, from `node engine/live.mjs paid "…" --plan "year-round, $10 a month"`). `--year` keeps the looks a site already has and fills up to four. `--workers 1` = one browser, when something else is running on this computer.

## Changes for one customer
`parts/<name>.mjs` (+ `.css`, `.js`) in the customer's own folder goes before the engine's section with that name, or adds a new one. `styles/<name>/` does the same with a whole style: copy it from `engine/styles` first. For a few lines, `extra.css` is enough: it comes last. `client/<name>.js` in the customer's folder is the script for a section of their own (or in place of ours).
Your own section with the same name as ours keeps our css and script until you bring your own `<name>.css` or `<name>.js`. Want none of ours: give it another name, or an empty file.

## Sections (parts)
`list` `declines` `facts` `photos` `beforeafter` `book` `quote` `order` `classes` `hours` `find` `area` `about` `people` `faq` `said` `homes` `docs` `insurance` `note` `do` `html`. What each one takes is in the table under this.

A section is `["name", { options }]`. Every one can have `head: ["Two", "lines"]`, `say: "one sentence"`, `tone: "plain" | "tint" | "main" | "ink"` (which of the style's backgrounds) and `id` (its spot on the page, for a link). One with nothing to show is left out by itself. *From* = what it reads in site.json.

**Only some of the time**, on any section, on a line in `home.rows` (`{ name, price, … }`) and on a button in `actions`: `from` and `until` (“2026-12-01”, or “12-01” for every year). It comes and goes by itself, so nothing about this winter is still there in June. Not on the `first` button. `when: "open"` = only while they’re open and somebody picks up, `when: "before 10:00"` = that, and before 10. `else: "other words"` = what a line says the rest of the time, without it the line is gone. Anything that sends people to the phone right now (“Tooth hurts? Call”) needs a `when`.

**What a button is about** goes along to the form by itself: “Ask about a wall” on the Stonework page opens the form with “Patio, wall or walkway” picked. It looks at the button’s line, its group, its section and its page. `for: "Walls"` on a section says it outright. Nothing else is ever picked in a price form.

 An option that's in both: the one in the section wins, unless it says otherwise.

| | |
|---|---|
| `list` | The menu, prices or services. From `list`. `only: ["Pizza", "Subs"]` or `{ "Pizza": 6, "Subs": ["Italian", "Meatball"] }`, `max: 6` = six of each group (without `only` it stops at about twice that), `more` = the words on the button to the whole list, `index: 1` = only the names of the groups, each one a link to its own spot. On the front page it never repeats the whole list. A long menu or list has the order or booking button next to the names of the groups. One price in a group with sizes stands under all of them. A “from $45” price needs its note (“That’s a small yard”): it goes along wherever the price is shown alone. Food: the state's allergy line comes under the whole menu by itself |
| `declines` | What they don't do. From `declines`: a list, or `{ items, text }`. `items`, `text` (the kind sentence under it, `""` = none), `act` = a button under it, `label` |
| `facts` | Short facts, or steps. `items`: `"A fact"` or `{ name, say }`, with one of `act` (a button), `tel`, `words` (a text or email that starts like this), `url`, and `label` for its words. `to: "Brakes"` (a group, a page or `page#spot`) makes the whole line a link. `steps: 1` = numbered. `more: ["about", "Words"]` |
| `photos` | From `photos`. `only: ["bay"]`, `max`, `more`. A tap opens them big, Back closes. `"small": 1` in a photo = never shown bigger than it is, on a phone too |
| `beforeafter` | From `beforeAfter`. A slider. Only one of the two: just that one. `max` |
| `book` | Asks for a time, never says booked. From `book`: `url` + `with` + `how` (their own booking), or `what: ["Haircut", ["Skin fade", "$32"]]`, `ask` (the question over it), `lead` (days ahead), `step` (minutes between times), `label`, `how` (the line under the button), `photo`. Section: `beside` |
| `quote` | Writes a text or email that asks for a price. From `quote`: `url` + `with` + `how`, or `what` + `whatAsk` (things to pick from), `ask: ["What car is it?", { ask: "Does it run?", pick: ["Yes", "No"] }, { ask: "Anything else?", long: 1 }]`, `photos: 1`, `label`, `how`, `photo`. `about: "catering"` = what the price is for (by itself when its button or page says catering). `notice: 2` = days ahead: “What day?” becomes a date, and one that’s too close says so before anything is sent (`date: 1` in a question = a date too). With only a phone number the words are on the page and the button calls. A choice or an item of the list with `only: "North Reading only"` says so in the form as soon as it’s picked, on the list and under the towns. The button to this page is called “Get a price”. Words like “Text us a picture” go on the button `text`, on `quote` they open a text on a phone. Section: `beside` |
| `quote`, `type: "ask"` | "Get back to me", no word about prices, keeps nothing. Also `words` (its first sentence, "Can you get back to me?"), `message: 1` or its label, `{ name: "Solar", no: 1 }` in `what` = says it's not for them and stops (`no: "Words"` = your own). Section: `pick: 1` = the first one is picked already |
| `quote`, `type: "try"` | Try a class: pick an age, see only the ones that fit, and it writes the message. From `classes` (`try: 0` leaves one out. When the words say free, a class with a `price` is left out too, unless it has `try: 1`), or `what: ["Toddler room", { name, ages: [1, 2], say }]`. `whatAsk` ("How old is the dancer?"), `words` ("We'd like to try a free class.", only if it's free), `message`, `label`, `how`, `photo` |
| `order` | From `order`: `url` + `with` + `how`, or `how: "call"` or `"text"`, `only`, `pay: 1` ("You pay when you pick it up.") or your own words, `label`. Never takes a card. Adds up only when every price is one plain number |
| `classes` | The week. From `classes`, `classesUrl` (one sign up page for all, or `url` in a class). `group: "Ballet"` = only those. A class with a `note` (“Miss Odette has to say yes first”) or `ask: 1` says Call first and never Sign up. `with` = the teacher, only where the owner named one |
| `hours` | Hours, address, phone, directions. `photo` |
| `find` | Only the address and how to reach them, with a drawn sign. `photo` |
| `area` | The towns. `ask: "Not on the list? Call me."` = the owner’s words about other towns, with a button. Without it there’s only the list. Only towns they go to: one they don’t go to is on no page, put it in `left` with the reason |
| `about` | From `about`: `text`, `photo`, `caption`, `sign`. `max: 2` + `more` = a short one with a button |
| `people` | From `people`. `max`. Nobody has a photo: a name with only a job is one line, not a block |
| `insurance` | “Do you take my insurance?”, a line per plan with the answer next to it. From `insurance`. `act` (the button, by itself Call when there is an `else`), `label` |
| `faq` | From `faq`. `items` = other ones, `max`. Opening one closes nothing |
| `said` | From `said`. `max`. Only real reviews the owner gave us |
| `homes` | From `homes`. `status: "For sale"` = only those, `max`, `more` |
| `docs` | From `docs`: `name`, `file` (in `docs/`) or `url`, `say` |
| `note` | One big line and a button. `line`, `act`. Never a button to the page they're already on |
| `do` | The quick buttons. `do: ["call", "hours"]` = other ones than `site.do` |
| `html` | `html: "<p>…"` or `file` |

`beside` (on a computer, next to `book` and `quote`): by itself the hours and phone, or a photo. `beside: "hours"`, `"photo-name"` or `0` for nothing.

**A section of your own**, when none of these fits: `parts/<name>.mjs` in the customer's folder, then `["<name>", { … }]` in a page.
```js
// parts/plates.mjs                      its look goes in parts/plates.css (colors only as var(--main), var(--line) …), its script in client/plates.js with js: 1
import list from '../engine/parts/list.mjs';              // ours can be used inside it, with .html(site, options, h)
export default { html(site, o, h) {
  return `<p class="big">${h.esc(o.line)}</p>${h.pic(o.photo)}<div class="row">${h.act('call', { cls: 'btn main' })}</div>`;
} };
```
Words through `h.esc`, pictures through `h.pic`, buttons through `h.act`. `h.act('prices')` with the id of a page is a button to that page and says what the menu says. `h.page('prices')` is only its address, '' when there is no such page. `h.here()` is the page it's on. Give the section its own background in `parts/<name>.css` (`.p-plates{background:#17306b}`) and the headline and words get the color that reads best on it. What you write there beats the style. A form uses `ends()`, `field()` and `picks()` from `engine/parts/send.mjs` and `finish()` from `engine/client/send.js`: those know texts, emails and what a computer can't do. **A child's full name, or their age together with a class or street, never goes on a site.**

## A style
Which one: `bold` a big headline that fills the screen, for garages, gyms, trades. `classic` a sign on a dark wall, for lawyers, barbers, old restaurants. `clean` white, with the form right there, for home trades, clinics, offices. `photo` their own photos first, only when they have good ones. `warm` a drawn shop with an awning and an open sign, for places people walk into: shops, food, kids, pets. Not for somebody who works alone and comes to you: they have no shop, so take clean or bold.
A folder `engine/styles/<name>/` with `style.mjs`, `style.css` and sometimes `client.js`. Chat 5 makes them, on their own branch. `bash tools/maker/styles.sh` copies the newest into `engine/`, together with the `base.css`, motifs, icons and lettering they stand on. Never change those copies here: what our engine adds is in `engine/box.css` and `engine/parts/*.css`.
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
What counts, first to last: `base.css`, `box.css`, the colors from `vars`, the sections' css, `style.css`, `fixes.css` (ours), the css of a section of their own, the owner's own lettering, `extra.css`. After `vars` the build checks the words on every background and moves the words, never the owner's color, and says so in one line. An owner's color never stops the build.
Colors: `--bg` `--ink` (page), `--tint` (a light band), `--main` `--on` (their color and the words on it), `--second` `--on2`, `--line`, `--motif` (the trade pattern), and `--face` `--text` (lettering), `--w` (headline weight), `--ls` `--lh`, `--rad` (corners), `--pad` (page edges), `--gap` (between sections), `--max` (widest), `--h1` `--h2` (headline sizes).
Shared pieces: `.btn` `.btn.main` `.row` `.field` `.pick` `.part` `.part>header` `.tone-main` `.tone-tint` `.tone-ink` `.top` `.nav` `.burger` `.hero` `.piece` `.now` `.week` `.notice` `.foot` `.dock` (the bar at the bottom of a phone).
The moving piece goes where the style prints `h.piece()`. It shows a still picture first, takes at most a third of a phone's screen, and everything has to look finished without it. `h.piece({ small: 1 })` inside the photo's box is the small one, only there when there is a photo. A tap or its button runs `S.tap`: the button is gone while the thing plays and comes back after 4 seconds, or after `S.show` ms, or while `S.busy` is true. `S.front = 1` for a sign or a logo: it stays facing people and only sways a little. After some scrolling the button first takes the thing back to how it stood at the start and plays it from there (`S.here = 1`: right where it is). The build says how much the piece draws and warns above 150 draws or 250,000 triangles. Scrolling plays it: `k` in `step(dt, t, k)` goes from 0 (all in view) to 3, and it is 3 while two thirds of the piece is still on the screen. So let the ending happen at `k` 3, not after, and make it look good at rest there.
On a computer a slim bar (`.tbar`) with the name, the pages, the number and the first button stays at the top once the header is gone. A phone has `.dock` for that.

## How a section is made
`engine/parts/<name>.mjs`
```js
export default { js: 1,                       // 1 = also has engine/client/<name>.js
  html(site, o, h) { return '…' } }           // what goes inside the section. '' = nothing to show, leave the section out
```
The build wraps it: `<section class="part p-list tone-plain" id="list" data-part="list">` (+ `as-<form>`) + `<header>` with the headline and `.say` + this. Its own style is `engine/parts/<name>.css` (only sent when used). Its script is `engine/client/<name>.js`: `export default (el, data, t) => {…}`, run once for every such section, and for every `data-use="<name>"` box a style put the section in.
Helpers in `h`: `esc(text)` · `head(lines, tag, cls)` a headline · `pic(name, { alt, sizes, cls, eager, focus })` a real `<img>`, throws when the picture is missing · `shape(name)` wide, tall or square · `tone(name)` its color · `icon(name)` · `act(id, { cls, label, icon, short })` a finished `<a>` for a button, or '' (icon 0 = none) · `href(id)` where it goes, or '' · `label(id)` `short(id)` · `page(id)` link to a page, or '' · `here()` this page · `on(section)` is it on this page · `has(section)` is it anywhere · `kind` (`kind.list` = menu, prices or services) · `tel(number)` `sms(number, words)` `mail(words, subject)` · `place()` · `file(name)` `bytes(name)` something in docs/ · `data(object)` hands it to the script · `uid()` · `time('17:00')` → `5` / `5:30` / `noon` · `span(hours)` `hoursText(day)` · `week()` days with the same hours together · `openNow()` · `and(list)` · `wants(id)` · `nav()` `name()` `piece()`.
In the script `t` has: `$` `$$` `still` (motion turned off) `now()` the time in Massachusetts · `open(at)` → `{ on, until }` or `{ on: false, next }` · `hoursOn(date)` `mins` `clock` `iso` `plus` `DAYS` `LONG` `esc` · `toast(words)` · `dialog(html)` · `send({ to, words, subject })` opens a text, or an email, or offers to copy it on a computer. `engine/client/every.js` runs on every page and keeps `[data-open]`, today in the hours, the notice and the holidays right.
More a section can say about itself: `head: ["What we don’t do"]` when site.json gives none · `prep(site, o, h)` gives back the site this section sees · `mine(site, o, h)` true = draw ours, even when the style has its own · `after(site, o, h)` = what goes under the one a style drew.
**Extra bits a style may want to touch** (class names of ours that chat 5's styles don't have, all drawn with the colors above): `.notice .n-say .n-shut` · `.now .holiday.today .v-copy .v-mail .v-num .v-num2 .v-also .v-big .no-hours .has-spot` · forms: `.b-told .b-miss .is-miss .b-opt .b-more .b-say .b-ways .b-out .b-clear .b-where .b-phone .b-reach` (all inside `.b-how` or a field) `.pick .p-no` · `.beside .b-side` · the box on a computer: `.sendit .s-to` · quote: `.q-pics .q-add .q-one .q-again .q-fast .q-to .q-no .q-try .q-age .q-class .q-hint` · order: `.o-note .o-shut .o-bar .o-help .o-name .o-when` · classes: `.c-off .c-join .c-start` · `.home-*` · `.d-size` · `.ba .no-before .no-after` · `.towns.is-many` · `.plain-rows .names .plans` · `.jump .j-do` · `.slides` (a row that goes on to the right) · `.nots .no-say` · `.facts .f-t .steps` · `.goes .g-t .g-s` · `.allergy`. A style that draws its own hours can use `holidays()`, `where()` and `phones()` from `parts/hours.mjs`.
Smallest text is 16px. Everything you tap is at least 48px high. Layouts switch at `min-width: 900px`.

## Marks the check looks for
`data-fact="phone|hours|price|address|email"` on the thing that shows it, `data-guess` on a guess (taken out of the finished page, kept in ASK.md), `data-part` on every section, `data-live` on anything worked out from today's date or in the browser (open now, day pickers, totals), so it isn't held against the answers. No page may contain: sample, lorem, placeholder, TODO, undefined, NaN, [object, “coming soon”.
