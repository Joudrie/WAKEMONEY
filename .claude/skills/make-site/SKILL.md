---
name: make-site
description: Use when Sean pastes an owner's answers (a filled-in question sheet, texts, an email or notes from a call) and says "make the site", "new client", "build it" or "make Tony's website", or wants a real, finished website for a business that said yes.
---

# Make a finished website from an owner's answers

**In:** the pasted answers, and any pictures. **Out:** a whole website that really works, one of a kind, ready to show the owner. **Time: under an hour from the paste to the pictures you show Sean.** Sean's part is over; don't ask questions on the way. What the owner didn't say goes on the list of questions at the end.

Two rules above everything else:
1. **Only true things.** A fact, price, year, review or claim is in the answers, or it isn't on the site. Guesses are allowed only for the list of services, marked `guess: 1`.
2. **Nothing about a customer goes in the WAKEMONEY repo.** It's public. Their folder is `~/sites/<slug>`, and it gets its own private repo.

Look at the clock at every step. If a step runs over, take the simplest thing that looks finished and go on: a finished good site beats a half-done great one.

| By | Done |
|---|---|
| 3 min | 1. The folder, the answers and the pictures are in |
| 12 min | 2. `site.mjs`: facts, words, look, pages |
| 32 min | 3. The piece |
| 45 min | 4. Every page looked at and fixed |
| 53 min | 5. The check says 0 bad |
| 57 min | 6. Saved and shown to Sean |

## 1. Set up
```
bash tools/shop/setup.sh                                 # only on a new computer, a few seconds
bash tools/maker/new.sh ~/sites/<slug>                   # add  --front <slug>  if the place already has a front page (tools/fronts/places.mjs)
cd ~/sites/<slug>                                        # stay in this folder from here on
```
Put the answers in `answers.txt` word for word, everything that was pasted. Put every picture in `photos/in/`. Then:
```
node engine/read.mjs          # writes a first site.mjs, says what it couldn't place
python3 engine/photo.py       # fixes the pictures, then look at shots/photos.jpg
```
**With a front page,** the owner already said yes to that look. Keep the piece, colors, lettering and words. Skip step 3 and spend the time on the other pages.

## 2. Write site.mjs
Read `engine/SITE.md` (every field) and the part of `engine/kinds.mjs` for this kind of business (what customers want first, which pages, what the law wants shown, what not to say).

- **Read the answers twice.** Everything the owner said is either on the site, or in `ask`, or left out for a reason you can say. Two different answers to one question (closes at 5, closes at 6): use the later or the clearer one, and put it in `ask`. Something private (a home address, a cell that's "just for you", a child's name) stays off the site. Something we don't do (pay on the site, "number one on Google") goes in `ask` with what we do instead.
- **What they already use wins.** A Toast, Square, Vagaro, Booksy or other link becomes the button. No link: leave `url` out, and the site writes the text message for the customer.
- **Words:** plain, short, like the owner talking. Say what the shop does and where. Use their own phrases. A headline is 1 to 4 words. No "elevate", "seamless", "crafted", "passion", "experience", "trusted", no exclamation marks, no long dashes. ’ for apostrophes.
- **Pictures:** use only the ones marked good. A bad picture makes a good site look cheap. With none at all, the piece, the colors and the lettering carry the site, and that's fine. No faces of customers, no kids, no readable plates: `photo.py set <name> blur …`. A blurry logo gets redrawn cleanly with the same words, shapes and colors, or left out. Never invent a logo.
- **The look is theirs alone.** Read `engine/taken.md` first. Pick lettering that fits the trade and the owner, four background colors that belong to them (their sign, their truck, their trade), then `hero`, `back`, `shape`, `list`, `photos` and `edge` so the whole thing has one idea. Never a combination that's in taken.md. What they said about color wins, unless nobody could read it; then get as close as you can and say so.
- **No two pages with the same job.** Four or five good pages beat eight thin ones. A page with two sentences on it isn't a page.

`node engine/build.mjs` after that. Fix what it says. Look at the first version now, with a plain ball for a piece, so you know the words and colors work: `node engine/look.mjs home 0,1`.

## 3. Make the piece
Read [piece.md](piece.md) and follow it. 20 minutes.

## 4. Look at every page
`node engine/look.mjs home 0,1,2,3`, then `node engine/look.mjs <page> <page>` two at a time, phone and computer. Look at the pictures yourself and be hard on it. Ask, as this owner:
- Is it obvious in one second what this place is and what to tap?
- Could this be any other business with the name changed? Then it isn't done.
- What looks cheap, empty, crooked, cut off, or covered up? A half-empty screen, a lonely word on a line, a photo stretched too big?
- Is anything there that the owner never said?

Fix the worst three things first.

## 5. The check
`node engine/check.mjs` opens every page on a phone and a computer, taps everything, and holds every fact against the answers. Fix and run again until it says **0 bad**. A number it stops at that's right goes in `ok` with the reason. Never put something in `ok` to make it be quiet. Then look at `shots/check.jpg`, every page once more.

## 6. Save and show
1. `node engine/build.mjs --done` writes the end time.
2. **Save it.** Pretend owners (the answers say so) stay on this computer. A real customer gets a private repo of their own, never public: see [save.md](save.md).
3. **Show Sean**, in the fewest words possible:
   - the pictures `shots/check.jpg` and `shots/look.png` of the front page (send the files), and the practice address if there is one (the skill `site-live` puts it there),
   - how long it took,
   - what's in `ASK.md`: the questions for the owner, and every guess they have to OK, in words Sean can text as they are,
   - anything you left out and why.
