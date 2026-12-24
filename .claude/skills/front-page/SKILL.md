---
name: front-page
description: Makes a sample front page for one real local business, start to finish, from one line such as "front page for Love Joy Nails in Saugus". Use it whenever Sean asks for a front page, a sample page or a sketch of a website for a named place, or asks to redo or fix one that exists.
---

# One front page, from one line

Sean types a name and a town. Sean gets back pictures of a finished page, a 10 second clip, and three lines. Don't ask anything on the way. If the town is missing, look the name up and take the one place that fits.

What it's for: Sean shows it to the owner on a phone and says "I already made your front page". **The website is the sundae, the moving piece is the cherry.** It has to be a real, practical home page first: what they do, book, call, menu or prices, photos, hours, how to find them. True, theirs, and as good as the After side of `work/fronts/new-layout.jpg`.

## 1. Get ready
1. You need the newest work. If `tools/shop/BUILD.md` isn't in your checkout, or a page that should exist is missing: `git fetch origin claude/keen-mayer-lpr33q` and start your branch from it. `main` is empty. If `chats/0-rules.md` says other chats are working, keep its rules, and read the newest part of `chats/orders.md`.
2. The repo `joudrie.github.io` has to sit next to this one. If it doesn't: `git clone --depth 1 https://github.com/Joudrie/joudrie.github.io` in the folder above. It is public.
3. `bash tools/shop/setup.sh && node tools/site.mjs open`. Everything after this happens in `~/shop`.
4. `cd ~/shop && python3 find.py "love joy nails" saugus` gives the ID, phone, address and what we know. Has a front page already? Then Sean wants it changed: skip to step 3 and change only what was asked.

## 2. Facts and pictures
Read `tools/shop/FACTS.md` all the way through and do it for this one place. Write `~/shop/facts/<slug>.md`, pictures in `~/shop/media/<slug>/`.
- Closed, or it has a good modern website? Stop. Tell Sean in one line, with the proof.
- Look hardest for what makes the page: the list of services or the menu, prices they published themselves, hours, a booking link that is really theirs, their logo, their best photos.
- Say `ADDRESS: SHOP` or `ADDRESS: HOME OR UNSURE`. A contractor's house never goes on a page or in this repo.

## 3. Build it
Read `tools/shop/BUILD.md` all the way through and look at the new-layout picture. `bash ~/shop/new.sh <slug>` makes the workshop. Build it yourself, or give it to one agent with the fact file and that guide.
- Start with the words, the two main buttons, the list and the photos. What does a customer of this place want in the first five seconds?
- The piece comes last. `node ~/shop/used.mjs` lists the ones that exist. Take one that fits, recolor it, put their name on it. Two places of the same kind in the same town never share one. Only build a new one when nothing fits.
- Set `town`, such as `'Saugus, MA 01906'`, if it isn't Wakefield. `id` is the ID from step 1.
- `bash look.sh <slug>` and look at both pictures with the Read tool, phone first. Fix, look again, at least three times.
- `bash check.sh <slug>` ends with `bad 0`.

## 4. Let somebody else be the owner
Start one fresh agent. It doesn't get your opinion. Give it `tools/shop/JUDGE.md`, the workshop folder and the slug. Any score under 7, or anything untrue, goes back to step 3.

## 5. Finish
1. `python3 ~/shop/merge.py <slug>`. A line that starts with `!!` means a shared file changed: bring that over by hand.
2. `bash ~/shop/finish.sh <slug>` makes the preview, runs the real test and films the clip into `work/fronts/<slug>/`. `bad 0`, or it isn't finished.
3. Look at the preview, and at a few frames of the clip: `ffmpeg -i clip.mp4 -vf "fps=1,scale=200:-1,tile=10x1" -frames:v 1 ~/shop/clip.png`.
4. Add its card to `work/fronts/cards.json`, in the shape of the ones there.
5. Commit and push to your own branch.

## 6. Show Sean
Send `preview.jpg` and `clip.mp4` with SendUserFile, then say in plain words, three lines at most: what's on it, what you weren't sure of, and "Want it online?"

**Only when Sean says yes**, and only if no other chat is publishing right now: follow "Getting finished pages in", step 4, in `tools/shop/BUILD.md`. Then open the real address on a phone-size screen, look at it, and send Sean the link.

## Never
Contact the owner. Make up a fact, price, review or year. Use a face, a kid, a readable plate or a reviewer's photo. Put a home address or a personal email in this repo.
