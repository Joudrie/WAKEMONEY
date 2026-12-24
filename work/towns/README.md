# The rest of the North Shore, and Pelham

Each town has its own folder. `town.json` is every place, scored. `fixes.json` is what we found when we looked up the best ones one by one. `towns.json` is each town's busy streets and the letters its IDs start with.

Green is 70% or more. "Ready to call" means open, no good website, and the phone checked out.

| Town | Places | Green | Looked up | Ready to call |
|---|---|---|---|---|
| Lynn | 4,504 | 140 | 0 | 0 |
| Salem | 4,065 | 68 | 0 | 0 |
| Beverly | not yet | | | |
| Danvers | not yet | | | |
| North Reading | not yet | | | |
| Middleton | not yet | | | |
| Marblehead | not yet | | | |
| Swampscott | not yet | | | |
| Pelham NH | not yet | | | |
| Salem NH | not yet | | | |
| Hudson NH | not yet | | | |
| Windham NH | not yet | | | |
| Gloucester | not yet | | | |
| Newburyport | not yet | | | |
| Amesbury | not yet | | | |
| Ipswich | not yet | | | |
| Salisbury | not yet | | | |
| Rowley | not yet | | | |
| Georgetown | not yet | | | |
| Small towns | not yet | | | |
| **All** | **8,569** | **208** | **0** | **0** |

## The five best in each town

Best first, only from the ones we looked up.

**Lynn:** not looked up yet

**Salem:** not looked up yet

"Small towns" is one list for Topsfield, Essex, Rockport, Boxford, Hamilton, Manchester-by-the-Sea, Newbury and Wenham. Each place says its town.

## To put these on the site

1. Add the lines of `towns.json` to the end of `private/towns.json`, in this order, so no ID changes.
2. For each one: `node tools/columns.mjs add work/towns/<dir>/town.json`. It scores them again.
3. The usual IDs are the first three letters of the town. Lynn, Salem NH, Salisbury and Small towns would clash with others, so they use the `code` in `towns.json`: `CODE` in `tools/sheet.py` and `code` in chat 2's `apply.mjs` have to read it.
4. In `fixes.json`, `website_state` is what chat 2 calls `site`: none, page (only a Facebook or booking page), down, old, fine, uc (being built), ask (could not open it).

Addresses from the loan and nonprofit records are left out, because they are often somebody's house. So are personal emails.
