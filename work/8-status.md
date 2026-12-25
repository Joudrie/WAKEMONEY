# Chat 8 status: the team site
Branch: `claude/chat-8-team-site`. Started December 24, 2026.


## New, Dec 25: demos, where they stand, who's next (picture: `work/team-site/demos.jpg`)
- **"Open their website" and "Text it to them"** right under Call, on every card with a sample page. The text opens in the caller's own Messages with the link typed in and nobody in "To". Only pages that are really online get the buttons.
- **Where they stand:** Not called, No answer, Call back, Interested, Sold, No, with counts, and a "Has a demo" switch. In Leads and in every town. A caller sees their own town's counts.
- **Who's next** comes up by itself after the day's last call: call backs, interested and what's next, didn't pick up. Soonest first. It's also in Leads and in the search.
- **New sample pages:** the build reads the lists of chats 3, 5 and 11 from their branches. When more pages go online, do the steps in `PUT-ONLINE.md` again.

## Done
- **The whole new site, in look 2, Folders.** The command chat picked it, Sean can switch. Picture: `work/team-site/site.jpg`. The three looks: `looks.jpg` and `start.jpg`.
- `node tools/team/build.mjs [out] [private]` builds it. It sits on chat 4's app: the cards, board, script maker, agreement and receipt are theirs. `engine.mjs` hooks them up and stops if their code moved.
- **Start here:** Book it or Close it, name and number, one town, what to say, what to do on a yes. Then cards for only that town. **Interested** writes the text to Sean and the one to the owner, and puts it on the board.
- 19 guides, one step at a time. Five pictures to text or remember. The map. Search over everything. Move to a new phone. Dark switch.
- **All 30 lists:** our 7, chat 2's 3 and chat 6's 20. `gather.mjs` puts them in with every lookup. Places and ready to call match chat 6's table exactly.
- **The call plan by date.** Before January 5 it shows day 1, on a day off the next call day. It's read from `work/leads/call-plan.json`.
- Chat 4's new app is in: the new agreement, and the board with one town each. Sharing is off.
- A town loads when it's opened.
- **Ready to call** is its own number, with a ★ in the lists: somebody looked them up, they're open, no good website, and the phone checked out. Same rule as chat 6's table. Callers get those first, and a warning on the rest.
- **Nothing about pay.** The build stops if a page brings it up. The helper agreement stays off the site.
- The binder shows up under Papers by itself once chat 9's files are in `docs/binder/`.
- **How to put it online and go back:** `work/team-site/PUT-ONLINE.md`. Practiced in a copy.

## Tested
`node tools/team/site.test.js <built> <old docs>`: 498 checks, 0 bad. Marks made on today's site show up on the new one, and go back again. Every page and guide opens on a small phone. Home shows in 0.4 seconds on a slow signal, everything works after 1.9.
A fresh reader who knew nothing got to a first call in 3 to 4 minutes. They found 9 problems. 7 are fixed. One was chat 4's agreement form, fixed in their new app. One was that nothing says what a caller gets paid, and that stays off on purpose.

## Left
- **Live since December 24, 2026.** The update waiting for the command chat is `9e74090`: the 18 day call plan, new names, ordering prices, second looks, ten towns on the map. Every update goes by `PUT-ONLINE.md`, rehearsed start to finish: 641 site checks and 9 list checks, 0 bad
- Chat 10's lists go in with the same steps when they're there
- One more fresh reader for Close it

## The lists
- `gather.mjs` cleans every town by chat 6's rules before anything is public. The command chat has the details.
- Copy files from chats 2 and 6, never merge them.

## Not checked
- A real iPhone or Android: the text buttons, sharing a picture, two fingers on the map
- Nobody has done these for real: Cloudflare, GoDaddy, Porkbun
- PayPal's buttons for a repeating invoice, Facebook's for giving somebody access, Google Voice's on iPhone, and the Massachusetts estimated tax rule. The guides don't pretend to know
- **A town is only really "taken" when Sean says OK.** Two new people can still pick the same one until the shared board is on

## Learned
- **Green is 65 and up, shown as 70%.** That's how the list has always colored it. Chat 6's table counts 70 and up, so its greens are lower (Lynn 140, here 287).
- A town's place in `private/towns.json` is part of the name its marks are saved under. New towns go at the end.
- Woburn takes about 4 seconds on a slow signal the first time. The rest are quicker.
- Going back to the old site needs `tools/team/go-back.html`, or the old done pile looks empty.
- Never write on a page: the lowest price, or "first month free" about a plan.
