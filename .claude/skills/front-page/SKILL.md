---
name: front-page
description: Makes a sample front page for one real local business, start to finish, from one line such as "front page for Love Joy Nails in Saugus". Use it whenever Sean asks for a front page, a sample page or a sketch of a website for a named place, or asks to redo or fix one that exists.
---

# One front page, from one line

Sean types a name and a town. Sean gets back pictures of a finished page, a 10 second clip, and three lines. Don't ask anything on the way. If the town is missing, look the name up and take the one place that fits.

What it's for: Sean shows it to the owner on a phone and says "I already made your front page". So it has to be one of a kind, true, and as good as `tools/shop/kit/bar.jpg`.

## 1. Get ready (5 minutes)
1. You need the newest work. If `tools/shop/BUILD.md` isn't in your checkout, or a page that should exist is missing: `git fetch origin claude/keen-mayer-lpr33q` and start your branch from it. `main` is empty. If `chats/0-rules.md` says other chats are working, keep its rules.
2. The repo `joudrie.github.io` has to sit next to this one. If it doesn't: `git clone --depth 1 https://github.com/Joudrie/joudrie.github.io` in the folder above. It is public.
3. `bash tools/shop/setup.sh && node tools/site.mjs open`. Everything after this happens in `~/shop`.
4. `cd ~/shop && python3 find.py "love joy nails" saugus` gives the ID, phone, address and what we know. Has a front page already? Then Sean wants it changed: skip to step 4 and change only what was asked.

## 2. Facts and pictures (10 minutes)
Read `tools/shop/FACTS.md` all the way through and do it for this one place. Write `~/shop/facts/<slug>.md`, pictures in `~/shop/media/<slug>/`.
- Closed, or it has a good modern website? Stop. Tell Sean in one line, with the proof.
- Start the file with **ONLY THEM**: three things that make this place different from every other one in its trade. The name counts. So does a mascot, a sign, a machine, a story, a thing they say.
- Say `ADDRESS: SHOP` or `ADDRESS: HOME OR UNSURE`. A contractor's house never goes on a page or in this repo.

## 3. The idea (5 minutes)
`cd ~/shop && node used.mjs` lists every moving piece, lettering and top color that's taken. Then think of five ideas and keep the one that passes all of these:
- It could only be this business. Cover the name: would the owner still know it's theirs?
- You know what it is in half a second, on a phone.
- It's a big chunky character or thing you want to touch. It does something funny or satisfying.
- Scrolling makes it do three different things, and each one is a service they sell.
- Nobody has it yet, and neither does anything close to it.

Good ones came from the name (Lefty's Place got one giant left paw), the sign (the cobbler doll in the window came to life), the trade turned upside down (the waxing client is a peach) or their own story (the firm's white Victorian pops up out of a law book).
Never make a joke that lands on the owner or their customers.

## 4. Build it (40 minutes)
Read `tools/shop/BUILD.md` all the way through and look at the bar picture. `bash ~/shop/new.sh <slug>` makes the workshop. Build it yourself, or give it to one agent with the fact file, the idea and that guide.
- Set `town`, such as `'Saugus, MA 01906'`, if it isn't Wakefield. `id` is the ID from step 1.
- Look at your own pictures with the Read tool every time something changes. At least six times, phone first.
- `bash check.sh <slug>` ends with 0 bad three times.

## 5. Let somebody else be the owner (5 minutes)
Start one fresh agent. It hasn't seen the idea and doesn't get your opinion. Give it `tools/shop/JUDGE.md`, the workshop folder and the slug. Any score under 7, or anything untrue, goes back to step 4. Usually it takes one round, sometimes two.

## 6. Finish (5 minutes)
1. `python3 ~/shop/merge.py <slug>`. A line that starts with `!!` means a shared file changed: bring that over by hand.
2. `bash ~/shop/finish.sh <slug>` makes the preview, runs the real tests and films the clip into `work/fronts/<slug>/`. "bad 0" three times, or it isn't finished.
3. Look at the preview, and at a few frames of the clip: `ffmpeg -i clip.mp4 -vf "fps=1,scale=200:-1,tile=10x1" -frames:v 1 ~/shop/shots/clip.png`.
4. Add its card to `work/fronts/cards.json`, in the shape of the ones there.
5. Commit and push to your own branch.

## 7. Show Sean
Send `preview.jpg` and `clip.mp4` with SendUserFile, then say in plain words, three lines at most: what it does, what you weren't sure of, and "Want it online?"

**Only when Sean says yes**, and only if no other chat is publishing right now: follow "Publishing finished pages" in `tools/shop/BUILD.md` from step 6. Then open the real address on a phone-size screen, look at it, and send Sean the link.

## Never
Contact the owner. Make up a fact, price, review or year. Use a face, a kid, a readable plate or a reviewer's photo. Put a home address or a personal email in this repo.
