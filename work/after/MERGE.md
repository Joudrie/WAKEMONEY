# For the command chat: how to put chat 4 in

Everything is in `work/after/`. Nothing in `docs/`, `private/` or anybody else's folder was committed.

## Do this
```
cp -r work/after/docs/* private/docs/
cp work/after/files/*.pdf private/files/
cp work/after/lists/prices.json private/prices.json
cp work/after/app/{app.css,app.js,maker.js} private/app/
node work/after/lists/one-price.mjs private
node work/after/lists/old-pages.mjs private
node tools/site.mjs build
```
Other chats changed `app.js` or the same pages? Then compare first. The files here have everything up to commit `18de499`, with the "Questions for the owner" button.

**Ready to merge.** Tried on a clean copy of your branch at `18de499`, and every test passed there.

**The read-through is done.** What didn't match, and who fixes it: `work/4-path-check.md`. `old-pages.mjs` brings three older pages up to date (`1-plan`, `1b-ask-first`, `3-where-next`). They aren't mine, so leave that line out if you'd rather not.

**Newest: online ordering prices.** Pages, prompts, price card, talk sheet and `1b-ask-first`. The agreement is the same as in `b8a7af1`. Built and tested on top of `324107a`: Chat 8's `site.test.js` is 501 good, 0 bad. One line for Chat 8's `prices.json` is in `work/4-path-check.md`.

**The agreement's words changed in `b8a7af1`,** so every copy of the PDFs has to be the new one, the binder's too.

**Chat 8's build** needs a folder for the two new sheets in `tools/team/where.json`, under `files`:
```
"Agreement-large-print.pdf": ["papers", "Blank agreement, large print", "Same words, easier to read. 5 pages"],
"Agreement-sample-large-print.pdf": ["papers", "Sample agreement, large print", "Filled in with a made-up business"],
```

Tests: copy `work/after/tests/*.test.js` into `tools/shop/tests/`, run `tools/shop/setup.sh`, then each `node ~/shop/<name>.test.js`.

## Pages
- **New:** `scripts/0-book-it`, `scripts/0a-close-it`, `scripts/2b-walk-in`, `scripts/3b-emails-after-the-call`, `scripts/4a-write-back`, `scripts/6-reminders`, `documents/1a-throw-in`, `documents/2-agreement-holes`, `instructions/4-share-the-board`
- **Replace the old ones:** `scripts/1-calls`, `2-approaches`, `2a-meeting`, `3-emails`, `3a-first-emails`, `4-pushback`, `5-numbers`, `documents/1-plans`, `instructions/2-after-yes`
- **Printed sheets:** new `Agreement`, `Agreement-sample`, `Receipt`, `Talk-sheet`, `Talk-sheet-sample` and new `Price-card` and `Helper-agreement`
- **Large print:** `Agreement-large-print` and `Agreement-sample-large-print`. Word for word the same as the small one, 13 point, 5 pages, about an inch on each side for the holes. The binder gets the first one. Print it on one side. The form on the team site has its own **Large print** button

## Prices and plans (your order from Dec 24)
- $800 everywhere, $750 with both discounts, $700 for just the website, $950 for everything. The lowest number isn't on any page.
- Every price and rule is on `documents/1-plans`. The scripts, the talk sheet, the agreement, the receipt, the reminders, the board and both prompts say the same thing.
- $800 is website and photos, $700 is just the website, and the packages are for one location, the way you wrote it. More than one place and they want photos? $150 on top.
- **I picked one thing:** "a lower price comes with Year-round" means they pay for Year-round, $100 a year or $10 a month. They can stop it any time, so it's a strong ask, not a guarantee.
- **New sheet:** `Price-card.pdf`, two sides. To make the sheets again: `node work/after/tools/pdfs.js "$PWD" /some/folder/` and `node work/after/tools/card.js "$PWD" /some/folder/Price-card.pdf`, after a build.
- **The old prices are gone:** $10 a month, $99, $35, $60, flyers, ads, Instagram set-up, 3D piece, $50 off or $50 cash for sending a friend.
- `one-price.mjs` takes the old prices off the leads, so owners can't find them in the site's files. **Chat 2 has to leave those five fields (x, m, s, l, j) out of any new list,** or run it again after.

## How the plans work
It's all in, the way you wrote it: Fix-it covers broken things, Year-round adds one small change a month and the four looks at $100 a year or $10 a month, it starts 30 days after the site is live, plan customers stay on our free hosting, and a lower price comes with Year-round.

**Three things to know**
1. **Never say "first month free."** Starting 30 days later is fine. A free start that turns into a bill is a trial offer in Massachusetts, and that needs exact dates in writing before they sign. Please keep those words off every page. [940 CMR 38.03](https://www.law.cornell.edu/regulations/massachusetts/940-CMR-38-03) and [38.05](https://www.law.cornell.edu/regulations/massachusetts/940-CMR-38-05), read December 24, 2026.
2. **Cloudflare holds 100 websites on one account,** and practice ones count. [They say](https://developers.cloudflare.com/pages/platform/limits/) they don't usually raise it. That's fine for now, but 100 plan customers is the goal, so chat 1 should plan for it.
3. **A plan that renews by itself has rules.** They're written for people buying for themselves, not for a business. The agreement follows them anyway:
   - The price, that it renews by itself, and how to stop are on the front. They put their initials next to it or cross it off
   - They pick text or email for reminders
   - A written reminder goes out 5 to 30 days before their last day to stop. The board says when
   - They can stop by text, email, a call or in person
   - $5.99 after the first year, with 30 days' notice in writing

## New people calling for Sean
- **Town:** `wm-town` holds the town's name, the same as chat 8 saves it. With one picked, the board and the lists start on that town, and **Show every town** opens the rest. From code: `WM.me.myTown()`, `setTown(number or null)`, `setMe(name)`, and `askTown()` and `askMe()` open the sheets.
- **The board:** any number of people. It counts calls, booked and sales for each one. It's switched off for sharing (`const SHARE=''` in `app.js`), so nobody signs in to anything and nothing leaves the phone. Sean turns it on later with **Share the board**.
- **Interested** is chat 8's button. It marks a business as `ring`, which the board shows as **Call booked**.
- **Name:** one key, `wm-me`. Once it's set, every script, card and voicemail uses it. Anybody who isn't Sean says "I'm Dana, I work with Sean Joudrie," never "I live in Wakefield" or "I design websites." It's `helps()` in `app.js` and `via()` in `maker.js`. **Chat 8: keep those when you redo the screens.** `tests/caller.test.js` checks it on every script.
- With no name yet, **Book it** shows [your name] so nobody reads Sean's name as their own.
- Emails come from Sean, so a caller's card says to get the address and text it to Sean.
- **Sean signs last.** It's on the agreement, in Close it, and on the helper agreement.
- **Don't promise commission on any screen.** Only a cut isn't safe in either state. It's in `work/4-paying-callers.md`, and that one stays off the team site.
- `Helper-agreement.pdf` comes from `tools/helper.html`. To print it again: `node work/after/tools/helper.js /some/folder/Helper-agreement.pdf`

## Waiting for Sean's yes
**Five rules for the agreement.** `const RULE={reuse:0,sold:0,rounds:0,person:0,refund:0}` in `app.js`. Change a 0 to 1, then print new PDFs. All five on still fits on one sheet. They're explained in **Holes in the agreement**. **`reuse` matters most:** chat 5 is making templates, and today's agreement gives "all my rights" to the first customer who pays.

Fix-it at $50 a year is already picked on the form. To change that, it's the starting value of `plan` in `drawCon`.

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
