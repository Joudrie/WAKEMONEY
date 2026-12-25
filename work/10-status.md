# Chat 10 status
Working on: looking up the best 40 in each town.

## How it runs
1. `tools/shop/town.sh` gathers a town. Raw records stay in `~/towns/<town>`, never committed.
2. `python3 work/10-finish.py <town>` opens odd websites, scores, cleans, and writes `work/towns2/<town>/town.json`. After a change in `tools/town.py`, use `redo`.
3. `python3 work/10-lookup.py give <town>` makes the piles, `take <town>` checks what came back, `again <town>` and `take --again <town>` do the second look.

## Done
All ten lists: 30,366 places. Chains, banks, schools, town offices, hospitals and the big companies come out at 0%. The numbers per town are in `work/towns2/README.md`.

## Left
The best 40 in each town, two piles of 20 per town, five towns at a time. Then second looks on the ones that passed.

## Learned
- Andover and North Andover get mixed up in every source, so `tools/town.py` lets the zip code decide.
- Doctors listed at a hospital's own address aren't leads. `HOSP` in `tools/town.py` has those addresses, like 41 Mall Rd in Burlington.
- Winchester has few greens, because most places there already have a good website.
