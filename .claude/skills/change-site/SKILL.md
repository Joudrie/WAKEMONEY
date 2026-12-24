---
name: change-site
description: Use when Sean asks for a change to a customer's website that already exists, such as "Tony's closes at 5 on Fridays now", new prices, a new photo, holiday hours, a notice across the top, a page added or taken off, a holiday look or a sale (for one or "for everybody"), or "the button goes to the wrong place".
---

# Change a customer's website

A small change takes minutes. Change the one thing, check it, put it back up. Don't redesign anything nobody asked for.

## 1. Get their site
Each customer has a private repo in Sean's GitHub called `site-<slug>`. Find it with the tool `list_repos` (search part of the name), attach it with `add_repo` (access: push), and clone it to `~/sites/<slug>`. Already on this computer? `git pull` there. Two that could be meant: ask Sean which one, in one line. That's the only question worth asking first.

```
cd ~/sites/<slug> && bash engine/ready.sh      # puts the tools in place on a new computer
```

## 2. Change it
Everything is in `site.json` (`engine/SITE.md` says what each field is). Add what Sean said, word for word with the date, to the bottom of `answers.txt` first. The check holds the website against that file, so without it the new number counts as made up. When a new fact replaces an old one, write `(was: …)` after it.

| They say | Change |
|---|---|
| "closes at 5 on Fridays now" | `hours.fri`. Look for the old time in words too: `grep -n "Friday\|6" site.json` |
| "closed Christmas", "open late the 23rd" | `holidays`. It shows two weeks before and goes away by itself |
| "closed the 14th to the 16th, back the 17th" | `holidays` for each day, so "Open now" is right, and `notice` with their words, `from` two weeks before, `until` the last day. No reason given: just the dates. They book online? Remind them to block those days there too |
| "brakes are 200 now" | the price in `list` and everywhere else it's said: `grep -n "180" site.json`. If the site says “prices as of”, today's month in `listAsOf` |
| "new menu" | read it line by line into `list`. Say how many items changed, came in and went out |
| "new photo" | put it in `photos/in/`, `python3 engine/photo.py`, look at it, then use it |
| "take that picture off" | out of `photos` and every `only`, a headline that counts them ("a couple of…"), and one line in `left` with the reason. Somebody in it doesn't want it? `git rm` the picture too, in `photos/` and `photos/in/` |
| "could it say somewhere that…" | people need it before they come: `home.rows` (up to four words each) or the line above the buttons. Otherwise the page it belongs to, and `faq` |
| "we use Square now" | the `url` of `book` or `order` |
| "make it Christmas-y", "the spring look" | `season`: `[{ "look": "christmas", "from": "2026-12-01", "until": "2026-12-27" }]`. It goes away by itself. Asked for in the middle of it: `from` is today. More in `engine/SITE.md`, Seasonal looks |
| "a sale for Dani's this weekend" | `season` with `"look": "sale"`, both dates, and the owner's own words in `say`, the same words in `answers.txt`. What's on sale or how much is missing: ask Sean, never make it up |
| "I don't like the look" | another word in `style`. The facts stay as they are. Send Sean both pictures |
| "add a page about…" | `pages`. Only when there's enough to say for a page |

**"Turn on Christmas for everybody"** means everybody on the year-round plan. Get every `site-…` repo into `~/sites/` (step 1), then from WAKEMONEY:
`node tools/maker/season.mjs christmas --from 2026-12-01 --until 2026-12-27 --plan ~/sites/*`   (four for the year: `--year --plan`, out again: `--off christmas`)
Send Sean the one picture it makes and what it says to look at. After Sean says yes: commit and push each site, then the command it prints puts them up.

If the change makes something else untrue (new hours but the front page says "open till 6"), change that too. A new design, a new page or a 3D piece isn't a small change: it has a price, so do it only when Sean says so.

## 3. Check it and put it up
```
node engine/build.mjs && node engine/check.mjs       # 0 bad
node engine/look.mjs <the page that changed>         # look at shots/look.png yourself
git add -A && git commit -m "Friday closes at 5" && git push
```
Then the skill `site-live` puts it online if the site is live. A price, a phone number or an address: send Sean `shots/look.png` (with the tool that sends files, if there is one) and wait for a yes before it goes live.

## 4. Tell Sean
One or two lines: what changed, where, that it's checked, and whether it's online yet. Something you noticed on the way (a holiday that's over, a web address about to run out) in one more line.
