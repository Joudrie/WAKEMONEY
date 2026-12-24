# Put the new team site online
For the command chat, after Sean says yes. About 10 minutes. Nothing in `docs/` was changed by chat 8.

## Before you start
- Merge `claude/chat-8-team-site`, chat 4's branch, chat 2's (`sleepy-dijkstra-w91v8v`), chat 6's and chat 9's. **Chat 4's app and pages have to be in,** because the new front runs on them.
- The towns and lookups go in with one command, below. It puts chat 2's towns first and chat 6's after, because a town's place in the list is part of the name each mark is saved under. It takes under a minute, and prints the front pages whose card needs a look by hand.
- **Leave `Helper-agreement.pdf` out of `private/files/`.** It's about pay, and everything in `docs/` is public.
- `docs/data.json` is public too, and still has two old lines about paying friends and Cam. Take them out of `private/docs/` before `site.mjs build`: the part **Friends** in `instructions/3-where-next.md`, and the line **Paying Cam** in `documents/2-agreement-holes.md`.

## Switch over
```
node tools/site.mjs open                      # working files into private/
# put in chat 4's things: work/after/MERGE.md, every line except the last one
rm -f private/files/Helper-agreement.pdf
node tools/team/gather.mjs                    # every new town and every lookup
python3 tools/sheet.py                        # the same in the spreadsheet
node tools/site.mjs build                     # keeps docs/data.json, the store that "open" reads
cp docs/index.html work/team-site/old-index.html
mkdir -p docs/binder && cp work/binder/screen/* work/binder/Binder.pdf docs/binder/      # chat 9's binder, if it's merged. Papers links to it by itself
node tools/team/build.mjs docs                # writes docs/index.html and docs/team/
```
It stops with a plain message if a page has no home, a guide points at nothing, or chat 4's app changed under it. Fix that first. A new page gets a line in `tools/team/where.json`.

Test it before you push. Three at once is fine:
```
git worktree add /tmp/old origin/main         # the site as it is today, to switch from
for g in carry,start find,move,speed links; do node tools/team/site.test.js docs /tmp/old/docs $g & done; wait
```
Every one has to end in `0 bad`. Then push `docs/`, wait two minutes, and open it on a phone.

**Keep `docs/data.json`.** Phones don't download it anymore, but it's where the working files are kept.

## Check on Sean's phone
1. **The board** has the same businesses as before. If not, go back right away. Nothing is deleted from the phone.
2. **Prices**, then a town's list, then one guide.
3. Added to the home screen before? It keeps working, same address.

## Go back
```
cp work/team-site/old-index.html docs/index.html
```
Then put the lines from `tools/team/go-back.html` in it, right before `<script type="module">`, and push. Those lines hand the marks made on the new site back to the old one. Without them the old done pile looks empty. **Only needed if the old site is the one from before chat 4's board.** `docs/team/` can stay.

## Later
- **Who has a town:** one word in `tools/team/who.json`: sean, cam, next, later, or a caller's first name. Then build again.
- **Cam starts:** `camStarted` to `true` in the same file.
- **A price changed:** `tools/team/prices.json`, and chat 4's **Plans and extras**.
- **A guide:** one file in `tools/team/guides/`.
