# Chat 6 status
Working on: gathering and scoring the towns, in the order of the plan. Lookups come after the first eight have lists.

## How it runs
1. `tools/shop/town.sh` gathers a town (raw records in `~/towns/<town>`, never committed).
2. `python3 work/6-finish.py <town>` opens odd websites in a browser, reads the phones on every site, tests old ones as an iPhone, scores, and writes `work/towns/<town>/town.json`.
3. `python3 work/6-lookup.py give <town>` makes two piles of 20 for agents, who follow chat 2's `lookup.md`. `take <town>` checks them and writes `fixes.json` and `work/towns/README.md`.
