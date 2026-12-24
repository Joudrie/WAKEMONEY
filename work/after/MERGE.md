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
- **Printed sheets:** new `Agreement`, `Agreement-sample`, `Receipt`, `Talk-sheet`, `Talk-sheet-sample` and a new `Price-card`

## Prices and plans (your order from Dec 24)
- $800 everywhere, $750 with both discounts, $700 for just the website, $950 for everything. The lowest number isn't on any page.
- Every price and rule is on `documents/1-plans`. The scripts, the talk sheet, the agreement, the receipt, the reminders, the board and both prompts say the same thing.
- **New sheet:** `Price-card.pdf`, two sides. `tools/card.js` makes it again if a price changes.
- **The old prices are gone:** $10 a month, $99, $35, $60, flyers, ads, Instagram set-up, 3D piece, $50 off or $50 cash for sending a friend.
- `one-price.mjs` takes the old prices off the leads, so owners can't find them in the site's files. **Chat 2 has to leave those five fields (x, m, s, l, j) out of any new list,** or run it again after.

## The plan starts the day it's live, not 30 days after
You were asking Sean about 30 days after. **Please don't.** Massachusetts treats a free start that turns into a bill as a trial offer, and that needs exact dates in writing before they sign. We don't know the live date yet. So it starts, and the first payment is due, the day it's live. The rule is [940 CMR 38.05](https://www.law.cornell.edu/regulations/massachusetts/940-CMR-38-05), read December 24, 2026.

It's written for people buying for themselves, not for a business. The agreement follows it anyway:
- The price, that it renews by itself, and how to stop are on the front, next to their initials
- They pick text or email for reminders
- A written reminder goes out 5 to 30 days before their last day to stop. The board says when
- They can stop by text, email, a call or in person
- $5.99 after the first year, with 30 days' notice in writing

## Waiting for Sean's yes
Built so either answer is one small change.
1. **Six switches in the agreement.** `const RULE={reuse:0,sold:0,rounds:0,person:0,refund:0,change:0}` in `app.js`. Change a 0 to 1, then print new PDFs. All six on still fits on one sheet. The first five are explained in **Holes in the agreement**. **`reuse` matters most:** chat 5 is making templates, and today's agreement gives "all my rights" to the first customer who pays. `change` adds one small change a month to Year-round.
2. **The plan is already picked** on the form (Fix-it, $50 a year). To stop that, change the starting value of `plan` in `app.js` to 0.
3. **Asking for a plan when somebody pays a low price.** It's one line in the talk sheet page and one in the push back page.
4. **Keeping plan customers on our own hosting.** Not built. The pages still move every paid website to the owner's own account.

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
- `instructions/1b-ask-first` has the old animation prices ($100, $150 and $200). It's $100 to turn their photos into an animation, and there's no 3D price anymore.
- `instructions/2-after-yes` has steps for putting a website live. When chat 1's `going-live` guide is done, point to it there.
- `instructions/3-where-next` says ask for a review the day it goes live. The new pages say the day they've paid in full.
- The 18 old drafts in Gmail are the old words. Don't send those.

## Two things to know
- After a "no," that place's front page stays online with their name and photos. We only say to take it down if they ask.
- Anybody can open **Holes in the agreement.** It's written so that's fine, but it's Sean's call.
