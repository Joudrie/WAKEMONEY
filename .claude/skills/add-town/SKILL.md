---
name: add-town
description: Adds a new town to the WAKEMONEY call list from one line, start to finish. Use when Sean says "add Danvers", "do Burlington next", "get me leads in Lynn", or asks for a new town, more leads, or a fresh call list. Gathers every business from public records, tests every website, scores them, looks up every green one by one, and rebuilds the call plans.
---

# Add a town

Sean types "add Danvers". You do all of it without asking anything, and end with a finished list. About 2 to 3 hours, nearly all of it waiting. Say that once, in plain words, then go.

**The goal:** Sean calls the next name and it's never a dead business, a wrong number or a place with a good website. A shorter list that's right beats a long one.

Read `chats/0-rules.md` if it's there. It wins over this file. Never contact an owner, never spend money, never publish anything personal, and use no searches except the ones in step 5.

## 1. Set up
```
git fetch origin && git status          # start from the branch README.md names, on your own branch
node tools/site.mjs open                # puts the working files in private/
S=.claude/skills/add-town; mkdir -p ~/leads/in ~/leads/out ~/towns; cp $S/{lookup.md,check.md,open.js,open.sh} ~/leads/
```
Look in `work/leads/towns.json` and `private/towns.json`. If the town is already in, this is a refresh: skip to step 4.

You need three things about the town. Look them up, don't ask:
- **Zip**, the main one. If it has two or more, use the first three or four digits they share (`0190` covers 01901 to 01905).
- **Box**: west,east,south,north in degrees, a little bigger than the town. Too big is fine, it only keeps rows in that town.
- **First three letters.** They make the IDs (`Dan-12`) and must differ from every other town's.
  If they clash (Wilmington and Wilbraham), stop and fix `CODE` in `tools/sheet.py` and in `apply.mjs` first.

## 2. Gather it (30 to 60 minutes, in the background)
```
bash tools/shop/town.sh Danvers 01923 -71.00,-70.89,42.54,42.61 ~/towns/danvers > ~/towns/danvers.log 2>&1
```
Run it in the background and do step 3 meanwhile. The loan files keep only the towns named in the `grep` line of `town.sh`. If yours isn't in it, add it there and delete `~/towns/loans` first.

Then open the odd websites in a real browser, and run the first command once more:
```
bash $S/look.sh ~/towns/danvers        # in the background, about 10 minutes
```

## 3. Its busy streets
Add the town to `work/leads/towns.json`: `n` the name, `dir` the folder, `busy` the main streets and `park` the office parks, both in short form with `|` between (`main st|high st`). Get the streets from the data, not from memory:
```
python3 -I $S/streets.py ~/towns/danvers/town.json
```
`busy` is where people walk or drive past shops. `park` is where you need a directions email to find the door.

Look at the chains it prints too. A local place marked as a chain by mistake goes in `OWN` in `tools/town.py`. A chain that slipped through goes in `MALL`. Then run town.py once more (it's quick now).

## 4. Score it
```
mkdir -p work/leads/danvers && cp ~/towns/danvers/town.json work/leads/danvers/      # only this file, never the raw records
node tools/site.mjs open && node $S/apply.mjs                                         # adds it, scores it, puts the lookups in
python3 -I $S/greens.py Danvers ~/leads/in/danvers.json                               # every green nobody has looked up
python3 -I $S/probe.py ~/leads/in/danvers.json ~/leads/in/danvers-probe.json          # guesses their web address, no searches
python3 -I $S/split.py ~/leads/in/danvers.json ~/leads/in/danvers-probe.json dan 15   # piles of 15
```
The guesser finds good websites the records missed, so never skip it.

## 5. Look up every green
Send one agent per pile, 6 to 10 at a time, with this and nothing more:

> Read /root/leads/lookup.md all the way through first and follow it exactly. Your input is /root/leads/in/dan01.json. Write your results to /root/leads/out/dan01.json. Today is [date]. Use your own scratch folder /root/leads/tmp/dan01 for anything temporary.

Then `python3 -I $S/merge.py ~/leads/in/danvers.json ~/leads/out/dan*.json`. It checks what they handed in and says what to look at. **Look at every line it flags.**

**Second look.** `python3 -I $S/greens.py --again Danvers ~/leads/in/danvers2.json` lists the ones that passed. Pile those the same way and send new agents with `check.md` first and `lookup.md` second. They try to prove the first look wrong and write what's wrong with the website and what to offer. Merge again. Nothing goes on a call plan with fewer than two looks.

If searches run out: keep going with pages that open directly, leave the rest alone, and write the names in your status file.

## 6. Check it yourself
Before you believe it, open ten random passes by hand: the website, the phone, the open proof. If two or more are wrong, the pile they came from gets done again.

## 7. The call plans
Put the town under Sean or Cam in `work/leads/plan.json`. One person per town, so nobody gets called twice. Sean has the towns around Wakefield, Cam has the rest.
```
node tools/site.mjs open && node $S/apply.mjs && python3 -I $S/plan.py
```
Read the first day out loud. If a line sounds like a computer wrote it, fix it in `fixes.json` and run it again.

Once a plan is in use, don't shuffle it under them. Set `start` to the next free Monday and `done` to the IDs already called.

## 8. Save it
Commit `work/leads/` and any change to `tools/town.py`, and push after every step, not just at the end. `private/` and the raw records never get committed.

Publish only if this is the chat that builds the site (see the rules). Then it's `python3 tools/sheet.py && node tools/site.mjs build`, and commit `docs/`.

## Tell Sean
Three lines: how many businesses, how many greens held up, and the first name to call.
