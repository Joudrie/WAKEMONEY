# Chat 2: know exactly who to call
**Your folders:** `work/leads/`, `tools/town.py`, `tools/recheck.py`, `tools/shop/town.sh`, `.claude/skills/add-town/`, `work/2-*`

**The goal:** Sean opens the list, calls the next name, and it's never a dead business, a wrong number or a place with a good website.

We have 16,910 businesses in 7 towns. 413 are green (70% and up). 62 of those have front pages. Of the rest, 165 have never been looked up one by one.

## Do it in this order
1. **Look up the 165.** In `docs/files/Wakefield-leads.xlsx`, sheet "Every town": score 70% or more, no front page, "Checked by hand" says "Not yet". Woburn 120, Wakefield 20, Reading 10, Melrose 10, Lynnfield 3, Stoneham 2. Follow step 1 of `tools/shop/FACTS.md`: open, no good website under any name, right place, right phone.
2. **Then the greens that say "Not sure"** under "Open?".
3. **Write the call plan:** the best 200 for the first two weeks, 20 a day, Monday to Friday. Sean can call until about 2:30 PM. Put the same kind of business on the same day so the words stay the same. For each: name, phone, who to ask for if the business itself says it, best time, the one thing wrong with their website, and what to offer first. Then a second list for Cam with no name on both.
4. **Add Peabody, then Medford, then Malden.** `tools/shop/town.sh` gets the records and tests every website (run it in the background). README.md says how to score a town. Then steps 1 and 2 for the new greens. Commit only `town.json`, never the raw records.
5. **Make it one line.** A skill, `add-town`: Sean types "add Danvers" in any chat and it does all of this by itself.

## How to save it
`work/leads/fixes.json`: a list of `{id, open, why, phone, website, note, source, date}`, using the ID column. Every change needs a source. Also `work/leads/<town>/town.json` and `work/leads/call-plan.md`.
Only facts about the business. Nothing personal about an owner.

Searches are shared by all the chats and can run out. If they do, use the pages you can open directly, keep the names you didn't get to in your status file, and move on to step 4, which needs almost none.

## Finished when
Every green in every town has been looked up, the two call plans are ready, and the new towns are in.
