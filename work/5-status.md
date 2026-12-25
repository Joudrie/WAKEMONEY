# Chat 5 status: templates
## Done
- **Study:** 158 real sites, nine groups, `work/templates/study.md`. What Sean's Codex is good for: `work/templates/codex.md`.
- **Five styles, frozen Dec 24, 2026:** classic (brass plate), clean (book or order on the first screen), bold (side of a truck), warm (a drawn shopfront), photo (a wall of pictures with the facts in it). Only real bugs get fixed now.
- **22 kinds of business** in all five styles from one settings file each. Changing the style is one word.
- **Eight named color sets:** navy, brick, forest, teal, plum, rose, sun, charcoal (`engine/colors.json`).
- **Own logo, six quick buttons, and a small moving piece** in the corner of the photo (56 to pick from, off by default).
- **The flip-through page:** `docs/templates/index.html`.
- **Checks:** `check.js` (every page, phone and computer), `do.test.js` (everything you can tap), `yesno.sh` (everything off, almost nothing known, a long name).
- Pictures: `work/templates/styles.jpg`, `colors.jpg`, `kinds.jpg`.
- **Picky owners:** 30 of the 110 sites judged by three fresh agents as the owner. 6 to 9 out of 10, mostly 7 and 8. Every real bug they found is fixed.
- **Speed:** eight front pages tried on a slow phone and connection open in 1.0 to 1.8 seconds.
## Decided
- Built to chat 1's `site.json`. Chat 1's engine in `tools/maker/engine` runs these styles; class names stay as they are.
- Samples hold no made-up reviews: the review spot says what goes there.
- Prices, promises and rules in the samples are made up or from memory. They come out before a real customer gets the site.
## Ideas for later
- Clean: a name box in the phone's booking picker.
- Very wide logos (over 5 to 1) come out under 44px high on a phone.
- Warm: a work van as the drawing for trades. With yellow as the main color its price board turns olive.
- Photo: with only 3 or 4 photos the same ones come back. "From" prices sit tight on a phone.
- Classic: a bigger photo on phones when there's a logo.
- Pick the corner of the moving piece per photo.
- Real pairs for before and after; the samples use a faded copy and say so.
- From the picky owners: dance classes in columns on a computer, a from-price on the first screen in Classic, plowing first on the yard sample in winter, fewer repeats of the same photo, Clean looks the most like a template, Photo has big empty color blocks when there are few pictures (accountant).
- Nobody has tried it on a real phone yet.

## Front pages (chats/11-front-pages.md, then the call plan's even days)
- **List A is done:** 59 places, 22 pages. The rest are in `work/fronts/skipped-5.md` with the reason.
- **Even days of the call plan, places proven open first:** days 4 to 12 are done, 13 pages. Ball Bros and Real Estate with Emma were skipped: nothing from 2026 could be proven.
- Cards: `work/fronts/cards-5.json`. Pictures: `work/fronts/<slug>/`, and together in `list-a-12.jpg` and `list-a-next-10.jpg`.
- A fresh agent played the owner for every page but three, and what it sent back was fixed. Not judged yet: `greater-boston-early-learning`, `built-by-buccieri`, `ashley-preschool`.
- The command chat puts pages online, not chat 5. An online page keeps its address.
- **Mendez Concrete:** ask which jobs the photos show before the page goes online.
- `karate-pro-dojo` ends at `1 bad`: a label in the shared class table, reported to chat 3. It doesn't show.

### Next, when Sean wants more (stopped on December 25 to save the usage limit)
How: `work/5-pages-without-photos.md`, and `work/5-yours.py` makes the "Your photos here" spot. Proven open, no page yet:
- Day 14: American Chimney Sweeps (Pea-1694), Junk Removal Hayoo (Mal-2522)
- Day 16: The Glam Den (Med-1506), Hair Ties (Med-656)
- Day 18: Auto Haus Import Auto Care (Sal-425), Bouchard & Son's Garage (Sal-218), Prestige Auto Body (Sal-1143), B and J Auto Collision (Sal-434), Legere's Auto Body (Lnn-1233), Abdiel's Auto Repair (Lnn-1868), VEO Auto Body (Lnn-1701), Fleming's Towing (Lnn-1239), Angeli Hair Studio (Dan-1448), First Steps Christian Daycare (Lnn-1475), VMV Fitness (Lnn-1620)
- Then the ones the plan calls "probably" open: prove 2026 first.
