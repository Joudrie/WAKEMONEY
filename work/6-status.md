# Chat 6 status
Working on: lookups for the close towns, and lists for New Hampshire and the coast.

## How it runs
1. `tools/shop/town.sh` gathers a town (raw records in `~/towns/<town>`, never committed).
2. `python3 work/6-finish.py <town>` opens odd websites in a browser, reads the phones on every site, tests old ones as an iPhone, scores, and writes `work/towns/<town>/town.json`.
3. `python3 work/6-lookup.py give <town>` makes two piles of 20 for agents, who follow chat 2's `lookup.md`. `take <town>` checks them and writes `fixes.json` and `work/towns/README.md`.

## Done
- Lists for the eight close towns.

## Doing now
- Looking up the best 40 of each close town, 8 agents at a time.
- New Hampshire, then the coast, are being tested in the background (`~/towns/fin.log` says which are through).

## Learned
- Run `python3 work/6-finish.py <town> redo` after changing the chain names in `tools/town.py`. IDs don't move, because the order of the places stays the same.
- A page that says "One moment, please" is a bot check, not an old website. Those are now "couldn't check".
