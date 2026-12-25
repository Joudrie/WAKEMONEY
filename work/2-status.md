# Chat 2 status
Dec 25, 2026. Sean's calls are ready: 371 names, 19 days.

## Done
- **The call plan:** `work/leads/call-plan.md`. 371 names over 19 days, 20 a day, January 5 to February 1. No Saturdays, no January 18 (holiday). Every one was looked up twice, and a script opened their website again. Where the Yellow Pages list them, the phone was held against that too. Wakefield 58, Peabody 48, Malden 44, Medford 42, Woburn 36, Lynn 36, Saugus 21, Salem 17, Melrose 16, Stoneham 12, Reading 12, Beverly 11, Danvers 10, Lynnfield 8.
- **Proof they're open (✓, something dated from the last 12 months):** 116 of the 200 names on days 1 to 10, 161 of 371 in all. Every name on days 1 to 10 got an extra search for it. The rest only have listings that agree, so a few may turn out closed.
- **1258 businesses looked up one by one**, in `work/leads/fixes.json`, each with its sources. 381 are worth a call. The rest: 184 already have a good site, 515 we couldn't prove are open, 49 moved or closed, 129 have a site we couldn't open, a number we couldn't confirm or are a double.
- **Lynn, Danvers, Beverly and Salem are done.** Every green in them got its first look, 160 from Chat 6 and 176 from this chat, and the good ones got the second look here.
- **Days 1 to 18 are locked** (`locked` in `plan.json`): nobody moves by himself, only gaps get filled, and new names go after January 29.
- **Every name we say has no working website got one more search, only for that**, and a script tried about 43,000 addresses. 11 already had one and are off: Safari Landscaping, Apex Remodeling and Saugus Dental Center (Chat 3 found those), MyGlass/Woburn Glass, Casella Snow Plows, A Pet's Choice, McLaughlin Weatherization, Joseph Di Tullio DMD, Waterworks Mechanical, Solutions Auto Repair and Like a Boss Barber Shop. Three more are on `hold`: John Cacciatore Plumbing and Al's Auto Repair (the phone may be somebody else's) and Crowley's law office (may have joined another firm). Super Kleen has no fresh proof, so it moved to January 20.
- **Peabody, Medford and Malden are in** (`work/leads/<town>/town.json`): 11,477 businesses.
- **Phones that don't match are off the plan** until the right number is proven: Principe & Strasnick, P.c (Sau-571), T&J Auto Service, Inc (Mal-725), Dynamic Insulation Inc (Bev-1555), Sublime Construction Corp (Lnn-1118), Barrera & Sons Autobody & Repair (Lnn-1669), Pegasus Auto Repair Llc (Sal-375), Trahant Roofing (Lnn-1936), John Cacciatore Plumbing & Heating Inc (Mal-1378), Al's Auto Repair (Dan-898), Law Office of William F Crowley (Rea-473). M-Fal Masonry, General Plumbing & Heating and Am Cleaning aren't on any day either.
- **Emails cleaned in the seven old towns:** 285 businesses had an address with nothing of the business in it. `apply.mjs` empties those (`work/leads/no-mail.json`). No phone number was touched.
- **"add Danvers"** works in any chat: `.claude/skills/add-town/`.
- No list for Cam, because of the December 24 order. When Cam starts, add Cam to `who` in `work/leads/plan.json` with the South Shore towns and run `plan.py`.

## Left
- **Monday, January 4:** the command chat messages this chat that morning. Then run `node .claude/skills/add-town/verify.js`, look at what it says about days 1 to 3, fix or put on `hold`, then `plan.py`. It swaps in the next name of the same kind.
- **598 just under green (65 to 69%)** in Lynn (173), Salem (121), Beverly (106), Danvers (95), Malden (69), Medford (34). `greens.py Medford` lists Medford's, and so on.
- When all 371 are called, that's where new names come from.

## For the command chat
Put it on the site with:
```
node tools/site.mjs open && node .claude/skills/add-town/apply.mjs && python3 tools/sheet.py && node tools/site.mjs build
```
- **Lynn needs one line in `tools/sheet.py`.** It would get the same ID letters as Lynnfield, so it has its own `code` in `towns.json`. This line fixes it: `OWNC = {t['n']: t.get('code') for t in J('towns.json')}; CODE = [OWNC.get(t) or t.replace(' ', '')[:3] for t in TOWN]` Until it's in, `apply.mjs` leaves Lynn out and says so. Nothing breaks.
- Building again also takes out the emails above and the street addresses we don't print, most of them home daycares (`work/leads/no-address.json`).
- `README.md`, "add a town": point it at the skill.
- Look at these front page cards by hand:
  - Phones that don't match: Principe & Strasnick (card says 231-9191, most listings say 233-9191), M-Fal Masonry (279-4567 or 774-302-9789), General Plumbing & Heating (438-3333 or 396-3809), Am Cleaning (617-610-0321 or 781-289-6500).
  - New Beginnings in Wakefield is now First Class Tattoo Removal, (339) 999-1200.
  - Mitrano Hair Salon moved to 56 General Way, Reading.
  - MG Fitness has a good new site, mgfitnesswakefield.com. Don't pitch it as broken.
  - Their site is fine, so weak leads: Joy Dental Care, Bill's Lock & Key, Wakefield Music, North Ave Diner.

## Learned
- About one in six names that passed the first look failed the second: a good site under another address, a moved shop, a number that belongs to somebody else.
- Two looks still missed 11 good websites. A search for only that (name, town, "official website") found 6 more after Chat 3's three, and `probe.py --wide` found two the search missed. Do both: `hunt.md` in the skill.
- One search a name for something dated finds the ones that quietly closed. A Birdeye page often shows the date of the newest Google review. The insurers' lists of registered body shops (Safety, Plymouth Rock) prove a whole trade in one go.
- Guessing the web address (`probe.py`) and reading the Yellow Pages (`listings.py`) cost no searches and find what the records miss. Do both before any agent starts. At the end, `cross.py` compares the call plan with the Yellow Pages.
- Agents write "unsure" when they only couldn't search. Take those out, or the name never gets looked at again.
- About one in four of the last greens was worth a call. Names with only a Facebook page mostly couldn't be proven: Facebook asks for a login and no listing shows the number.
- A home daycare's license page has the person's name and street on it. `merge.py` links the town's list instead, and `no-address.json` keeps the street off our pages.
- The records are weakest on home daycares, solo electricians and painters: no website, no listing, nothing to check without a search.
- Facebook always asks for a login, so "I couldn't find a website for you" is the honest line, not "you have nothing online".
- A site that shows us a robot check, or doesn't load for us, can work fine on a real phone. Those are `ask`, never "your site is down".
