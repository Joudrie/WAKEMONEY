# Chat 6 status
Working on: the last lookups, Rowley and the small towns.

## How it runs
1. `tools/shop/town.sh` gathers a town (raw records in `~/towns/<town>`, never committed).
2. `python3 work/6-finish.py <town>` opens odd websites in a browser, reads the phones on every site, tests old ones as an iPhone, scores, and writes `work/towns/<town>/town.json`.
3. `python3 work/6-lookup.py give <town>` makes two piles of 20 for agents, who follow chat 2's `lookup.md`. `take <town>` checks them and writes `fixes.json` and `work/towns/README.md`.

## Done
- Lists for all 20: the eight close towns, the four in New Hampshire, seven on the coast, and one shared list for the small towns.
- The best 40 looked up in every list, except the ones still "not looked up yet" in `work/towns/README.md`.
- Personal email addresses taken out of the current files. The old ones are still in this branch's history, so copy the files over instead of merging the branch.

## Left, if Sean wants more
- Second looks: chat 2 does Lynn, Danvers, Beverly and Salem. The other towns have had one look, so nobody has done a second one there.
- The greens after the first 40, mostly Lynn.
- About half of what we look up can't be proven open, because Facebook pages ask for a login. A quick call or a look at the page on a phone settles it.

## Learned
- Run `python3 work/6-finish.py <town> redo` after changing the chain names in `tools/town.py`. IDs don't move, because the order of the places stays the same.
- A page that says "One moment, please" is a bot check, not an old website. Those are now "couldn't check".
- A Gmail-type address stays only if it has a trade in it, like sunriseauto@. The rule is `TRADE` in `work/6-finish.py`.
- `tools/town.py` has chat 2's changes in it too.
