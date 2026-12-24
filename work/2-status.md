# Chat 2 status
Dec 24, 2026. Sean's calls are ready: 344 names, 18 days.

## Done
- **The call plan:** `work/leads/call-plan.md`. 344 names over 18 days, 20 a day, January 5 to January 29. No Saturdays, no January 18 (holiday). Every one was looked up twice, and a script opened their website again. Where the Yellow Pages list them, the phone was held against that too. Wakefield 58, Peabody 48, Malden 45, Medford 44, Woburn 39, Saugus 24, Melrose 17, Reading 14, Stoneham 12, Lynn 12, Lynnfield 8, Danvers 8, Salem 8, Beverly 7.
- **Proof they're open (✓, something dated from the last 12 months):** 114 of the 200 names on days 1 to 10, 145 of 344 in all. Every name on days 1 to 10 got an extra search for it. The rest only have listings that agree, so a few may turn out closed.
- **1082 businesses looked up one by one**, in `work/leads/fixes.json`, each with its sources. 348 are worth a call. The rest: 148 already have a good site, 432 we couldn't prove are open, 44 moved or closed, 110 have a site we couldn't open, a number we couldn't confirm or are a double.
- **Lynn, Danvers, Beverly and Salem are in.** Chat 6 did the first look, this chat did the second.
- **Peabody, Medford and Malden are in** (`work/leads/<town>/town.json`): 11,477 businesses.
- **Phones that don't match are off the plan** until the right number is proven: Principe & Strasnick, P.c (Sau-571), T&J Auto Service, Inc (Mal-725), Dynamic Insulation Inc (Bev-1555), Sublime Construction Corp (Lnn-1118). M-Fal Masonry, General Plumbing & Heating and Am Cleaning aren't on any day either.
- **Emails cleaned in the seven old towns:** 285 businesses had an address with nothing of the business in it. `apply.mjs` empties those (`work/leads/no-mail.json`). No phone number was touched.
- **"add Danvers"** works in any chat: `.claude/skills/add-town/`.
- No list for Cam, because of the December 24 order. When Cam starts, add Cam to `who` in `work/leads/plan.json` with the South Shore towns and run `plan.py`.

## Left
- **Monday, January 4:** run `node .claude/skills/add-town/verify.js`, look at what it says about days 1 to 3, fix or put on `hold`, then `plan.py`. It swaps in the next name of the same kind. Nothing starts this by itself: somebody has to type "continue" here that day.
- **176 greens in Beverly (34), Danvers (14), Lynn (100), Salem (28)** that chat 6 hasn't looked at. Once it has: `from.py`, then the second look.
- **103 just under green (65 to 69%)** in Medford and Malden. `greens.py Medford` and `greens.py Malden` list them.
- When all 344 are called, that's where new names come from.

## For the command chat
Put it on the site with:
```
node tools/site.mjs open && node .claude/skills/add-town/apply.mjs && python3 tools/sheet.py && node tools/site.mjs build
```
- **Lynn needs one line in `tools/sheet.py`.** It would get the same ID letters as Lynnfield, so it has its own `code` in `towns.json`. This line fixes it: `OWNC = {t['n']: t.get('code') for t in J('towns.json')}; CODE = [OWNC.get(t) or t.replace(' ', '')[:3] for t in TOWN]` Until it's in, `apply.mjs` leaves Lynn out and says so. Nothing breaks.
- Building again also takes out the emails above and one street address we don't print (`work/leads/no-address.json`).
- `README.md`, "add a town": point it at the skill.
- Look at these front page cards by hand:
  - Phones that don't match: Principe & Strasnick (card says 231-9191, most listings say 233-9191), M-Fal Masonry (279-4567 or 774-302-9789), General Plumbing & Heating (438-3333 or 396-3809), Am Cleaning (617-610-0321 or 781-289-6500).
  - New Beginnings in Wakefield is now First Class Tattoo Removal, (339) 999-1200.
  - Mitrano Hair Salon moved to 56 General Way, Reading.
  - MG Fitness has a good new site, mgfitnesswakefield.com. Don't pitch it as broken.
  - Their site is fine, so weak leads: Joy Dental Care, Bill's Lock & Key, Wakefield Music, North Ave Diner.

## Learned
- About one in six names that passed the first look failed the second: a good site under another address, a moved shop, a number that belongs to somebody else.
- One search a name for something dated finds the ones that quietly closed. A Birdeye page often shows the date of the newest Google review. The insurers' lists of registered body shops (Safety, Plymouth Rock) prove a whole trade in one go.
- Guessing the web address (`probe.py`) and reading the Yellow Pages (`listings.py`) cost no searches and find what the records miss. Do both before any agent starts. At the end, `cross.py` compares the call plan with the Yellow Pages.
- Agents write "unsure" when they only couldn't search. Take those out, or the name never gets looked at again.
- The records are weakest on home daycares, solo electricians and painters: no website, no listing, nothing to check without a search.
- Facebook always asks for a login, so "I couldn't find a website for you" is the honest line, not "you have nothing online".
- A site that shows us a robot check, or doesn't load for us, can work fine on a real phone. Those are `ask`, never "your site is down".
