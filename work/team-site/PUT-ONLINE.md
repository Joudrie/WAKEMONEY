# Put the new team site online
For the command chat, after Sean says yes. About 15 minutes. Chat 8 changed nothing in `docs/`.

**Wait for chat 4's new app.** The agreement form in `work/after/app/` still has the old plans and prices.

## 1. Merge
In this order, on the branch the site is served from: chat 2 (`claude/sleepy-dijkstra-w91v8v`), chat 6 (`claude/chat-6-north-shore`), chat 4 (`claude/gifted-cannon-0ojdtk`), chat 9 (`claude/chat-9-binder`), chat 8 (`claude/chat-8-team-site`). On December 24 they went together with no clashes.

## 2. Build
From the repo's folder, top to bottom. It stops at the first thing that's wrong.
```
set -e
BEFORE=$(git log -1 --format=%h -- docs/index.html); echo "The old site is $BEFORE. Write it down."
node tools/site.mjs open
# chat 4: pages, printed sheets, app, prices
cp -r work/after/docs/* private/docs/
cp work/after/files/*.pdf private/files/
cp work/after/lists/prices.json private/prices.json
cp work/after/app/app.css work/after/app/app.js work/after/app/maker.js private/app/
node work/after/lists/one-price.mjs private
# chats 2 and 6: every town and lookup. Also takes out what's about pay
node tools/team/gather.mjs
# the spreadsheet. The first line lets it tell Lynn from Lynnfield
python3 -c "p='tools/sheet.py'; s=open(p).read(); a=\"CODE = [t.replace(' ', '')[:3] for t in TOWN]\"; b=\"OWNC = {t['n']: t.get('code') for t in J('towns.json')}; CODE = [OWNC.get(t) or t.replace(' ', '')[:3] for t in TOWN]\"; open(p,'w').write(s if 'OWNC' in s else s.replace(a, b))"
python3 tools/sheet.py
node tools/site.mjs build
# chat 9: the binder. Papers links to it by itself
mkdir -p docs/binder
cp work/binder/screen/* work/binder/Binder.pdf docs/binder/
# chat 8: the new site
node tools/team/build.mjs docs
```
`gather.mjs` prints the front pages whose card needs a look by hand. If `build.mjs` stops, it says why: a page with no home gets a line in `tools/team/where.json`, and a hook that lost its spot is fixed in `tools/team/engine.mjs`.

## 3. Test
```
rm -rf /tmp/old && git worktree prune && git worktree add --detach /tmp/old origin/main
node --test tools/team/split.test.mjs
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
- **A new town:** its folder in `work/leads/` or `work/towns/`, then `gather.mjs` and everything after it. New towns go at the end of the list. Their place in it is part of the name each mark is saved under.
- **A guide:** one file in `tools/team/guides/`.
