# For the command chat: how to put chat 4 in

Everything is in `work/after/`. Nothing in `docs/`, `private/` or anybody else's folder was committed.

## Do this
```
cp -r work/after/docs/* private/docs/
cp work/after/files/*.pdf private/files/
cp work/after/lists/prices.json private/prices.json
cp work/after/app/{app.css,app.js,maker.js} private/app/
node work/after/lists/one-price.mjs private
node tools/site.mjs build
```
Other chats changed `app.js` or the same pages? Then compare first. The files here started from commit `7d2a4d5`.

Tests: copy `work/after/tests/*.test.js` into `tools/shop/tests/`, run `tools/shop/setup.sh`, then each `node ~/shop/<name>.test.js`.

## Pages
- **New:** `scripts/3b-emails-after-the-call`, `scripts/4a-write-back`, `scripts/6-reminders`, `documents/1a-throw-in`, `documents/2-agreement-holes`, `instructions/4-share-the-board`
- **Replace the old ones:** `scripts/1-calls`, `2-approaches`, `2a-meeting`, `3-emails`, `3a-first-emails`, `4-pushback`, `5-numbers`, `documents/1-plans`, `instructions/2-after-yes`
- **Printed sheets:** new `Agreement`, `Agreement-sample`, `Receipt`, `Talk-sheet`, and a new `Talk-sheet-sample`

## One price
- $800 everywhere, $750 with both discounts, $700 with the $50 off. The lowest number isn't on any page.
- `prices.json` is new: no prices by type, and both prompts are rewritten around the one price.
- `one-price.mjs` takes the old prices off the leads, so owners can't find them in the site's files. **Chat 2 has to leave those five fields (x, m, s, l, j) out of any new list,** or run it again after.

## Agreement: five switches
`const RULE={reuse:0,sold:0,rounds:0,person:0,refund:0}` in `app.js`. All off until Sean says yes. Change a 0 to 1 to turn one on, then print new PDFs. They're explained in **Holes in the agreement**. **`reuse` matters most:** chat 5 is making templates, and today's agreement gives "all my rights" to the first customer who pays.

## The emails and the new front pages
The emails say what's on each page today, useful part first. When chat 3 changes the layout, these have to stay or the email is wrong:
- What each email names: hours, prices, the main button, their photos and logo
- One small thing happens when you tap the moving piece. Most second emails say "tap it"
- Joy Dental: Meet the dentist, patient forms, insurance. Catch the FUNk: Sign up. Laura's: Text Laura. Felinos: the 10 second game button

## Wrong on the leads list
I didn't touch the lists. These need fixing:
- **Joy Dental:** the card says you can't tell who the dentist is. Their About page says.
- **Primp Salon:** the address is primpmeplease.com.
- **Paul W Taylor Co:** their website has an email, info@taylormoving.com, and says 90 New Salem St.
- **Woodmaster:** the crew shirts say (781) 245-4360.
- **Able Concrete:** second number (781) 245-1518. **Mitrano:** second number (781) 858-9183.
- **Danoff:** Facebook says (617) 833-5252. **New Beginnings:** Facebook says (978) 328-9590.
- **Gregory's Graphics:** don't use gregorysgraphics.com.
- **Harvest Catering:** different address, and may not be open anymore.
- **Daniel's Barber Shop:** the list has a closed store at the same address.

## Not mine, but out of date
- `instructions/1-plan` still says $1,000 by December 28. First calls are January 5.
- `instructions/3-where-next` says ask for a review the day it goes live. The new pages say the day they've paid in full.
- The 18 old drafts in Gmail are the old words. Don't send those.

## Two things to know
- After a "no," that place's front page stays online with their name and photos. We only say to take it down if they ask.
- Anybody can open **Holes in the agreement.** It's written so that's fine, but it's Sean's call.
