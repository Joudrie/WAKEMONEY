# Chat 3 status: front pages for the other towns
Branch: `claude/chat-3-front-pages`. Nothing is published. December 24, 2026.

## Done
- **30 new front pages.** 25 of the 27 on the list, 4 real estate agents, and Doucet Remodeling, made from one line to try out the skill.
- Each one went to a second agent who looked at it as the owner, and got fixed. Every page passed the three real tests with 0 bad, on a phone and a computer screen.
- In `work/fronts/<slug>/`: `preview.jpg`, `look.webp`, `clip.mp4` (10 seconds), `note.json` (what to check before calling) and `pictures.md` (where the shop's own logo and photos are).
- `work/fronts/cards.json`: what the Leads card of each place needs.
- **The skill** `.claude/skills/front-page/`: "front page for Doucet Remodeling in Stoneham" gave a finished page in 25 minutes. What went wrong in that try is fixed in the skill and the guides.

## Read this before merging
**Two chats did the same plan today.** The other one is on `claude/modest-shannon-tvppxa`, in the newer style Sean picked later: a practical home page with a small moving piece. This branch started from the older plan, so its pages are the full-screen kind.
- **Both have:** 24 of these 30 places.
- **Only here:** Apex Remodeling, Doucet Remodeling, Hixon + Bevilacqua, Lori Kramich, Safari Landscaping, Walt Curran.
- **Don't merge this branch whole.** It would clash with the other one in `tools/fronts/`, `tools/shop/` and the `front-page` skill. What's worth taking is the 30 moving pieces in `tools/fronts/src/` (with `clay.js`, their helper), the clips, and the notes in `cards.json`.

## Left
- The two skipped ones, see `work/fronts/skipped.md`.
- Next best places: none we looked at had proof from 2026 that they're open.
- Nobody has tried these pages on a real phone yet.

## Learned
- **No shop logos or photos are in these pages.** We don't have the owners' yes, and this computer couldn't download from their sites. Names are in our own lettering. When an owner says yes, `pictures.md` says where to get them and BUILD.md says how to put them in.
- Opening web pages stopped to ask for permission, so many facts come from search results. `note.json` says what to check.
- Three or four builders at once is the sweet spot on a two-core computer. With ten, one clip took ten minutes instead of two.
