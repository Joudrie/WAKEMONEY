# Chat 10 status
Working on: nothing, finished Dec 25, 2026.

## How it runs
1. `tools/shop/town.sh` gathers a town. Raw records stay in `~/towns/<town>`, never committed.
2. `python3 work/10-finish.py <town>` opens odd websites, scores, cleans, and writes `work/towns2/<town>/town.json`. After a change in `tools/town.py`, use `redo`.
3. `python3 work/10-lookup.py give <town>` makes the piles, `take <town>` checks what came back, `again <town>` and `take --again <town>` do the second look.

## Done
- All ten lists: 30,366 places. Chains, banks, schools, town offices, hospitals and the big companies come out at 0%.
- The best 40 in each town looked up, 400 in all. 124 passed the first look.
- A second look by somebody new on every one that passed. 97 held up. Then every website of theirs was opened once more.
- The numbers per town and the five best are in `work/towns2/README.md`.

## Left, if Sean wants more
- The greens after the first 40, mostly in Waltham, North Andover and Methuen.
- Most of the ones that are ready say "probably" open: several listings agree, but nothing is dated 2026. The first call settles it.
- "ask" means the website wouldn't open for us. Look at those on a phone; some are good leads.
- `tools/team/gather.mjs` only reads `work/towns`. These lists are in `work/towns2`.

## Learned
- Andover and North Andover get mixed up in every source, so `tools/town.py` lets the zip code decide.
- Doctors listed at a hospital's own address aren't leads. `HOSP` in `tools/town.py` has those addresses, like 41 Mall Rd in Burlington.
- Daycares and lessons run from somebody's house keep their name and phone, but the street stays out. The rule is `HOMEBIZ` in `work/10-finish.py`.
- A lawyer's note may say "divorce" or "bankruptcy": that's their work, not their life. The check in `work/10-lookup.py` knows the difference.
