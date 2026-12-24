# Chat 8: redo the team site
**Your folders:** `tools/team/`, `work/team-site/`. **Your branch:** `claude/chat-8-team-site`.
Read `chats/0-rules.md` and the top of `chats/orders.md` first, then run `node tools/site.mjs open` to get the working files.

**The site:** https://joudrie.github.io/WAKEMONEY/. Sean and Cam run the business from it, on a phone, between calls. The command chat puts the new one online after Sean says yes. Don't change `docs/`.

**What Sean said:** it has the prompt and all our plans and everything, and it should look good and be easy. A price guide, a guide for leads, the map with how the towns are split up, better style and better organized. If somebody doesn't know how to do something, there's a step-by-step guide.

**What's wrong now:** about 20 look-alike buttons in one long list. You have to know where something is. It also downloads 7 MB before anything shows, and more towns are coming.

## 1. Three looks first
Make the home screen, the price guide and one step-by-step guide in three looks that are truly different, on a phone. One picture, `work/team-site/looks.jpg`, under 8000 pixels on each side. Push it and message the command chat. While you wait, do the parts that don't depend on the look: the list split up by town, the map, the words of the guides.

## 2. How it's organized
Home answers one question: **what do you need right now?** Six things at most, each with its own color, plus a search box that finds any guide, script, paper, town or business.
1. **Leads.** Who to call today, the swipe cards, every town's list. A short guide: what green means, what the score means, how to mark an answer.
2. **Map.** A real map of the towns, colored by who has them: Woburn and the towns around Wakefield are Sean's, the South Shore is Cam's once Cam starts, and the rest is next, later or not now. Tap a town for its count, its greens and its list. Changing who has a town is one line in one file. Town borders come from the Census, which is free to use.
3. **Prices.** One page you can read in 10 seconds: website, plans, extras, packages, one place or more than one. Under it, what to say when they ask, and the price prompt.
4. **On a call.** Script maker, what they push back with, the question sheet (`docs/questions/`, already online).
5. **Papers.** Agreement, receipt, meeting sheet, price card.
6. **How do I...?** The step-by-step guides.

## 3. The guides
One thing at a time: short steps, a picture where it helps, a box to tick, and it remembers where you were. Each one starts with how long it takes and what you need in hand. Check every step at the company's own help page and write the date.
- Make a call and get the meeting. Run the meeting. What to do right after a yes.
- Turn the answers into a website. Change a website. Do a seasonal look.
- Put a website online: they have no web address, they have one, they lost the login.
- Take a payment: cash, check, Venmo, PayPal. Send a receipt. When they don't pay.
- Set up a Google listing, ours and an owner's. Hand over a Facebook page.
- Put signed papers away. Set money aside for taxes. Set up a new phone. Add a town.
The words for many of these already exist or are being written. Use them, don't write them twice: Chat 1 (`work/1-going-live.md` on `claude/upbeat-goodall-63s6mj`), Chat 4 (`work/after/` on `claude/gifted-cannon-0ojdtk`), Chat 2's call plan, and the pages already on the site.

## 4. Rules that stay
- No password, no lock, no special link. Anyone can open it.
- So nothing private goes on it: no customer names or signed papers, no home address, no personal email, and never the lowest price Sean will take.
- Light by default, with a dark switch. Soft, rounded, colorful, no clutter. The lists stay dense like a spreadsheet, at least five businesses on a phone screen.
- Marks, notes and the done pile saved on Sean's phone have to carry over. Keep the same storage names and test it.
- Everything on the site now still has a home on the new one. Make a list of every page and where it went.
- Shows up in under 2 seconds on a phone with a slow connection. A town's list loads when you open it.

## 5. Done means
Someone who has never seen it finds the price of a photo shoot, Woburn's list and how to put a website online in under 10 seconds each. Everything tested on a phone and a computer. `work/team-site/PUT-ONLINE.md` says exactly how to switch over and how to go back.
