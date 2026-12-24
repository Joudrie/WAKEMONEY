# Chat 10: ten more towns
**Your folders:** `work/towns2/`, `work/10-*`. **Your branch:** `claude/chat-10-new-towns`.
Read `chats/0-rules.md` and the top of `chats/orders.md` first.

**The goal:** a scored list for each of these towns, the same way as the ones we have, and the best places looked up by hand. Sean picked them on December 24, 2026.

## The towns, in this order
Winchester, Burlington, Andover, North Andover, Methuen, Dracut, Billerica, Waltham, Lexington, Tewksbury.

IDs start with three letters nobody else uses: Winchester `Wnc` (Windham NH has `Win`), Burlington `Bur`, Andover `And`, North Andover `NAn` (North Reading has `Nor`), Methuen `Met`, Dracut `Dra`, Billerica `Bil`, Waltham `Wal`, Lexington `Lex`, Tewksbury `Tew`. Put them in as `code`.
Be careful that Andover and North Andover never mix, and that Winchester is never the one in New Hampshire.

## Take the newest tools first
Other chats built these. Take the files, never merge the branches:
```
git fetch origin
git checkout origin/claude/sleepy-dijkstra-w91v8v -- .claude/skills/add-town
git checkout origin/claude/chat-6-north-shore -- tools/town.py tools/shop/town.sh work/6-finish.py work/6-lookup.py work/6-status.md
```
Read `.claude/skills/add-town/SKILL.md` and the "Learned" part of `work/6-status.md`. You may change `tools/town.py` and `tools/shop/town.sh`, small and careful: add your towns and their chains.

## For each town
1. Gather it in the background, two or three towns at a time.
2. Open the odd websites, sort it again, score it. Every big chain, bank, school, town office and hospital comes out at 0%. Waltham, Burlington and Lexington are full of office parks and big companies, so check those by eye.
3. **Clean it before the first commit.** No address that only comes from a loan or nonprofit record, no email that looks like somebody's own, no exact loan amount, no raw records. The rules are in `work/6-finish.py` and `tools/team/gather.mjs`. Do it before you commit, not after, because old versions stay public.
4. Save `work/towns2/<town>/town.json` and `work/towns2/towns.json`, and push after each town.

## Then the lookups
1. Lists for all ten come first.
2. Then the best 40 in each, best score first: open, no good website, right phone. The free checks (`listings.py`, `probe.py`) go before any search.
3. A second look on the ones that pass.
Save as `work/towns2/<town>/fixes.json`. Searches are shared with the other chats. If they run out, stop there and write down what's left. Don't wait and don't get around it.

Write `work/towns2/README.md` as you go: each town, how many places, how many green, how many looked up, how many ready to call, and the five best.

## Finished when
All ten have a list, the best 40 in each were looked up, and the ones that passed had a second look. Then message the command chat with the commit, in three lines or less.
