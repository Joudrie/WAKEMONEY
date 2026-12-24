# What Sean's Codex and the design skills give us

How this was done: 10,774 entries filtered by script to about 590 possible ones, 77 pictures looked at in contact sheets, 24 kept. Licenses were read from each project's own license file on 2026-12-24, because the index is sometimes wrong (it says MIT for css-doodle, the file says MPL-2.0).

Two honest limits:
- The Codex has **no** booking widget, no restaurant menu, no price list and no ready website template worth using. It helps with parts (icons, maps, motion, color), not with whole pages. We design those pages ourselves.
- Most pictures show only the project's own front page. Demos were not opened. Where a row describes how something works, that comes from its README.

"Take" means copy the code or files and keep the license note. "Look" means learn from it only.

## From Sean's Codex

| Name | License | What we take from it | Style or section |
|---|---|---|---|
| [Animation Handbook](https://github.com/matinmonshizadeh/animation-handbook) | MIT | **Best find.** 176 small demos in plain HTML, CSS and JS. Take the **before/after slider** (drag, arrow keys, still lets the page scroll), the drawer menu and the accordion | Before/after for garages, trades, barbers, dentists; menu and FAQ in all five |
| [Lucide](https://github.com/lucide-icons/lucide) | ISC (some icons MIT, from Feather) | Paste single SVGs into the page: phone, clock, map-pin, scissors, wrench, utensils, car, dumbbell, baby, scale. No tooth icon | Classic, clean, bold |
| [Matita icons](https://github.com/matita-dev/icons) | MIT | 850 pencil-drawn icons as plain SVG files. Has a tooth, scissors, utensils, wrench; no dumbbell or baby. The hand-drawn wobble looks made, not bought | Warm; daycares, bakeries, cafes |
| [theSVG](https://github.com/glincker/thesvg) | MIT code; logos belong to their brands | Official logos for Instagram, Facebook, Google, Yelp, card brands. Set them in one ink color | Footer, reviews, "we take" row |
| [Font Awesome Free](https://github.com/FortAwesome/Font-Awesome) | Icons CC BY 4.0, code MIT | Backup when Lucide lacks a trade icon. Copy one SVG and keep its credit comment; never load the whole kit | Any, rarely |
| [OpenFreeMap](https://github.com/hyperknot/openfreemap) | MIT; map data needs OpenStreetMap credit | Free map tiles with no key and no cookies. Use them once to **make one still picture** of the block in the site's own colors, then link it to directions | "Find us" in all five |
| [Maputnik](https://github.com/maplibre/maputnik) | MIT | Map style editor. Recolor the map to the template's two or three colors before taking the still | "Find us" |
| [MapToPoster (Python)](https://github.com/originalankur/maptoposter) | MIT; credit OpenStreetMap | Street-line map of a town in one or two inks, exported as an image | Warm and bold: a large "our corner of town" band |
| [MapLibre GL](https://github.com/maplibre/maplibre-gl-js) | BSD-3-Clause | Only where a moving map truly helps (a service area). Load it after a tap, never at start: it is heavy | Trades service area |
| [Beautiful Web Type](https://github.com/ubuwaits/beautiful-web-type) | MIT site; fonts have their own licenses | Look: how one short line set very large sells a typeface. Good place to pick fonts and pairs | Type in all five |
| [Leonardo](https://github.com/adobe/leonardo) | Apache-2.0 | Type in a client's logo color and a contrast target such as 4.5:1, get shades that pass | Setting each client's colors |
| [RampenSau](https://github.com/meodai/rampensau) | MIT | Makes a set of related tints from one color. Look too: deep green beside pale peach is a fresh pair that isn't cream and brown | Section backgrounds |
| [Poline](https://github.com/meodai/poline) | MIT | Same job, drawing a path between two colors. Look: tiny text and one big circle, lots of empty space | Color work; clean |
| [Sumi.css](https://github.com/vladocar/Sumi.css) | MIT | 6.7 KB file that styles plain HTML. Take ideas for forms, tables, focus rings and disabled states | Clean; contact forms |
| [modest-ui](https://github.com/thisismodest/modest-ui) | MIT | Take how it styles the browser's own `details`, `dialog` and form fields and swaps the look with a few color variables, just what five styles from one base need | Base for all five |
| [Hamburgers](https://github.com/jonsuh/hamburgers) | MIT | One menu-icon-to-X animation, about 10 lines. Pick the plain "Squeeze". Always print the word Menu beside it | Phone header |
| [Fun with clip-path](https://github.com/Momciloo/fun-with-clip-path) | MIT | Full-screen menu that opens as one slab of strong color, big right-aligned links, no JS. Add phone, hours and address inside it | Bold: gyms, barbers, garages |
| [Emil Kowalski's skills](https://github.com/emilkowalski/skills) | MIT | Checklists for motion, layout jumps, and "break it" tests with long names and huge text sizes | Our final check |
| [ImgTune](https://github.com/indicozy/imgtune) | MIT | Run on each finished site: shows which image, font or script is too heavy and the fix | Speed check |
| [Penciled](https://github.com/marcellosso/penciled) | MIT | Look only at the marker strokes and hand underline over calm text. Draw one ourselves in SVG; skip the 15 KB script | Warm: one underline on the page |
| [Mono-color skill](https://github.com/yanliudesign/mono-color-skill) | Code MIT; **its pictures are not free, look only** | The best looking picture in the set: a photo printed in one blue and one orange ink, with type wrapped round the wheel. **Weak client photos look deliberate in one or two inks** | Bold and warm; never for food or finished work |
| [Riso Window Seat](https://github.com/sevenevesai/riso-windowseat) | MIT | Look: heavy condensed title, off-register ink, three tilted photo cards with the middle one biggest | Bold and warm galleries |
| [Florilegium](https://github.com/kevinraymond/florilegium) | MIT | It can export SVG. Look: one tall blue floral border down one side of a quiet page. Heavy ornament in one place, none elsewhere | Classic: florist, funeral home, inn |
| [Web Design Studio](https://github.com/MustBeSimo/web-design-studio) | MIT | Look: one cut-out photo filling the right half, words left on a flat color sampled from that photo | Photo-led first screen |

**Not to use**
- [lightGallery](https://github.com/sachinchoolur/lightgallery.js): business use needs a paid license. A plain `dialog` does the job.
- [Animate.css](https://github.com/animate-css/animate.css): Hippocratic license with extra conditions, and its bounces look cheap. [Josh.js](https://github.com/mamunhpath/josh.js) and [Animere](https://github.com/johannschopplich/animere) lean on it.
- [Front-end daily challenges](https://github.com/comehope/front-end-daily-challenges): no commercial use. [ky.fyi](https://github.com/kydecker/ky.fyi): ask first. [ScrollReveal](https://github.com/jlmakes/scrollreveal): no license file found, look only.
- [Prettymaps](https://github.com/marceloprates/prettymaps) (AGPL): lovely maps; its code stays out of our sites.
- [Effect Atlas](https://github.com/effect-atlas/effect-atlas): client sites are allowed, but not reselling the effects as a collection. Risky for a template shop; look only.
- [Pico CSS](https://github.com/picocss/pico): its author says it is no longer maintained.
- [Swup](https://github.com/swup/swup), [Barba](https://github.com/barbajs/barba) and [Lenis](https://github.com/darkroomengineering/lenis) (all MIT): the browser now changes pages smoothly by itself, and smooth-scroll scripts get in the way on phones.

### Browser features worth using

First version that has it, from MDN's browser data of 2026-12-17. iPhone share is worked out from caniuse's world numbers: of iPhone Safari visits, about 95% are on 17.5 or newer, 93% on 18.2 or newer, 75% on 26 or newer.

| Feature | iPhone | Android Chrome | Samsung | Use it for | If missing |
|---|---|---|---|---|---|
| Smooth change between pages (`@view-transition`) | 18.2 | 126 | 28 | One line of CSS in every page: 200 ms fade, header stays still | Normal page load |
| Scroll-driven motion (`animation-timeline: view()`) | 26 | 115 | 23 | A small photo reveal. Wrap in `@supports`; must look finished without it | A quarter of iPhones see a still page |
| `details` | 6 | 18 | 1 | FAQ, long menus. Shared `name` keeps one open: iPhone 17.2, Chrome 120 | Several can be open |
| Animated `details` height (`interpolate-size`) | **no** | 129 | 28 | Extra only | Opens at once, which is fine |
| `dialog` | 15.4 | 37 | 3 | Photo viewer, phone menu. Closing by tapping outside needs a line of JS (`closedby` is iPhone 27.3) | Safe to use |
| Swipe gallery (`scroll-snap-type: x`) | 11 | 69 | 10 | Galleries with no script; show a slice of the next photo | Safe to use |
| `text-wrap: balance` | 17.5 | 114 | 23 | Headings with no lonely last word | Normal wrapping |
| `size-adjust` in `@font-face` | 17 | 92 | 16 | Size the stand-in font so text doesn't jump when the real one loads | Small jump |
| `font-size-adjust` | 16.4 | 127 | 28 | Same idea as a property; the one above is the better tool here | Nothing breaks |
| Date picker (`input type="date"`) | 5 | 25 | 1.5 | Booking requests: the phone's own calendar, no script | Safe to use |

## Rules worth keeping

From taste-skill, taste-copywriting, awwwards, jury and scroll-craft. Rules marked * are ours, where award-style advice would hurt a real customer.

**Type**
- Two families at most, four font files at most, under 160 KB together.
- Real size jumps: the biggest text is at least 6 times the smallest, with only about three sizes in view. Free templates step gently and look flat.
- Big headings: line height 0.95 to 1.05, letter spacing -0.02 to -0.04em. Body: 16 to 18px, line height 1.6, 45 to 75 letters a line.
- On phones take the main heading down one step: two or three lines at 390px, never six.
- Prices and hours use equal-width numbers (`tabular-nums`) so columns line up. Test the font: some don't have them.

**Space**
- More room above a heading than below it. The skills call getting this backwards the most common spacing mistake.
- Don't give every section the same padding. Use three amounts (tight, normal, wide) on purpose, and less on phones.
- Hang everything from two or three strong left edges. Change the layout from section to section; never more than two photo-left, text-right rows in a row.
- No row of three identical icon cards, no cards inside cards. Use a plain list, a price table, or one large item beside two small ones.
- One corner radius for the whole site.
- *The top of the first phone screen shows name, what and where, open or closed today, and Call or Book. The skills cut this down for looks; we don't.

**Photos**
- The lead photo runs edge to edge or takes at least 60% of its section. A small rounded box beside text looks like a thumbnail.
- Crop separately for phones (3:4 or 4:5) and set the focus point by hand. Never leave it centered by default.
- Give 3 to 6 photos three sizes, roughly 4 : 2 : 1, with 12 to 16px gaps. Put a close-up beside the wide shot.
- Text goes on the calm part of the photo. If it needs help, darken only behind the words, not the whole picture.
- Match color and brightness across the set. The photo must show what the heading says. Stock never poses as the shop's own work, staff or customers.

**Color**
- Six roles: background, second surface, text, soft text, one accent, text on the accent. The accent means "tap here" and never changes hue.
- Avoid the default cream, brown and serif look, purple gradients and neon. Take the color from the trade, the building or the sign.
- Soft text is a tint of the main color, never plain gray. Body contrast at least 4.5:1, large text and controls 3:1.

**Motion**
- One special moment per site. Everything else is quick: press 100 to 160 ms, hover 120 to 180 ms, nothing over 300 ms, ease-out.
- Move only `transform` and `opacity`. No fade-up on every section, no loader, no custom cursor, no "scroll" hint.
- *Prices, hours, phone and menu never wait for an animation. Respect reduced motion.
- Slow phone target: main content in under 2.5 s, layout shift under 0.05. *Our page weight should sit far below the skills' 1.5 MB warning line.

**Words**
- Main line under 20 words: what you do, for whom, where. Test: could the shop across the street use the same line? Then rewrite it.
- Plain facts beat praise: "Brakes done the same day" (only if true). No "elevate", "seamless", "passionate", no made-up numbers or reviews, and no small caps label over every heading.

**Buttons**
- Two to four words, a verb and a thing: "Book a table", "Call the shop". One name for one action everywhere; "Send" must really send.
- Main tap targets at least 44px tall, on one line, with a visible pressed and keyboard-focus state. *Keep the Call or Book bar at the bottom of the phone screen, with room left under the page so it covers nothing.

## How each style could look

All ten typefaces are free for business use (OFL, checked in Google's font repository). We drew them together on one test sheet. Sizes are the basic Latin file from Google. Color pairs named below were measured; the lowest is 6.1:1.

### 1. Classic / formal (lawyers, accountants, funeral homes, inns)
**Besley** (sturdy old bank-sign serif, 37 KB) with **Public Sans** (plain and official, 27 KB).
White page, deep navy text `#17233a`, one oxblood `#7a1f2b` for buttons only. The firm's name is set large at the left like a brass plate, with the phone number and office hours on the same line as the menu, and practice areas as a full-width list with thin rules, not icon cards. One real photo of the building or the people, wide and square-cornered. No motion beyond the page fade; the wealth is in the margins and the even columns.

### 2. Clean / booking-first (dentists, clinics, salons, daycares)
**Schibsted Grotesk** (firm newspaper sans, 47 KB) with **Atkinson Hyperlegible Next** (made by the Braille Institute for easy reading, 34 KB).
Very pale green-gray `#f3f8f7`, dark teal text `#12302d`, teal button `#0b6e62`. The first screen is one plain sentence and a short booking box: service, day, phone number, using the phone's own date picker. Under it sits a price list with times ("Cleaning, 45 min, $120"), then the staff in same-size portraits against the same wall. Soft 10px corners everywhere, no shadows, no floating blobs. The zero in Atkinson has a slash; check that phone numbers still look right to Sean.

### 3. Bold (garages, gyms, barbers, trades)
**Big Shoulders** (tall condensed sign lettering, 37 KB) with **Hanken Grotesk** (even and quiet, 35 KB).
One full field of strong color, such as black on sign yellow `#ffd21f`, and a heading that fills the phone's width at about 72px. Square corners, thick rules, prices as big as headings, and a menu that opens as one slab of color. Client photos go to one or two inks so mixed phone snaps match, while before/after shots stay in full color with the drag slider. The special moment is that slider; nothing else moves.

### 4. Warm / neighborhood (bakeries, cafes, daycares, florists, pet shops)
**Caprasimo** (fat, soft, hand-painted feel, 21 KB, headings only) with **Figtree** (round and friendly, 20 KB).
Skip cream and brown. Use pale leaf green `#e4efe0`, forest text `#1f3d2b` and a tomato button `#b3361f`, or a color off the shop's own awning. Pencil icons, one hand-drawn underline, and a two-color street map of the corner as a wide band near the end. Photos sit in uneven sizes with one tilted about 3 degrees, just one. Words sound like the counter: "Bread out at seven. Gone by noon most Saturdays."

### 5. Photo-led (restaurants, landscapers, builders, wedding places)
**Gloock** (sharp, high-contrast serif, 26 KB, headings only) with **Instrument Sans** (narrow and calm, 30 KB).
One edge-to-edge photo fills about 70% of the first phone screen, cropped 4:5, with the name on its calm part. Right under it, on solid color, sit hours, address and "Book a table", so they never fight the picture. The rest is near-black `#1c1f1e` or white, with one accent taken from the photo itself, such as fire amber `#e8b04a`. Then a swipe row of 5 or 6 pictures in different widths, and the menu as real text with lined-up prices. Only for clients with at least 6 good photos; otherwise sell them bold or warm.
