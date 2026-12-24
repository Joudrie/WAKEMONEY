# Chat 4 status: everything after the first call
Branch: `claude/gifted-cannon-0ojdtk`. Started December 24, 2026.

## Done
1. **What to write back:** `docs/scripts/4a-write-back.md`. Answers to what owners say, when to follow up, when to stop.
2. **First emails:** `docs/scripts/3a-first-emails.md` (34 places we have an email for) and `3b-emails-after-the-call.md` (46 we don't). A second reader checked all 80.
3. **The meeting sheet:** `files/Talk-sheet.pdf` to print, `Talk-sheet-sample.pdf` filled in.
4. **Holes in the agreement:** `docs/documents/2-agreement-holes.md`. New printed copies in `files/`.
7. **Reminders:** `docs/scripts/6-reminders.md`.

**Orders from December 24, done:** one price ($800) in every script, sheet and page. `docs/documents/1a-throw-in.md` is the list of small free extras. The emails put the useful part first and the moving piece second.

A fresh reader played it all through as Sean and found 34 spots to fix. All fixed.

**Plans, extras and referrals, done** in every page and all the printed sheets.

**A new person can start in 5 minutes**
- `docs/scripts/0-book-it.md`: the short call. A pretend new caller tried it, and what they got stuck on is fixed.
- `docs/scripts/0a-close-it.md`: the whole sale, the same way.
- `files/Helper-agreement.pdf`: one page, pay left blank. `tools/helper.html` is where the words are.
- `work/4-paying-callers.md`: what the law says about paying callers. **Only a cut isn't safe in either state.** Not on the team site on purpose.
- Every script goes by who's calling. Only Sean says "I live in Wakefield." Everybody else says "I work with Sean Joudrie." Test: `tests/caller.test.js`.

**The walk-in with the binder:** `docs/scripts/2b-walk-in.md`.

**The plan reminders on the board,** done and tested.

**The board for any number of people,** done and tested. Everybody has their own name and town. It counts calls, booked and sales for each one.

**"A few days"** is in the agreement, the short version, the scripts and the prompts.

**Large print agreement:** `files/Agreement-large-print.pdf`. Same words, 13 point, 5 pages, room for three holes.

**Read the whole path as a new caller and as an owner,** and fixed what was mine. The list for the other chats is `work/4-path-check.md`.

## Ready to merge
I put everything into a clean copy of the command chat's branch, the way `MERGE.md` says, and ran the tests there. 0 bad:
- Board 1,146 checks. Script maker 249,420 scripts. Callers' names 15,555.
- Pages, swipe cards, day list, lists, agreement.
- Chat 8's new site builds with it, once the two large print sheets have a folder. Their own tests on it: 262 good, 0 bad, with all 26 towns.

Sharing is switched off, so nobody signs in to anything.

**Not tested:** a real iPhone, Safari, and Google's screens for sharing the board. `reach.test.js` needs Sean's own website next to it, so it didn't run.

## Left
- Sean's yes on sharing the board, about 5 minutes on a laptop: `docs/instructions/4-share-the-board.md`.
- Sean's yes or no on the five agreement rules: `docs/documents/2-agreement-holes.md`.
- **The price for setting up ordering.** The command chat asked Sean about $200. When there's an answer, it goes in these at once: `2-after-yes` (number 3, ordering), `0a-close-it` (part 1), `2b-walk-in` (the Order button), `1-plans` (a new line), `lists/old-pages.mjs`, and Chat 8's `prices.json`. Until then the scripts say "let me check the price with Sean."
- **Decided by the command chat until Sean says otherwise:** the name stays "Sites by Sean Joudrie," with the $60 town certificate on Sean's list. "Once it's finished, the whole price is owed" stays, said out loud before they sign.

## For the command chat
`MERGE.md` in `work/after/` says how to put it in.

## Learned
- 22 of the 34 emails are on a page the business runs. The other 12 say to ask on the phone.
- The agreement held up. The biggest gap is that "all my rights" would give the first customer the template too. That's a yes or no for Sean.
- Taking off the web address isn't enough to take a site down. Chat 1's `site-live` puts up a "taking a break" page, so the scripts use that.
- A page in Sean's own voice gets read by callers too. Say who it's for on top.
- "Sites by Sean Joudrie" most likely needs a town certificate, $60 for four years.
- Tables on the team site were showing as raw text. The new app fixes it.
