---
name: front-page
description: Makes a sample front page for one real local business, start to finish, from one line such as "front page for Love Joy Nails in Saugus". Use it whenever Sean asks for a front page, a sample page or a sketch of a website for a named place, or asks to redo or fix one that exists.
---

# One front page, from one line

Sean types a name and a town. Sean gets back pictures of a finished page, a 10 second clip, and three lines. Don't ask anything on the way. If the town is missing, look the name up and take the one place that fits.

What it's for: Sean shows it to the owner on a phone and says "I already made your front page". **The website is the sundae, the moving piece is the cherry.** A real, practical website first: what they do, book, call, menu or prices, photos, hours, how to find them. True, theirs, and as good as `work/fronts/five-styles.jpg`.

## 1. Get ready
1. You need the newest work. If `tools/fronts/page.mjs` isn't in your checkout: `git fetch origin claude/keen-mayer-lpr33q` and start your branch from it. `main` is empty. If `chats/0-rules.md` says other chats are working, keep its rules, read the newest part of `chats/orders.md`, and check that no other chat has this place on its list (`chats/*front-pages*.md` in the newest `origin/claude/keen-mayer-lpr33q`). It does? Stop and say so.
2. `bash tools/shop/setup.sh && node tools/site.mjs open && bash tools/fronts/engine.sh`
3. `cd ~/shop && python3 find.py "love joy nails" saugus` gives the ID, phone, address and what we know. The website it prints can be an old address that strangers took over (gambling, for sale): look with `curl -sL` first, never open or link it blindly. `tools/fronts/sites/<slug>.json` exists already? Then Sean wants it changed: skip to step 3 and change only what was asked.

## 2. Facts and pictures
Read `tools/shop/FACTS.md` all the way through and do it for this one place. Write `~/shop/facts/<slug>.md`, pictures in `~/shop/media/<slug>/`.
- A photo and nothing says who posted it? Only use it if it shows the shop, the sign or the work, with nothing pointing to a customer. Say so in `notes.src` and tell Sean.
- Closed, or it has a good modern website? Stop. Tell Sean in one line, with the proof.
- Look hardest for what makes the page: the list of services or the menu, prices they published themselves, hours, a booking link that is really theirs, their logo, their best photos.
- Say `ADDRESS: SHOP` or `ADDRESS: HOME OR UNSURE`. A contractor's house never goes on a page or in this repo.

## 3. Build it
Read `tools/shop/BUILD.md` all the way through and look at the five-styles picture.
1. Pick the kind and the style that suits this place and the photos you have. `node tools/fronts/taken.mjs <town or trade>` shows which styles, pieces and colors are taken. Not the same look as the last one in that trade.
2. Write `tools/fronts/sites/<slug>.json`, photos and logo in `tools/fronts/art/<slug>/`. Start with the words, the main button, the six quick buttons, the list and the photos. What does a customer of this place want in the first five seconds?
3. The moving piece last. Take one that fits, recolor it, put their name on it.
4. `node page.mjs <slug>`, look at the phone, the whole page, the computer, the other pages. Fix, look again, at least three times.
5. `bash check.sh <slug>` ends with `0 bad`.

## 4. Let somebody else be the owner
Start one fresh agent. It doesn't get your opinion. Give it `tools/shop/JUDGE.md` and the slug. Any score under 7, or anything untrue, goes back to step 3.

## 5. Finish
1. `bash ~/fronts/engine/slot.sh node tools/fronts/show.js <slug>` makes the preview and the clip in `work/fronts/<slug>/`.
2. Look at them. A few frames of the clip: `ffmpeg -i clip.mp4 -vf "fps=1,scale=200:-1,tile=10x1" -frames:v 1 ~/shop/clip.png`.
3. Add its card to `work/fronts/cards.json`, in the shape of the ones there.
4. Commit only your own files: `git add tools/fronts/sites/<slug>.* tools/fronts/art/<slug> work/fronts/<slug> work/fronts/cards.json`, never `git add -A`. Push to your own branch.

## 6. Show Sean
Send `preview.jpg` and `clip.mp4` with SendUserFile, then say in plain words, three lines at most: what's on it, what you weren't sure of, and "Want it online?"

**Only when Sean says yes**, and only if no other chat is publishing right now: "Getting it online" in `tools/shop/BUILD.md`. Then open the real address on a phone-size screen, look at it, and send Sean the link.

## Never
Contact the owner. Make up a fact, price, review or year. Use a face, a kid, a readable plate or a reviewer's photo. Put a home address or a personal email in this repo.
