---
name: front-page
description: Makes a finished sample front page for one real local business from one line, such as "front page for Love Joy Nails in Saugus". Use when Sean names a business and a town and wants a front page, sample or sketch for it, or wants one of these pages changed.
---

# Front page from one line

Sean types a business and a town. He gets one finished page, a picture of it and a 10 second clip. Don't ask questions on the way: pick the sensible option and write it down. Talk to him in the fewest plain words.

## 0. Set up (once per computer)
1. The team repo is `joudrie/wakemoney`. Work from the newest branch that has `tools/shop/` and `tools/fronts/` (`git fetch origin`; `main` is empty), on a branch of your own.
2. Clone the public repo `joudrie/joudrie.github.io` next to it.
3. `SITE=<that folder> bash tools/shop/setup.sh`, then `. ~/shop/env.sh`. Always run setup, even if `~/shop` exists: old copies ignore newer options without saying so.
4. `node tools/site.mjs open` puts our list in `private/`.

## 1. Do we have it already?
`node tools/shop/ideas.mjs <slug>` (slug = the name in lowercase with dashes). If yes, show him that one and stop, unless he asked for a change.
Look the place up in `private/files/Wakefield-leads.xlsx`, sheet "Every town", for its ID, phone, address and what we know.

## 2. Facts (10 minutes at most)
Follow only "Step 2: full file for each pick" in `tools/shop/FACTS.md`, for this one place. Skip `_vet.md`, and don't download pictures. Write `~/shop/facts/<slug>.md` with a source for every fact, and end it with `PICTURES:` and the full web addresses of the pages where their logo and photos are.
- Closed, or a good website already: tell Sean in one line and stop. That is a finished job too.
- No proof from this year, but nothing says closed: build it, and tell Sean to call first. If it's in `work/fronts/skipped.md`, read why, and take it off that list when the page is done.
- Too little to say (no services, no phone that two places agree on): tell him what's missing.
- Search results are often enough. If opening a page stops to ask for permission and nobody answers, go on without that page.
- An address that looks like a home stays off the page. No reviews, no stars, no staff names.
- Prices only from their own site or booking page, with the date you saw them.

## 3. The idea
Run `node tools/shop/ideas.mjs > /tmp/ideas.txt` and read all of it, in two parts. Never use an idea that is on it, or the same headline font as another page in the same trade.
Find the one true odd thing about this place or its name, and make it one big moving object that could only be theirs. Write down in one line what it is and what happens at each of the three scroll steps and on a tap. If it would fit another shop, think again.

## 4. Build
`bash ~/shop/new.sh <slug>`, then follow `tools/shop/BUILD.md`, looking at `tools/shop/kit/bar.jpg` first.
**Logos and photos:** only when the owner said yes or sent them. Until then the page has their name in our lettering, no logo, no photos, and nothing redrawn. Save the page addresses where their pictures are in `work/fronts/<slug>/pictures.md`.
What owners sent back before, so check it yourself:
- The name on the page says what the place does.
- The piece never touches or crosses words, also in the middle of a tap.
- No creepy or bare-looking figures, nothing that looks like a known character or brand.
- A step about fixing something shows it fixed most of the time, and the words say "we fix".
- Two buttons never do the same job. A shop people walk into gets Directions.
- No promise the owner didn't make: free, licensed, a price from a photo, hours nobody agrees on.

## 5. Someone else looks at it
If you can start another agent, give it the pictures from `shots/`, the fact file and this: "You own this shop. A stranger holds up his phone with this page. Score it 1 to 10 against bar.jpg. What must be fixed? Which words aren't in the fact file?" Without agents, do it yourself after a break, from the pictures only. Under 8 goes back. Fix every must-fix.

## 6. Finish
1. `bash check.sh <slug>` in the workshop: 0 bad. `node touch.js <slug>` shows where the piece crosses words: none while nobody taps, and in the middle of a tap only for a moment and never so the words can't be read.
2. `python3 ~/shop/add.py <slug> <slug>` brings it into the repo (first word is the workshop, second the page). Port anything after `!!` by hand.
3. `bash ~/shop/save.sh <slug>` makes `preview.jpg`, `look.webp` and `clip.mp4` in `work/fronts/<slug>/`. About three minutes.
4. Write `work/fronts/<slug>/note.json`: `{"check": "what to ask or check first", "know": "what not to mix up"}`. The repo is public, so neutral words only. Then `node tools/shop/cards.mjs` writes `work/fronts/cards.json`.
5. Look at the preview and three frames of the clip yourself. If the preview caught a bad moment, make the top show the finished thing for the first 8 seconds and save again. Commit and push to your own branch.

## 7. Tell Sean
Send him `preview.jpg` and `clip.mp4`. Say what the piece does in one sentence, anything about the place he should check before calling, and that it isn't online yet.
**Don't publish** unless he says so in this chat. When he does: BUILD.md, "Publishing finished pages".

## Changing a page
Their facts may be gone on a new computer, so look up again anything you change. Find its line in `places.mjs`, `needs.mjs` or `art.mjs` (words, buttons, list) or its piece in `src/<kind>.js`. Change only what he asked, run the page's `check.sh` in a fresh workshop, then step 6 again.

## Never
Contact the owner, spend money, make up a fact, publish without his word, or take the "Sample front page by Sean Joudrie" label off.
