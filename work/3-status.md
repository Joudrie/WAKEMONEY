# Chat 3: front pages

**Stopped on the evening of December 24 to save the usage limit. Everything is pushed. Waiting for the command chat.**

| | |
|---|---|
| 112 pages in Chat 5's styles on Chat 1's engine | built, looked at by a second agent as the owner, fixed |
| Batch 1: days 1 and 2, 32 places | sent, received (`batch-1.jpg`) |
| Batch 2: day 3 and everything with its files in `work/fronts/<slug>/` | ready, see the list below |
| Agape and Joy Dental | toothbrush in place of the tooth (`src/toothbrush.js` from chat 11) |
| The `front-page` skill | done, tried on a new place |

**How:** one file per place, `tools/fronts/sites/<slug>.json`. Guide: `tools/shop/BUILD.md`.
**Skipped and why:** `work/fronts/skipped.md`
**Nothing is online yet.** The command chat checks first.

## Left, in this order
0. Gregory's Graphics: on a narrow computer screen the big logo touches "Print shop in Wakefield". Make the logo a little smaller there and make its preview again.
1. Command chat's remarks on batch 1 and 2.
2. `work/fronts/five-styles.jpg` once more with `node tools/fronts/five.js`: some of the five changed.
3. `cards.json` has the 32 newer places. "New Beginnings" goes by First Class Tattoo Removal now; the old address of Adam's (`adams-landscaping`) is replaced by `adams-complete-landscaping`.

## Good to know
- Before pictures or checks: `bash tools/shop/setup.sh && bash tools/fronts/engine.sh`, then `node tools/fronts/page.mjs all`.
- `bash tools/fronts/check.sh <slugs>` has to say 0 bad. "The page jumps while it loads" can be this computer being busy: run it once more alone.
- Pictures and clip of one place: `node tools/fronts/show.js <slug>`, half a minute each.
- "No still picture could be made" after a build is also a busy computer: build that one again.

## To ask the owners
- **Hours unknown or different everywhere:** Auto-Mated, Bruhm's, John's Foreign Car, P & L (opening time), Ultraflex, Camelot, Planet X, Adams Kitchens, A Better Companion, Agape (Tuesday and Wednesday start), Joy Dental (Monday, Wednesday, weekend), Main Street Barbers, Salon 941, Anna's Nails, Curley, Garick, Singer, Mitrano, All Things Beauty, MG Fitness, Bill's (weekend), Skin Glow, Town Cobbler, Fringe on Main.
- **List of services partly guessed:** Catch the FUNk, Animal Attraction, Gigliotti, Foundry Street, AM Detail, Boston Planter, Able Concrete, American Concrete, Danoff, Pilot, Unified, Steven Vinci, Roberto Landscaping, Daniel's, Stylish Ten, All Things Beauty, Mitrano, Howe's, Joy Dental.
- **Still open?** Auto-Mated, P & L, Roberto Brothers, Light It Up, Steven Vinci, Daniel's, Stylish Ten, Skin Glow, Able Concrete, American Concrete.
- **Two numbers or two addresses:** Planet X (520) 305-0242 or (978) 406-9063. Woodmaster's shirts say (781) 245-4360. Able: 245-1518 in one list. Singer 607 or 599 North Ave. Taylor Moving 90 or 94 New Salem St. IDeal EyeCare Suite 201 or 202. American Concrete and Roberto Brothers share 87 New Salem St.
- **Names:** Izumi or Izumi Yuki. New Beginnings or First Class Tattoo Removal.
- **Prices to confirm:** Today's Fitness $49.99 or $45. Gina's $30 Brazilian on their booking page looks like a typo, so it's not shown. House of Pizza's come from a delivery app.
- **Photos Sean could take:** Daniel's (no sign or photo), Gigliotti's sign, Garick's office, Taylor's trucks, Keane's finished work, Wakefield Music's studio.
- **Photo permission:** Lisa Howitt, The Home Group, A Better Companion, Adam's, Bare By Tal.
- **License numbers** for the plumbers and electricians. None is claimed on a page.
