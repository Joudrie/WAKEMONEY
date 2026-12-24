# One customer's website, in one file
Every website is a folder of its own (`~/sites/<slug>/`, later the customer's private repo). **Nothing about a customer ever goes in WAKEMONEY.**

```
<site>/
  answers.txt     what the owner said, pasted as is. The check compares the website with this file
  photos/in/      the pictures as they came
  photos/         the pictures that are used, fixed and named (webp), made by engine/photo.py
  site.mjs        everything below: facts, words, look, pages
  piece.js        the one moving 3D thing that could only be this business
  extra.css       optional, for this site only
  parts/          optional parts for this site only (same shape as engine/parts)
  engine/         a copy of tools/maker made the day the site was started, so it always builds the same
  site/           the finished website. This folder is what goes online
  ASK.md          made by the build: what to ask the owner, and every guess they have to OK
  times.txt       when each step was run
```

Commands, all from inside `<site>/`:
| | |
|---|---|
| `node engine/build.mjs` | site.mjs → site/ |
| `node engine/look.mjs home 0,1,2,3` | pictures of the front page at each scroll step, phone and computer, in `shots/look.png` |
| `node engine/look.mjs services about` | whole pages, phone and computer, in `shots/look.png` |
| `python3 engine/photo.py` | fixes everything in photos/in, says which are too small or blurry, and makes `shots/photos.jpg` |
| `node engine/check.mjs` | the one check. Ends with `0 bad` or a list of what to fix |

## site.mjs
Plain facts, exactly as the owner gave them. Something they didn't say is left out, never made up. A sensible guess is allowed only where a `guess: 1` can sit next to it, and the owner has to OK it.

```js
export default {
  kind: 'garage',                       // one of the names in engine/kinds.mjs. Fills in pages, buttons and icons that are left out here
  name: 'Tony’s Garage', full: 'Tony’s Garage, Inc.',
  at: '12 Lincoln Ave', town: 'Saugus', state: 'MA', zip: '01906', spot: 'Next to the car wash',   // no at = they come to you
  area: ['Saugus', 'Lynn', 'Melrose'],  // towns they go to
  phone: '(781) 555-0142', text: '(781) 555-0143', email: 'tony@example.com',   // text = a number that gets texts
  web: 'https://www.tonysgarage.com',   // the final address, when there is one
  social: { facebook: 'https://…', instagram: 'https://…', google: 'https://…', yelp: 'https://…' },
  license: ['Repair shop RS 1234'],     // shown at the bottom, only when the owner gave it
  hours: { mon: ['8:00-17:00'], sat: ['8:00-12:00'], sun: [] },  // 24 hour clock. [] = closed. Missing day = we don't know. Two stretches are fine: ['11:00-14:00','17:00-21:00']
  hoursNote: 'Drop off any time, there’s a key slot',
  holidays: [{ on: '2026-12-25', name: 'Christmas', hours: [] }],   // shows two weeks before, and changes "Open now"
  notice: { say: 'Closed for vacation July 1 to 7', from: '2027-06-20', until: '2027-07-07', to: 'contact' },   // the strip across the top. Shows and hides by itself

  look: {
    lines: ['Tony’s', 'Garage'],        // the name in huge letters, 1 to 4 lines of similar length
    fonts: ['Alfa Slab One', 'Barlow'], w: 400, st: '100%', ls: '-.01em', lh: .92,
    ink: '#14110f', on: '#ffffff', pop: '#e5341d',
    bg: ['#ffc21a', '#ff9a2b', '#8fd0f5', '#ffdc62'],   // top of the front page, then one per beat. The other pages use them too
    inks: [['#…', '#…'], …],            // optional [ink, on] for each bg
    mood: 'bright',                     // bright | calm | dark
    hero: 'stack',                      // stack | under | behind | side
    back: '',                           // pattern behind the piece: '' | check | rays | grid | dots | stripes | halftone | waves | bricks | plaid | confetti
    shape: 'round',                     // buttons and boxes: round | square | cut | ticket | stitch | stamp | tab
    list: 'board',                      // prices and services: board | big | cards | receipt | tags
    photos: 'wall',                     // photos: wall | strip | pile | ring
    edge: 'none',                       // where two colors meet: none | wave | scallop | zigzag | torn | drip | checker | slant | bricks | grass
    logo: { file: 'logo', plate: 0 },   // their own logo, never an invented one
  },
  piece: { hint: 'Honk', what: 'A tow truck that …', opt: {} },   // what = one line, also the words for people who can't see it

  home: { say: 'Honest car repair on Lincoln Ave.', beats: [[['Dents', 'out'], 'One or two short sentences.', 'services'], …three of them], parts: [ …more sections… ] },
  first: 'book',                        // the button they care about most
  do: ['book', 'quote', 'services', 'text', 'directions', 'hours'],   // the tiles on the front page
  actions: { book: { label: 'Book a time', short: 'Book', icon: 'calendar-days', url: 'https://…' } },   // only to change one

  list: [{ name: 'Brakes', note: '', items: [{ name: 'Front pads', note: 'Most cars', price: '$180' }] }], listAsOf: 'Prices checked December 2026',
  photos: [{ file: 'bay', alt: 'A Civic on the lift', say: 'New struts', in: ['Suspension'] }],
  beforeAfter: [{ before: 'dent-1', after: 'dent-2', say: 'Shopping cart, one afternoon' }],
  book: { with: 'Square', url: 'https://…' }   or   { what: ['Oil change', 'Inspection'], lead: 1 },   // no url = they ask for a time by text or email
  quote: { ask: ['What car is it?', 'What happened?'], photos: 1, url: '' },
  order: { with: 'Toast', url: 'https://…' }   or   { how: 'call' },
  classes: [{ name: 'Ballet 1', day: 'mon', from: '16:00', to: '16:45', who: 'Ages 5 to 7', price: '$18', with: 'Dana', group: 'Ballet' }], classesUrl: '',
  people: [{ name: 'Tony', job: 'Owner', say: '', photo: 'tony' }],
  faq: [['Do you take walk-ins?', 'Yes, before noon.']],
  said: [{ say: 'Fixed it same day.', who: 'Maria, Saugus' }],   // only reviews the owner gave us to use
  homes: [{ at: '9 Elm St', town: 'Lynn', price: '$599,000', facts: '3 bed, 2 bath', status: 'For sale', photo: 'elm', url: '' }],   // real estate
  docs: [{ name: 'New patient form', file: 'new-patient.pdf' }],

  pages: [   // left out = the pages for this kind. 'home' and the bottom of every page are made by themselves
    { id: 'services', nav: 'Services', title: ['What', 'we fix'], say: 'One plain sentence.', k: 1, tap: 1, parts: [['list', {}], ['faq', { head: ['Good to', 'know'] }]] },
  ],                                    // k = which pose of the piece is at the top of this page (0 to 3)

  ask: ['Do you do inspections?'],      // goes in ASK.md, never on the website
  ok: { '24': 'their phone line is 24 hours' },   // a number or claim the check stopped at that is fine, and why
  credit: 1,                            // “Website by Sean Joudrie” in small print at the bottom
}
```

## Buttons (actions)
`call` `text` `email` `directions` `hours` `book` `quote` `order` `services` `menu` `prices` `photos` `classes` `about` `contact` `people` `faq` `area` `homes` `docs` `facebook` `instagram`. Each one goes where it really can: a phone call, a text, the owner's own booking or ordering page, or the page on this site that has it. An action that can't go anywhere is left out by itself. There are no buttons that do nothing.

## Parts (sections)
`do` `list` `photos` `beforeafter` `book` `quote` `order` `classes` `hours` `find` `area` `about` `people` `faq` `said` `homes` `docs` `note` `html`

Every part can take `head: ['Two', 'lines']`, `say: 'one sentence'`, `bg: 0..3 | 'ink' | 'tint' | 'white'`. A part with nothing to show is left out by itself.
- `about`: `{ text: ['paragraph', …], photo: 'shop' }` · `note`: `{ say: 'one big sentence', act: 'call' }` · `html`: `{ file: 'parts/thing.html' }`

## How a part is made
`engine/parts/<name>.mjs`
```js
export default { js: 1,                       // 1 = also has engine/client/<name>.js
  html(site, o, h) { return '…' } }           // what goes inside the section. '' = nothing to show, leave the section out
```
The build wraps it: `<section class="part p-list" id="list" data-part="list">` + the headline and sentence + this. Its own style is `engine/parts/<name>.css` (only sent when used). Its script is `engine/client/<name>.js`: `export default (el, data, t) => {…}`, run once for every such section.
Helpers in `h`: `esc(text)` · `fit(lines, tag)` huge lettering · `pic(name, { alt, sizes, cls, eager })` a real `<img>` with sizes and width/height, throws when the picture is missing · `icon(name)` · `act(id, { cls, label, icon })` a finished `<a>` for a button, or '' · `href(id)` where it goes, or '' · `page(id)` link to a page · `tel(number)` `sms(number, words)` · `data(object)` hands it to the script · `uid()` · `time('17:00')` → `5` / `5:30` / `noon` · `hoursText(day)`.
In the script `t` has: `$` `$$` `still` (motion turned off) `now()` the time in Massachusetts · `open(site hours)` → `{ on, until, next }` · `toast(words)` · `dialog(html)` · `send({ to, words, subject })` opens a text, or an email, or offers to copy it on a computer.

Style: use only these colors and shapes, so a part fits every site: `--bg` `--ink` `--on` `--pop` `--tint` (a very light one) `--face` (headline letters) `--text` `--w` `--st` `--ls` `--lh` `--rad` `--pad`, and the classes `.btn` `.btn.main` `.box` (a box in this site's shape) `.row` `.chip` `.field`. Smallest text is 16px. Everything you tap is at least 48px high. Layouts switch at `min-aspect-ratio: 95/100` (computer), like the front pages.

## Marks the check looks for
`data-fact="phone|hours|price|address|email"` on the thing that shows it, `data-guess` on a guess (taken out of the finished page, kept in ASK.md), `data-part` on every section. No page may contain: sample, lorem, placeholder, TODO, undefined, NaN, [object, “coming soon”.
