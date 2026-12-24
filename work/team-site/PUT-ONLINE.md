# Put the new team site online
For the command chat, after Sean says yes. About 15 minutes. Chat 8 changed nothing in `docs/`.

**Copy from chats 2 and 6, don't merge them.** Step 1 does it right. Step 2 cleans the lists before they go on the site.

## 1. Bring everybody's work in
On the branch the site is served from. Chats 4, 9 and 8 get merged. Chats 2 and 6 get copied.
```
set -e
git fetch origin
git merge --no-edit origin/claude/gifted-cannon-0ojdtk
git merge --no-edit origin/claude/chat-9-binder
git merge --no-edit origin/claude/chat-8-team-site
TWO=origin/claude/sleepy-dijkstra-w91v8v; SIX=origin/claude/chat-6-north-shore
git checkout $TWO -- .claude/skills/add-town tools/town.py tools/shop/town.sh work/2-status.md work/leads/call-plan.md work/leads/call-plan.json work/leads/plan.json work/leads/towns.json work/leads/fixes.json
git checkout $SIX -- work/6-status.md work/towns/README.md work/towns/towns.json
git commit -m "Chat 2's call plan and chat 6's town notes, copied without their history"
```

## 2. Build
From the repo's folder, top to bottom. About 5 minutes. It stops at the first thing that's wrong.
```
set -e
echo "The old site is $(git rev-parse --short HEAD). Write it down."
node tools/site.mjs open
# chat 4: pages, printed sheets, app, prices
cp -r work/after/docs/* private/docs/
cp work/after/files/*.pdf private/files/
cp work/after/lists/prices.json private/prices.json
cp work/after/app/app.css work/after/app/app.js work/after/app/maker.js private/app/
node work/after/lists/one-price.mjs private
node work/after/lists/old-pages.mjs private      # three older pages, brought up to date
# chats 2 and 6: every town and lookup, from a temporary folder. Cleaned on the way in
SRC=$(mktemp -d)
git archive origin/claude/sleepy-dijkstra-w91v8v work/leads .claude/skills/add-town | tar x -C "$SRC"
git archive origin/claude/chat-6-north-shore work/towns | tar x -C "$SRC"
node tools/team/gather.mjs "$SRC"
rm -rf "$SRC"
# the spreadsheet, for Sean's seven towns. All 30 lists don't fit in one that opens on a phone. Takes 3 minutes
node tools/team/sheet.mjs
node tools/site.mjs build
# chat 9: the binder. Papers links to it by itself
mkdir -p docs/binder
cp work/binder/screen/* work/binder/Binder.pdf docs/binder/
# chat 5: the flip-through page. If its files are in docs/templates/ by now, Papers and the search link to it by themselves
# chat 8: the new site
node tools/team/build.mjs docs
```
`gather.mjs` prints the front pages whose card needs a look by hand. If `build.mjs` stops, it says why: a page with no home gets a line in `tools/team/where.json`, and a hook that lost its spot is fixed in `tools/team/engine.mjs`.

## 3. Test
```
rm -rf /tmp/old && git worktree prune && git worktree add --detach /tmp/old origin/main
OLD=/tmp/old/docs/data.json node --test tools/team/split.test.mjs     # 8 pass, 0 fail
for g in start,carry plan links; do node tools/team/site.test.js docs /tmp/old/docs $g & done; wait
node tools/team/site.test.js docs /tmp/old/docs find,move,speed
```
Every one has to end in `0 bad`. Then push, wait two minutes, and open it on a phone.

## 4. Check on Sean's phone
1. **The board** has the same businesses as before. If not, go back right away. Nothing is deleted from the phone.
2. **Leads** says the right next call day.
3. **Prices**, then a town's list, then one guide.

It's the same address, so an icon on the home screen keeps working.

## Go back
Put in the number you wrote down:
```
git checkout THE-NUMBER -- docs/index.html docs/data.json docs/files docs/photos
python3 -c "p='docs/index.html'; s=open(p).read(); x=open('tools/team/go-back.html').read(); open(p,'w').write(s.replace('<script type=\"module\">', x+'<script type=\"module\">', 1))"
```
Then push. The second line hands the marks made on the new site back to the old one. Without it the old done pile looks empty. `docs/team/` and `docs/binder/` can stay.

## Later
- **Who has a town:** one word in `tools/team/who.json`: sean, cam, next, later, or a caller's first name. Then `node tools/team/build.mjs docs`.
- **Cam starts:** `camStarted` to `true` in the same file.
- **A price changed:** `tools/team/prices.json`, and chat 4's **Plans and extras**.
- **A new call plan:** it's read from `work/leads/call-plan.json` every time you build. Then step 3 again.
- **A new town:** make it with the `add-town` skill, then `gather.mjs` with the folder it's in, and everything after it. New towns go at the end of the list. Their place in it is part of the name each mark is saved under.
- **A guide:** one file in `tools/team/guides/`.
