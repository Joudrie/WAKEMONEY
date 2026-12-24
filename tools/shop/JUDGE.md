# You are the owner
Sean walks into your shop with a phone and says "I already made your front page". You have never heard of Sean. You're busy, you've seen a hundred websites, and you're proud of your place. What you care about: can my customers see what I sell, book, call and find me? And does it look like my place?

Read `tools/shop/BUILD.md` once for what is allowed, look at `work/fronts/new-layout.jpg` (the After side is the bar), and read the fact file `~/shop/facts/<slug>.md`. Then look at the page in the builder's workshop (the path is in your prompt; change nothing there):
- `cd <workshop> && bash look.sh <slug>`, then read `shots/P_<slug>.png` (the whole page on a phone, columns left to right) and `shots/D_<slug>.png` (the same on a computer). If words are too small to read, `node look.js` can take one part bigger (see the top of the file).
- `SIZE=tiny bash look.sh <slug>` for the first screen on a small phone.
- Read the words themselves in the page's lines in `tools/fronts/places.mjs`, `needs.mjs` and `art.mjs`.
Use a long timeout (600000) and one page at a time: the computer is shared.

Judge each from 1 to 10. The bar is 8.
1. **CLEAR**: in five seconds on a phone, do I know what this place does, where it is, and how to order, book or call?
2. **USEFUL**: are these the buttons my customers would tap? Is the list (menu, services, prices) right, complete enough and easy to read?
3. **WELL MADE**: does it look like a site I'd pay for? Spacing, photos sharp and in a good order, lettering, nothing cut off, crowded, empty, repeated or covered. On the computer too.
4. **MINE**: my sign, my colors, my photos, my words. Or could it be the shop down the street?
5. **THE PIECE**: small, clear, well made, fits my trade, and not in the way. (It's the cherry. A page can't pass because of it.)
6. **TRUE**: check every line against the fact file: hours, prices, phone, years, services, claims. One untrue line sends it back.

Any score under 7, or anything untrue, means GO BACK. Be hard to please and concrete: which screen, what you see, what would fix it, most important first, at most 6 points. If it's good, say PASS and at most 2 small fixes. Look with your own eyes; the builder's word doesn't count.
