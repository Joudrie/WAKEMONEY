# Chat 2 status
Dec 24, 2026. Sean's first 200 calls are ready.

## Done
- **922 businesses looked up one by one**, in `work/leads/fixes.json`, each with its sources. 344 are worth a call. The rest: 119 already have a good site, 339 we couldn't prove are open, 37 moved or closed, 83 have a site we couldn't open or a number we couldn't confirm.
- **Every green in all ten towns**, and the old "Not sure" ones.
- **The call plan:** `work/leads/call-plan.md`. 200 names over 10 days, 20 a day, January 5 to January 19. No Saturdays, no January 18 (holiday). Every one was looked up twice, and a script opened their website again. Where the Yellow Pages list them, the phone was held against that too. **59 have proof from the last 12 months that they're open (✓).** The other 141 only have listings that agree, so a few may turn out closed. Wakefield 59, Woburn 40, Saugus 27, Peabody 21, Melrose 17, Reading 15, Stoneham 13, Lynnfield 8. Another 144 wait under "Next", looked up once.
- **Peabody, Medford and Malden are in** (`work/leads/<town>/town.json`): 11,477 businesses.
- **"add Danvers"** works in any chat: `.claude/skills/add-town/`. The scripts ran for all three towns and from a clean copy.
- No list for Cam, because of the December 24 order. When Cam starts, add Cam to `who` in `work/leads/plan.json` with the South Shore towns and run `plan.py`.

## Left
No green is left. Extra, when web searches are free (about 1,000 per turn for all agents together, one or two per name):
- **103 just under green (65 to 69%)** in Medford and Malden: Mal-663, Mal-1193, Mal-1550, Mal-2482, Mal-311, Mal-706, Mal-716, Mal-794, Mal-894, Mal-1206, Mal-1219, Mal-1381, Mal-2418, Mal-538, Mal-621, Mal-643, Mal-715, Mal-813, Mal-877, Mal-901, Mal-1121, Mal-1195, Mal-1211, Mal-1297, Mal-1311, Mal-1359, Mal-1642, Mal-1792, Mal-2151, Mal-2169, Mal-2298, Mal-2376, Mal-153, Mal-361, Mal-384, Mal-551, Mal-799, Mal-800, Mal-817, Mal-853, Mal-898, Mal-965, Mal-992, Mal-1010, Mal-1194, Mal-1421, Mal-1438, Mal-1470, Mal-1542, Mal-2286, Mal-2317, Mal-2343, Mal-2380, Mal-2492, Mal-2553, Mal-500, Mal-607, Mal-712, Mal-1366, Mal-1610, Mal-1876, Mal-2269, Mal-2285, Mal-2403, Mal-2462, Mal-2476, Mal-2497, Mal-2538, Mal-2581, Med-785, Med-2399, Med-241, Med-789, Med-1463, Med-2671, Med-723, Med-989, Med-1148, Med-1569, Med-2307, Med-2485, Med-2707, Med-971, Med-1062, Med-1072, Med-1137, Med-1620, Med-2379, Med-2573, Med-2620, Med-2666, Med-2667, Med-2722, Med-691, Med-777, Med-850, Med-851, Med-1398, Med-1404, Med-2450, Med-2601, Med-2625, Med-2669
- Second looks for the 144 names under "Next", before they get a day.

## For the command chat
Put it on the site with:
```
node tools/site.mjs open && node .claude/skills/add-town/apply.mjs && python3 tools/sheet.py && node tools/site.mjs build
```
- `apply.mjs` adds the three towns to the list and puts every lookup in. It can go in before or after chat 6's towns.
- Chat 6's branch is merged into mine, so `tools/town.py` and `tools/shop/town.sh` already hold both chats' changes. If they clash later, keep chat 6's file and my three `_or` lines after `FREE=`.
- Lynn would get the same ID letters as Lynnfield, so chat 6 gave it its own `code` in `towns.json`. My scripts read it. `tools/sheet.py` doesn't yet, and stops with an error once Lynn is in. This line fixes it: `OWNC = {t['n']: t.get('code') for t in J('towns.json')}; CODE = [OWNC.get(t) or t.replace(' ', '')[:3] for t in TOWN]` Tested with Lynn in: 11 towns, 32,891 businesses, no error.
- `README.md`, "add a town": point it at the skill.
- Look at these front page cards by hand:
  - Phones that don't match: Principe & Strasnick (card says 231-9191, every listing says 233-9191), M-Fal Masonry (279-4567 or 774-302-9789), General Plumbing & Heating (438-3333 or 396-3809), Am Cleaning (617-610-0321 or 781-289-6500).
  - Mitrano Hair Salon moved to 56 General Way, Reading.
  - MG Fitness has a good new site, mgfitnesswakefield.com. Don't pitch it as broken.
  - Their site is fine, so weak leads: Joy Dental Care, Bill's Lock & Key, Wakefield Music, North Ave Diner.
- Run `node .claude/skills/add-town/verify.js` on Monday, January 4. Websites change.

## Learned
- About one in six names that passed the first look failed the second: a good site under another address, a moved shop, a number that belongs to somebody else.
- Guessing the web address (`probe.py`) and reading the Yellow Pages (`listings.py`) cost no searches and find what the records miss. Do both before any agent starts. Places marked "no website" sometimes have one at name + trade, like netomasonry.com, and a search misses it. `probe.py --plan` guesses those for the whole plan. At the end, `cross.py` compares the call plan with the Yellow Pages: it changed eight names, two of them good websites we had missed.
- Agents write "unsure" when they only couldn't search. Take those out, or the name never gets looked at again.
- The records are weakest on home daycares, solo electricians and painters: no website, no listing, nothing to check without a search.
- Facebook always asks for a login, so "I couldn't find a website for you" is the honest line, not "you have nothing online".
