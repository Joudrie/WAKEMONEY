---
name: make-site
description: Use when Sean pastes an owner's answers (the prompt from the question sheet, texts, an email or notes from a call) and says "make the site", "new client", "build it" or "make Tony's website", or wants a real, finished website for a business that said yes.
---

# Make a finished website from an owner's answers

**In:** the pasted answers, and any pictures. **Out:** a whole website that really works, ready to show the owner. **Time: 10 to 15 minutes from the paste to the pictures you show Sean, never over an hour.** Sean's part is over: don't ask questions on the way. What the owner didn't say goes on the list of questions at the end.

**The aim:** a customer on a phone finds the hours, the prices and the phone number in five seconds, and the owner thinks it looks expensive.

Two rules above everything else:
1. **Only true things.** A fact, price, year, review or claim is in the answers, or it isn't on the site. The one exception is a list of services nobody gave us, marked `"guess": 1`. A blank you could fill in yourself (which teacher, small or large, how fast they answer) is a question for `ASK.md`. The same goes for a promise: “we'll call you back”, “not listed? call us”.
2. **Nothing about a customer goes in the WAKEMONEY repo.** It's public. Their folder is `~/sites/<slug>`, and it gets its own private repo.

| By | Done |
|---|---|
| 1 min | 1. Folder, answers and pictures are in |
| 5 min | 2. `site.json`: facts, words, sections, style |
| +10 min | 3. The moving piece, only when they said yes to it |
| 14 min | 4. Looked over twice, and the check says 0 bad |
| 15 min | 5. Saved and shown to Sean |

If a step runs over, take the simplest thing that looks finished and go on. Fast already? Spend the rest on the second look-over: that's what makes a 7 a 9.

## 1. Set up
From the WAKEMONEY folder:
```
bash tools/maker/new.sh ~/sites/<slug>        # add  --front <slug>  if the place already has a front page (tools/fronts/places.mjs)
cd ~/sites/<slug>                             # stay in this folder from here on
```
Put the answers in `answers.txt` word for word, all of it. Put every picture in `photos/in/`. Then:
```
node engine/read.mjs          # writes a first site.json, and says what it couldn't place
python3 engine/photo.py       # fixes the pictures. Then look at shots/photos.jpg and fill in photos/look.txt
```
Look at `shots/photos.jpg` yourself, one picture at a time: **which way is up** (what hangs, hangs down; tile lies flat; letters read), what is it, who is it if the answers say so ("Burr is the gray one"), sharp enough to be big, nobody's face or plate that shouldn't be there. Write it down in `photos/look.txt`, one line per picture. `python3 engine/photo.py look <name>` shows one big, `set <name> turn -90` (or `crop`, `blur`, `bright`, `clear` for haze) fixes it, `split <name> before after` cuts a side-by-side in two, and `logo <name>` cuts out a logo. Can't tell what it shows or whose it is? A `?` there asks the owner. All of it: `photo.py --help`. A picture of a menu or price list: read it line by line into `list`.

## 2. Write site.json
Read `engine/SITE.md` (every field), and run `node engine/kinds.mjs <kind>`: one screen with what customers of this kind want first, the pages and sections, what the law wants shown, what never to say. No kind that fits: take the nearest.

- **Read the answers twice.** Everything the owner said ends up on the site, in `ask`, or in `left` with the reason.
  - Two answers to one question (closes at 5, there till 6): pick the safe one, print only that one, everywhere, and put it in `ask`. Never both on the site.
  - Private things (a home address, a cell that's "just for you", a child's name) stay off the site: `left`. So does the child's story without the name. In a small town everybody knows who it is.
  - Something we don't do (pay on the site, "number one on Google") goes in `ask`, with what we do instead.
  - Something they weren't sure of ("or there's a dot in it, check that"): not on the site, a question in `ask`.
  - Nobody knows yet if the phone gets texts: leave `text` out and ask. The form then helps people call, and one word turns it into texting later.
  - "Whatever you think": decide, and go on.
- **The yes and no taps are orders.** No gallery means no gallery.
- **A wish that would hurt them** (prices in cursive, pale yellow words): do it where it's decoration, not where customers have to read, and tell Sean in one line.
- **The first phone screen says what this owner says most.** Name, what they do in the customer's words ("bathrooms, kitchens and decks", not only "remodeling") and the town come first. Then what people like best about them, in their words ("we call the adjuster"): that's the headline. What they're sick of explaining ("no oil changes", "I don't take divorce cases") sits right above the Call button. When to come and what it costs are there too, as far as they said it ("drop off 8 to 9:30", "a ballpark the same day").
- **What they already use wins.** A Toast, Square, Vagaro or Booksy link becomes the button. No link: leave `url` out, and the site writes the text message for the customer.
- **Ordering online, three answers.** "I already have it": `order: { "with": "Toast", "url": "…" }`. "Text it to my phone": `order: { "how": "text" }`, paid at pickup. "Pay by card, set up on Square": the same text order, plus `wants.square: 1`, until the owner has made the Square account and Sean pastes the link. Never type a card number, never make the account.
- **Style:** the word in the answers. "You pick": `grep -h "says:" engine/styles/*/style.mjs` tells who each one suits. Pick the one that fits how this owner talks, looks and what pictures there are. Build it in two styles when you can't decide (it's one word) and keep the better one.
- **Colors:** what they said about color wins, unless nobody could read it; then as close as you can get, and say so. Nothing said, or "whatever you think": take them from their logo, sign or pictures, and set `colors.ours` to 1, so the owner gets asked.
- **Words:** plain and short, like the owner talking, in their own phrases. No "elevate", "seamless", "crafted", "passion", "experience", "trusted", no exclamation marks, no long dashes. ’ for apostrophes. Every page needs a reason to be there: a page with two sentences on it isn't a page. An owner who said little gets a small site: front page, about, contact. Three full pages beat five thin ones.
- **Pictures:** `photo.py` only guesses. Look at every one yourself; you decide. An owner's best real picture that's a bit small beats a sharp dull one. A bad picture makes a good site look cheap, and a site with none can look finished: **no pictures at all? Draw.** `node engine/draw.mjs` makes ready ones in the site's two colors for electrician, plumber, builder, roofer, yard, barber, salon, pets and body (colors first, then `photo.py` again). Draw at least one yourself out of something they said (a cover plate put on straight): any `.svg` in `photos/in/` becomes a picture, its `<title>` says what it is. One that shows the wrong trade (open hoods for a body shop) is worse than none. The best one goes on top. Say in `alt` what you see. No faces of customers, no kids, no readable plates: `photo.py set <name> blur …`. A blurry logo gets redrawn cleanly with the same words, shapes and colors, or left out. Never invent one. No picture of the front, the owner or the inside: ask for it in `ask`.

- **Something this owner needs that no section does:** write your own in the site's `parts/` folder (SITE.md shows how). What makes them different is worth 5 minutes.

`node engine/build.mjs`, and fix what it says. Look right away: `node engine/look.mjs home`.

## 3. The moving piece
Only when `wants.moving` is 1. Read [piece.md](piece.md). 10 minutes. With `--front` there's one already.

**Grown from a front page (`--front`)?** They said yes to THAT page. It's the first screen of the new site as it is: the same big name, the same piece at the same size, the same colors and the ride under it. Don't trade it for a style's own first screen, however pretty. The style is only for what comes after it. The maker doesn't do this by itself yet (plan: `work/1-unfinished/engine/front-page-home.txt`): until then, get as close as you can in your own folder and tell Sean what's different. Whatever that page said and the site doesn't (a button, a link, "free" parking) goes into one question.

## 4. Two look-overs, then done
**First look-over: as a customer on a phone.** `node engine/look.mjs home <page>`, then the other pages, two at a time. Look at the pictures yourself.
- What is this place, where is it, is it open, what does it cost, how do I call? Five seconds.
- What's empty, crooked, cut off, covered up, stretched, said twice?

Fix it. Then `node engine/check.mjs`. It opens every page on a phone and a computer, taps everything, and holds every fact against the answers. Fix what it says and look again only there, it takes a second: `node engine/check.mjs menu 320` (page, width). Then the whole check, until **0 bad**. A number it stops at that's right goes in `ok` with the reason. Never use `ok` to make it be quiet.

**Second look-over: as the owner who's paying real money for it.** Start a helper who plays the owner ([owner.md](owner.md), a minute or two, it finds what you've stopped seeing). While it looks, you look too: at `shots/check.jpg`, every page on phone and computer, and read `shots/said.txt`: every line they said, and where it went. Then answer these one by one. Owners gave sites a 7 for exactly these, with 0 bad:

| Ask | A no means |
|---|---|
| First phone screen: what they do in the customer's words, town and state, when to come, what it costs or how that works? | put it there before anything else |
| What they get asked the most ("do you take my insurance?"): is the answer on the first phone screen, or one tap from it, and in the menu? | put it there |
| Everybody and everything they named: is it there, by name, next to its own picture? | the people and the story go on the front page, not only on "about" |
| Does it name anybody they said no to ("No DoorDash")? | say what they do want: "Order from us direct" |
| Does it ever ask customers for what this owner is sick of? ("Call to check" for somebody who can't pick up, "text us about your car") | take it out |
| Is every line on the first screen true on a Sunday night, on a holiday, at lunch, and after the last drop off? | say when to come, not when somebody's inside |
| Every picture the right way up, shown once, soft ones small? | `photo.py set`, or out |
| Does the picture show what the words next to it say? (a cemented tower under "no cement", a mansion's lawn under "small yard, $45") | crop it, move it, or other words |
| Partners, family, staff: does the site pick a side they didn't pick? ("owner" for one, "partner" for the other; "or ask for Tyrell, same thing") | the same words for both, and a question in `ask` |
| A bare word on a list a customer may not know ("night guards")? | one plain line that says what it is. What any dictionary says is fine, a promise about this shop isn't |
| Does each promise stand there once? ("We don't disappear", five times on one page) | keep the best one |
| Has every page on a computer a picture, a drawing or something of its own? | a picture, two columns, or join it with another page |
| Do the words on a button come true, on a phone and on a computer? | other words |
| Does it talk like them? One person says I, not we. A lawyer doesn't talk like a pizza shop. | rewrite that line |
| Would it stop fitting if the name were swapped? | more of this owner: their words, prices, street, way of working |
| Anything here they never said? | out, or into `ask` |
| Anything they said to Sean and not to customers? ("people never know that", "I'm sick of…") | out |

Fix the worst things, yours and the helper's, run the check once more, and stop.

## 5. Save and show
1. `node engine/build.mjs --done` writes the end time.
2. **Save it.** Pretend owners (the answers say so) stay on this computer, with `"sample": 1` in `site.json`. A real customer gets a private repo of their own: [save.md](save.md).
3. **Show Sean**, in the fewest words possible:
   - send `shots/check.jpg`, and the practice address if there is one (the skill `site-live` puts it there),
   - how long it took,
   - the look you picked and why, in one line,
   - what's in `ASK.md`, ready to text to the owner: at most 6, the ones that hold up the site first, then the guesses they have to OK. Does an old web person hold their address, or does their email run on it? Then that's on top: “Don't cancel anything and don't touch the email settings yet.”
   - anything you left out, and why.
