# Chat 8 status: the team site
Branch: `claude/chat-8-team-site`. Started December 24, 2026.

## Done
- Three looks in one picture: `work/team-site/looks.jpg`. `tools/team/looks/make.js` draws it again.
- **The list split by town.** `node tools/team/split.mjs` writes small files to `private/team/`. Nothing on the way to the first screen is over 40 KB; Woburn, the biggest, is 305 KB and only loads when it's opened. `node --test tools/team/split.test.mjs` checks every business, and that each keeps the name its marks are saved under.
- **The map.** Borders from the Census (`borders.json`), who has what in `who.json`, one line a town. `map.js` draws it, any look can color it. Seen working on a phone screen: tap, keyboard, zoom buttons.
- **19 step-by-step guides** in `tools/team/guides/`. `node tools/team/guides.mjs <pages> [out.json]` checks them. It needs chat 4's pages, so point it at those.
- **Where every page goes:** `work/team-site/WHERE.md`.

## Waiting on Sean
- Which look: 1 Road signs, 2 Folders, 3 Main Street.

## Left
1. The site in the look Sean picks: home, search, six parts, one guide step at a time
2. Bring over the cards, board, script maker, agreement and receipt from chat 4's app
3. **Move to a new phone:** a button that copies the marks. The new phone guide already talks about it, so it has to be built
4. Pictures for the guides: the GoDaddy row, the move button
5. Tests: old marks carry over, under 2 seconds on slow signal, phone and computer, every page has a home
6. `PUT-ONLINE.md`

## Not checked
- Pinching the map with two fingers on a real phone
- Nobody has done these for real: Cloudflare, GoDaddy, Porkbun
- PayPal's buttons for a repeating invoice, Facebook's buttons for giving somebody access, the Voice buttons on iPhone, and the Massachusetts estimated tax rule. Their pages wouldn't open or didn't say. The guides don't pretend to know

## Learned
- Chat 4's `work/after/` has the newest prices, pages and app. Build on that, not on what's online.
- A town's number in `cols.json` is part of the name its marks are saved under. New towns go at the end, never in the middle.
- `facts.json` isn't used by any page, so the new site leaves it out.
- To take a site down, chat 1's break page (roll back) is newer than chat 4's "delete it". The guides use chat 1's.
