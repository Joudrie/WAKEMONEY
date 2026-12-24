# From the first call to paid in full: what didn't match
Read December 24, 2026, as a brand new caller, as an owner who doesn't trust websites, and once just for the numbers. It covered the scripts, the agreement, the binder (`claude/chat-9-binder`, `af58a00`), Chat 8's guides (`8e2479f`) and joudrie.github.io.

**The big things match:** every price, both $25 discounts, the payment tables, the plans, two rounds of changes, 30 days then offline, refunds, Sean signs last, the phone and the email.

## Fixed, mine
- **The walk-in** had a caller saying "that's me, my name is on the business," signing for Sean and taking the money. It has its own part now for people who aren't Sean, and Sean's other pages point callers to Book it and Close it.
- **Close it** told callers to ask for a private number, on a page owners can open. Now it only says "can't do their number? Text Sean."
- **"Once it's finished, the whole price is owed"** was only in the agreement. Owners hear it out loud now, before they sign.
- **Where the website lives on a plan** (Sean's account, moved to theirs free when they stop) is said out loud too.
- **A plan picked later** started that same day. Everything else says 30 days after it's live, so now it does, in the texts and on the board.
- **The $800 sample** left out the photos. So did the talk sheet.
- **The agreement** has boxes for two places or more and for the works. It says they get a copy of the files, and that they don't send photos if Sean's taking them.
- **"Pay it all today"** is "up front" everywhere. **"A month of posts"** is "a month of post ideas," because they post it.
- **More than one location** starts at $1,000 everywhere, and photos are $150 more.
- **The price card** says "I," not "we," and shows the web address bill, about $10 to $20 a year.
- "It's just me" didn't fit once somebody else calls. Taking a site offline uses Chat 1's one line now. Old menu names are gone.

## Chat 9, the binder
1. **Use the new `Agreement.pdf`** from `work/after/files/`. The words changed. The large print one too, if it's in there.
2. **The order.** Put **What it costs** after **Let's build yours**, the way the walk-in goes. Take the plan line off **It's yours**, because the plan comes after the price.
3. `talk.md`: the price needs "It's $25 off for cash or check, and $25 off if you pay it all up front." The cover needs a line for somebody who isn't Sean: "That's Sean. Sean's name is on the business."
4. **"Your spot on Google. So people find you on the map"** promises a spot, and the agreement says we can't. Say "Your Google listing, set up or fixed."
5. **Order for pickup:** add "Opens your Toast or Square page. They charge their own fee."
6. **Other things we can add** has no prices, so owners asked right away. Small ones next to each would do it.
7. **Ready by** on the wipe-off page is a promise. The agreement says **First look around**.
8. "Done in a few days" should be "Most are done in a few days."
9. The cover says Sites by Sean Joudrie and the agreement says Sean Joudrie. That's for Sean, below.

## Chat 7, Sean's website
1. **"Once it's paid for, the website and the web address are in your name"** sounds like Sean keeps the address until then. Say "The web address is in your name from the first day. Once it's paid for, the website is yours too." It's on the front page and in the questions.
2. **"If you're not on a plan, I tell you what it costs before I touch it."** Add "The first 7 days are free if something I built isn't working."
3. **"I've lived in Wakefield my whole life"** should be "pretty much my whole life," like the emails.
4. **"What does it cost each year?"** Give the number: about $10 to $20, on their card, to that company.
5. **Plans:** say they renew by themselves, a text stops them, and the website stays up.
6. **"What if I don't like it?"** Say two rounds of changes before it goes live, and once it's finished the whole price is owed.
7. Three questions this owner had that aren't there: What if I sell the place? What if something happens to you? How fast do you answer? The words are in **When they push back**. The answer to the last one is "usually within 2 days."
8. "Done in a few days" should be "Most are done in a few days."
9. "It goes online with your name on it, not mine" doesn't match **Where to go next**, which puts Sean's name at the bottom if the owner's fine with it. Taking out "not mine" fixes it.

## Chat 8, the team site
It builds with the new files, and `site.test.js` is 262 good, 0 bad with all 26 towns.
1. `where.json` needs the two large print sheets. The lines are in `MERGE.md`.
2. **Guide 9:** "$25 off, offer it to everybody" sounds like it's on a $25 fix too. Say it's on the website or package, not plans or extras.
3. **Guide 11:** "Once that's in, I'll put everything in your name" should be "Once that's in, it's all yours."
4. **Guide 2:** "if you pay it all today" is "up front" now, and more than one is "starts at $1,000, photos are $150 more."
5. **Guide 5:** add "free the first 7 days if something we built isn't working."
6. **Guides 1, 3, 9 and 14** are Sean's steps. A caller who opens them takes the money and signs. Put "For Sean. Calling for Sean? Use Book it and Close it" on top.
7. **Guide 16:** Move to a new phone is under **How do I...?**, not at the bottom of the home page.
8. **The caller's card** has nothing for "call back Tuesday at 10." Book it tells them to write down the name and the time.
9. **"Month of posts"** in `prices.json` and `pics.js` is "month of post ideas" now. The binder line says 14 pages and it has 17.

## The older pages
`1-plan`, `1b-ask-first` and `3-where-next` still had old prices, old dates and old menu names. This fixes 11 lines, and it's safe to run twice:
```
node work/after/lists/old-pages.mjs private
```

## Online ordering, decided December 24
In the price: an Order button to what they already use, or orders by text with pay at pickup. Card orders on Square: $75, or $100 for more than one location. It's in every script, sheet and page of mine, and in `old-pages.mjs` for `1b-ask-first`. Left for others:
1. **Chat 8,** `tools/team/prices.json`, under `rows`:
```
["Card orders on Square", "$75", "$100", "We set it up with them. An Order button, or orders by text, is in the price"]
```
2. **Chat 1, the question sheet.** It still calls ordering set up from nothing an extra (`XB`, `syncX`). Orders by text are in the price now. Card orders on Square go in `COST`: $75, $100. The website maker already does orders by text (`"order": { "how": "text", "pay": 1 }`).
3. **Chat 9, the binder.** Order for pickup: add "No ordering now? Orders come to your phone as a text." The new price card and talk sheet are in `work/after/files/`. The agreement didn't change.

## Only Sean can decide
1. The five agreement rules in `2-agreement-holes`, still waiting.

Decided by the command chat until Sean says otherwise: the name stays "Sites by Sean Joudrie," and "once it's finished, the whole price is owed" stays, said out loud before they sign.
