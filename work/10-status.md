# Chat 10 status
Working on: gathering the ten towns, three at a time. Started Dec 24, 2026.

## How it runs
1. `tools/shop/town.sh` gathers a town. Raw records stay in `~/towns/<town>`, never committed.
2. `python3 work/10-finish.py <town>` opens odd websites, scores, cleans, and writes `work/towns2/<town>/town.json`. After a change in `tools/town.py`, use `redo`.
3. `python3 work/10-lookup.py give <town>` makes the piles, `take <town>` checks what came back, `again <town>` and `take --again <town>` do the second look.

## Done
Tools are ready. No town is finished yet.

## Left
All ten lists, then the best 40 in each, then the second looks.

## Learned
- Andover and North Andover get mixed up in every source, so `tools/town.py` lets the zip code decide.
