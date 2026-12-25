# Put a new version of the team site online
For the command chat. The new site went live December 24, 2026 (`324107a`). This is every update after that: a new call plan, new pages or an app from chat 4, new towns, a new price. About 8 minutes.

**Copy from chats 2, 6 and 10, don't merge them.** Step 1 does it right. Step 2 cleans the lists before they go on the site.

## 1. Bring the work in
On the branch the site is served from.
```
set -e
git fetch origin
git merge --no-edit origin/claude/gifted-cannon-0ojdtk
git merge --no-edit origin/claude/chat-8-team-site
TWO=origin/claude/sleepy-dijkstra-w91v8v
git checkout $TWO -- .claude/skills/add-town work/2-status.md work/leads/call-plan.md work/leads/call-plan.json work/leads/plan.json work/leads/towns.json work/leads/fixes.json
git diff --cached --quiet || git commit -m "Chat 2's newest call plan and lookups, copied without their history"
```

## 2. Build
From the repo's folder, top to bottom. It stops at the first thing that's wrong.
```
set -e
echo "The version online now is $(git rev-parse --short HEAD). Write it down."
rm -rf /tmp/live && mkdir /tmp/live && git archive HEAD docs | tar x -C /tmp/live      # today's site, to test against
rm -rf private && node tools/site.mjs open
# chat 4: pages, printed sheets, app, prices
cp -r work/after/docs/* private/docs/
cp work/after/files/*.pdf private/files/
cp work/after/lists/prices.json private/prices.json
cp work/after/app/app.css work/after/app/app.js work/after/app/maker.js private/app/
node work/after/lists/old-pages.mjs private
# chats 2, 6 and 10: new towns, every lookup. Cleaned on the way in. Everybody online now keeps the name their marks are saved under
SRC=$(mktemp -d)
git archive origin/claude/sleepy-dijkstra-w91v8v work/leads .claude/skills/add-town | tar x -C "$SRC"
git archive origin/claude/chat-6-north-shore work/towns | tar x -C "$SRC"
git cat-file -e origin/claude/chat-10-new-towns:work/towns2/towns.json 2>/dev/null && git archive origin/claude/chat-10-new-towns work/towns2 | tar x -C "$SRC" || echo "Chat 10 has no lists yet"
node tools/team/gather.mjs "$SRC"
rm -rf "$SRC"
# the spreadsheet, for Sean's seven towns. Takes 3 minutes
node tools/team/sheet.mjs
node tools/site.mjs build
# the new site. It reads work/leads/call-plan.json, and links to docs/binder/ and docs/templates/ when they're there
node tools/team/build.mjs docs
```
**It stopped?** It says why.
- **"No home":** a new page or file needs a line in `tools/team/where.json`.
- **"Hook found 0 spots":** chat 4's app changed there. Fix it in `tools/team/engine.mjs`.
- **"The call plan says..." or "The list moved":** the plan and the list don't mean the same business. A new name is fine when chat 2 has it in `plan.json` under `name`, and looked up that same ID under the old name. Anything else is a real mix-up, so ask chat 2.

**New sample front pages went online?** The build reads the lists of chats 3, 5 and 11 from their branches and asks every page if it's really there. So do step 1 to 3 again. It says how many are online, how many aren't up yet, and which cards it left out and why. No connection? It stops, so the buttons never vanish by mistake.

Only something small changed, like a price in `tools/team/prices.json`, a guide, or who has a town? Then it's only `rm -rf private && node tools/site.mjs open && node tools/team/build.mjs docs`, and step 3.

## 3. Test
```
OLD=/tmp/live/docs/data.json node --test tools/team/split.test.mjs
for g in update,start,find plan links; do node tools/team/site.test.js docs /tmp/live/docs $g & done; wait
for g in demo,move stand; do node tools/team/site.test.js docs /tmp/live/docs $g & done; wait
node tools/team/site.test.js docs /tmp/live/docs speed
```
The first one has to say `fail 0`, the others `0 bad`. **update** marks places on today's site and looks for them on the new one, also the ones with a new name. Then push, wait two minutes, and open it on a phone.

## Go back to the version before
Put in the number you wrote down, then push. Marks stay.
```
git checkout THE-NUMBER -- docs
```
All the way back to the old site with the four tabs? Then `docs/index.html` also needs the lines in `tools/team/go-back.html`, right before `<script type="module">`, or the old done pile looks empty.

## Good to know
- **Who has a town:** one word in `tools/team/who.json`: sean, cam, next, later, or a caller's first name.
- **Cam starts:** `camStarted` to `true` in the same file.
- **A price:** `tools/team/prices.json`, and chat 4's **Plans and extras**.
- **A new town** goes at the end of the list. Its place there is part of the name its marks are saved under. It needs a line in `who.json` too, spelled like the Census does.
- **Keep `docs/data.json`.** Phones don't download it. It's where the working files are kept.
