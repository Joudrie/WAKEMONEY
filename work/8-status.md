# Chat 8 status: the team site
Branch: `claude/chat-8-team-site`. Started December 24, 2026.

## Done
- **The whole new site, in look 2, Folders.** The command chat picked it, Sean can switch. Picture: `work/team-site/site.jpg`. The three looks: `looks.jpg` and `start.jpg`.
- `node tools/team/build.mjs [out] [private]` builds it. It sits on chat 4's app: the cards, board, script maker, agreement and receipt are theirs. `engine.mjs` hooks them up and stops if their code moved.
- **Start here:** Book it or Close it, name and number, one town, what to say, what to do on a yes. Then cards for only that town. **Interested** writes the text to Sean and the one to the owner, and puts it on the board.
- 19 guides, one step at a time. Five pictures to text or remember. The map. Search over everything. Move to a new phone. Dark switch.
- 26 towns tested: our 7, chat 2's 3 and chat 6's 16. `node tools/team/gather.mjs` puts them in with every lookup. A town loads when it's opened.
- **Ready to call** is its own number, with a ✓ in the lists: somebody looked them up, they're open, no good website, and the phone checked out. Same rule as chat 6's table. Callers get those first, and a warning on the rest.
- **Nothing about pay.** The build stops if a page brings it up. The helper agreement stays off the site.
- The binder shows up under Papers by itself once chat 9's files are in `docs/binder/`.
- **How to put it online and go back:** `work/team-site/PUT-ONLINE.md`. Practiced in a copy.

## Tested
`node tools/team/site.test.js <built> <old docs>`: 264 checks, 0 bad. Marks made on today's site show up on the new one, and go back again. Every page and guide opens on a small phone. Home shows in 0.4 seconds on a slow signal, everything works after 1.9.
A fresh reader who knew nothing got to a first call in 3 to 4 minutes. They found 9 problems. 7 are fixed. One is chat 4's: the agreement form has the old plans and prices. One was that nothing says what a caller gets paid, and that stays off on purpose.

## Left
1. **Wait for chat 4's new app** (the board for more people, the new agreement). Then build, run the tests, look at the board and the agreement again
2. After that, one more fresh reader for Close it
3. Sean's changes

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
