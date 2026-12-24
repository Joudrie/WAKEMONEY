# Chat 1: a real website in under an hour
**Your folders:** `tools/maker/`, `.claude/skills/`, `work/1-*`

**The goal:** Sean pastes an owner's answers into a new chat, types "make the site", and gets a finished, real website to show them in under an hour. Sean's own part is 10 minutes or less.

We have 80 front pages (`tools/fronts/`) and a demo with four kinds of business in three styles (`docs/demo/`). They're samples: the buttons don't do anything and there's one page each. This turns them into the real thing.

## Build
1. **The question sheet.** One phone page Sean fills in while talking to the owner, 5 minutes or less. Kind of business, look, what customers should do first, services or menu with prices, hours, photos, who has the web address, what they already use (Toast, Square, Vagaro). Fill in what our list already knows. It saves as you go, works with no signal, and ends with one button that copies it all as text.
2. **The maker.** Answers in, whole website out: home, services or menu, photos, about, contact, and whatever that kind needs. If the place already has a front page, the site grows out of it: same moving piece, colors and lettering. If not, it makes one. No two may look alike.
   Kinds, in the order of how many we have to call: builders and remodelers, garages and body shops, hair, nails and barbers, lawyers, plumbers, electricians and roofers, gyms and classes, landscapers and cleaners, doctors, dentists, real estate, daycares, pets. Restaurants too.
3. **Parts that really work:** call, directions, menu, price list, photo gallery, before and after, ask for a quote with photos, book a time, class schedule, order online, holiday hours, a notice across the top.
   For booking, orders, payments and forms, find the best way for a small owner: what they already use comes first, then free. The account is always in the owner's name and we never touch a card number. Write one page Sean can read in two minutes on **the best way to do online ordering**, with what each choice costs and how long it takes. Check prices on the companies' own pages and give the date.
4. **Three skills in `.claude/skills/`,** so any new chat can do it from one line: `make-site` (answers to finished site), `change-site` ("Tony's closes at 5 on Fridays now", done in minutes), `site-live` (put it online, take it offline if they don't pay, put it back, hand it over).
5. **Going live.** Read `private/docs/instructions/2-after-yes.md` first, it has what's decided. The site sits in Sean's Cloudflare account until it's paid, and the web address stays in the owner's name. Write the exact steps Sean does by hand and practice everything that needs no account.
6. **One check that runs by itself:** phone and computer, every button and link, every fact against the sheet, speed, readable for everybody, looks right with motion off and with no 3D, no sample labels or filler left in.

**Customer details never go in this repo.** Each real customer gets their own private repo. The skills have to do it that way.

## Prove it
Write answers for 10 pretend owners, one per kind, messy like real texts: missing things, bad photos, "idk whatever you think". Clearly fake names.
For each one, give a fresh agent only the skill and the answers. Write down the real start and end time. Then a second agent judges it as the owner: would I pay $700 for this? Is it as good as `tools/shop/kit/bar.jpg` and the demo?
Fix what was slow or ugly and go again, until all 10 come in under an hour with nothing broken. Put the real times in a table, the bad ones too.

## Finished when
Someone who has never seen this repo can go from pasted answers to a site ready to show, in under an hour, 10 out of 10 times.
