---
name: add-town
description: Adds a new town to the WAKEMONEY call list from one line, start to finish. Use when Sean says "add Danvers", "do Burlington next", "get me leads in Lynn", or asks for a new town, more leads, or a fresh call list. Gathers every business from public records, tests every website, scores them, looks up every green one by one, and rebuilds the call plan.
---

# Add a town

Sean types "add Danvers". You do all of it without asking anything, and end with a finished list. About 2 to 3 hours, nearly all of it waiting. Say that once, in plain words, then go.

**The goal:** Sean calls the next name and it's never a dead business, a wrong number or a place with a good website. A shorter list that's right beats a long one.

Read `chats/0-rules.md` and `chats/orders.md` first. They win over this file. Never contact an owner, never spend money, never publish anything personal.

## 1. Set up
```
git fetch origin && git status          # your own branch, started from the one README.md names
node tools/site.mjs open                # puts the working files in private/
S=.claude/skills/add-town; mkdir -p ~/leads/in ~/leads/out ~/towns; cp $S/{lookup,first,check,direct,again,one,proof,hunt}.md $S/open.{js,sh} ~/leads/
```
Look in `work/leads/towns.json`, `work/towns/` and `private/towns.json`. If the town is already in, this is a refresh: skip to step 4.

You need three things about the town. Look them up, don't ask:
- **Zip**, the main one. If it has two or more, see how `town.sh` takes several.
- **Box**: west,east,south,north in degrees, a little bigger than the town. Too big is fine, it only keeps rows in that town.
- **First three letters.** They make the IDs (`Dan-12`) and must differ from every other town's. If they clash, give the town its own `code` in `towns.json`: three letters nobody uses (Lynn is `Lnn`). `CODE` in `tools/sheet.py` has to read it too.

## 2. Gather it (30 to 60 minutes, in the background)
```
bash tools/shop/town.sh Danvers 01923 -71.00,-70.89,42.54,42.61 ~/towns/danvers > ~/towns/danvers.log 2>&1
bash $S/look.sh ~/towns/danvers                                          # after that: opens the odd websites in a real browser, then sorts the town once more
```
The loan files keep only the towns named in the `grep` line of `town.sh`. If yours isn't in it, add it there and delete `~/towns/loans` first. Never edit a `.sh` file while it's running.

## 3. Its busy streets and its chains
```
python3 -I $S/streets.py ~/towns/danvers/town.json
```
Add the town to `work/leads/towns.json`: `n` the name, `dir` the folder, `busy` the streets where people walk or drive past shops, `park` the office parks where a map can't find the door. Short form, `|` between: `main st|high st`. Take them from what the script prints, not from memory.

Read the chains it prints too. A local place marked as a chain goes in `OWN` in `tools/town.py`. A chain that slipped through goes in `MALL`. Clubs, apartments, school offices and charities go in `PUB`. Then run the `town.py` line at the end of `look.sh` once more. It's quick now.

## 4. Score it
```
mkdir -p work/leads/danvers && cp ~/towns/danvers/town.json work/leads/danvers/      # only this file, never the raw records
node tools/site.mjs open && node $S/apply.mjs                                         # adds it, scores it, puts the lookups in
python3 -I $S/greens.py Danvers ~/leads/in/danvers.json                               # every green nobody has looked up
python3 -I $S/listings.py Danvers ~/leads/in/danvers.json                             # the Yellow Pages entry for each, no searches. 15 to 30 minutes, in the background
python3 -I $S/probe.py ~/leads/in/danvers.json ~/leads/in/danvers-probe.json          # guesses their web address, no searches
python3 -I $S/split.py ~/leads/in/danvers.json ~/leads/in/danvers-probe.json dan 15   # piles of 15: dan01, dan02 ...
```
Read the names once. Anything that isn't a business to sell to goes back to step 3. Never skip the guesser and the Yellow Pages: they find good websites and new numbers the records missed.

## 5. Look up every green
**Searches run out.** One turn has about 1,000 web searches for you and all your agents together, and a name takes one or two. So one town at a time, best scores first. When they're used up, don't wait and don't get around it: do the rest without searches (below), and tell Sean to type “continue” another day for what's left.

One agent per pile, 10 to 15 at a time, on a smaller model if you can pick, with this and nothing more:

> Read /root/leads/first.md and do what it says. Your pile is dan01.

Put today's date in the copies of `first.md`, `direct.md`, `again.md`, `one.md` and `proof.md` in `~/leads` first.

**Without searches:** keep only the names that have something to open, and use `direct.md` in that line instead of `first.md`.
```
python3 -I $S/greens.py Danvers ~/leads/in/danvers2.json && python3 -I $S/listings.py Danvers ~/leads/in/danvers2.json
python3 -I $S/cut.py ~/leads/in/danvers2.json ~/leads/in/danvers-probe.json ~/leads/in/danvers3.json ~/leads/in/danvers-later.json
```
If a few searches come back while you're still working, use them on the names in `danvers-later.json` with `one.md`, one search each. What's still left goes in your status file. Agents write “unsure” when they just couldn't search. Take those out before you merge, or nobody ever looks again.

Then `python3 -I $S/merge.py ~/leads/in/danvers.json ~/leads/out/dan*.json`. It checks what they handed in. **Look at every line it flags.** A name nobody could look up stays out of the file, so `greens.py` lists it again next time.

**Second look.** Only for names that go on a dated day of the call plan.
```
python3 -I $S/greens.py --again Danvers ~/leads/in/danvers2.json      # the ones that passed
```
Run `listings.py` on that list too, then pile it the same way (prefix `danb`). New agents: "Read /root/leads/lookup.md, then /root/leads/check.md, and do what check.md says. Today is [date]. Input ..., output ..., scratch folder ...". Without searches: "Read /root/leads/again.md and do what it says. Your pile is danb01." They try to prove the first look wrong. About one in six fails here, so don't skip it. Merge with `merge.py --again`.

**Proof they're open.** Only for the first ten calling days, and only names without a ✓. Pile them like before and send agents with "Read /root/leads/proof.md and do what it says. Your pile is top1." Merge with `python3 -I $S/proof.py ~/leads/out/top*.json`. It finds the ones that quietly closed, and it takes one search a name.

**Another chat looked up the town first?** Its lookups are in `work/towns/<town>/fixes.json`. `python3 -I $S/from.py <town>` brings them in as a first look. Then do the second look only.

## 6. Check it yourself
```
node tools/site.mjs open && node $S/apply.mjs && python3 -I $S/plan.py && node $S/verify.js && python3 -I $S/cross.py
```
Run `python3 -I $S/probe.py --plan ~/leads/wide.json` too, in the background: it tries name + trade addresses for everybody without a working website, and a hit marked phone is nearly always theirs. `verify.js` opens every website on the plan again and says where "what's wrong" may not be true anymore. `cross.py` holds the plan against the Yellow Pages lists and shows every other phone number or website. Look at each one it prints. Never say a site is tiny on a phone if it loads its files from `assets.myregisteredsite.com`: those are blocked for us, and the site is fine on a real phone. Then open ten random names by hand: website, phone, proof that they're open. If two or more are wrong, that pile gets done again.

## 7. The call plan
Settings are in `work/leads/plan.json`: who calls which towns, how many a day, the first day, days off, and `done`, the IDs already called. One person per town, so nobody gets called twice. Names from a new town fill the days that are still open, then get days after the last one. The rest wait under "Next", grouped by kind.

Days that are already set stay put. When a name drops out, `plan.py` puts the best one of the same kind in its place and says so. If nobody is waiting, it takes one from the last days, so only the end of the plan gets shorter. `--fresh` deals every day again, so never use it once Sean is calling. More settings, most of them a list of IDs with the reason:
- `hold`: off the plan until the right phone is proven.
- `late`: goes on the very last days, because the newest sign of life is old.
- `locked`: a date. Up to that day nobody moves. A gap still gets filled, and new names go after it.
- `kind` and `name`: when the records have the wrong kind of business or an old name.

Two more lists live in `work/leads/`. `no-mail.json` holds businesses whose only email looked personal: `apply.mjs` empties it and keeps the phone. Make it with `mail.py`. `no-address.json` holds places whose street address we don't print.

Read the first day out loud. If a line sounds like a computer wrote it, fix it in `fixes.json` and run `plan.py` again. Once a plan is in use, don't shuffle it under Sean: put the called IDs in `done` and set `start` to the next free day.

**Hunt for the websites both looks missed.** Do this before the first call, on every name we say has no working website. Two looks still missed 11 of about 300, and neither step below finds all of them alone. Run `python3 -I $S/probe.py --wide ~/leads/wide2.json` in the background, about 40 minutes, no searches. Then pile those names, 15 to 20 each, with their phone, what we say to them, the address we have and the pages already seen. Agents: "Read /root/leads/hunt.md and do what it says. Your pile is hu1. Today is [date]." One search a name. Open every hit yourself before you take a name off. Good website: `site` is `fine` in `fixes.json`. Wrong or doubtful phone: `hold`.

Run `verify.js` again the day before the first call. Websites change. It takes about 5 minutes. A site that shows it a robot check needs a look on a real phone.

## 8. Save it
Commit `work/leads/` and any change to `tools/town.py`, and push after every step, not just at the end. `private/` and the raw records never get committed.

Publish only if this is the chat that builds the site (see the rules). Then it's `python3 tools/sheet.py && node tools/site.mjs build`, and commit `docs/`.

## Tell Sean
Three lines: how many businesses, how many greens held up, and the first name to call.
