---
name: site-live
description: Use when Sean wants a customer's website online, offline, back online or handed over, or anything about a customer's web address. Such as "start the practice run", "go on with the practice run: saugus-garage-4821.pages.dev, step 4", "put Tony's on a practice link", "Tony said good to go", "put it live", "is Tony's up?", "they don't have a web address", "they lost the login", "who has tonys.com?", "their email stopped", "they paid in full", "take Tony's offline, they never paid", "they paid, turn it back on", "hand it over", "clean up", or GoDaddy, Namecheap, Squarespace, Porkbun, Wix, Network Solutions or Cloudflare.
---

# Put a website online, take it offline, put it back, hand it over

One program does all of it: `node engine/live.mjs`, from the customer's folder. It hands out **one step at a time**, looks for itself if the step worked, and writes it down in `live.json`. Don't go around it with your own wrangler, API or DNS advice.

Sean has never done this and it's Sean's biggest worry. So:
- **Send one step, never the list.** Word for word what `next` prints, with the "You'll see", "Careful", "Say to the owner" and "Lost this chat?" lines. Leave out the lines meant for you: the commands in brackets and `(Claude: …)`. Send that file, under the name it has. Every new version has the next number, so Sean never uploads an old one.
- **Sean says "done": run `next`.** It checks, then prints the next step. "Not yet" means tell Sean what's wrong and that one step again.
- **"Not there yet" is normal.** Tell Sean there's nothing to do, and look again yourself in 20 minutes (`send_later`). www is up and only the plain address is missing? Then it's live. The closing lines go out, and the program keeps an eye on the other one for two days.
- **"I couldn't look" is not a yes.** Never turn it into "it's fine" or "it's gone". Try again in a few minutes, or ask Sean to open it on the phone.
- **"This chat can't open websites":** the internet is closed in this environment. Pass on what the program prints. Sean looks on the phone, and only Sean's own "I see it" goes back: `next "I see it"`. It gets written down as seen by Sean. Is it about their email? Then nothing goes on here. Push their folder, and Sean starts a new chat with the environment Museum. Don't look for a way around.
- **A picture of the new row comes before you go on.** The public lists show the old answer for an hour, so a typo comes out when Sean is gone. Type what the picture says, letter by letter, not what it should say: `next "www saugus-garage-4821.pages.dev"`. Hold it against the row you gave. Can't read a letter? Ask for a closer picture. Never copy the row out of the step.
- **After it's live, look twice more:** an hour later and the next day (`send_later`, then `next`). The internet can remember an email row that's already gone, so right away proves little. From here Claude can't ask the company itself: only public lists answer. The program says which of the two it was.
- **A picture from Sean:** find the button on it and say where it is. If the screen really is different, fix the words in `engine/live-where.mjs` too.

## Never
- **Live before the owner wrote "good to go"**, and the check says 0 bad. "Sean says it's fine" isn't the owner writing it. Send Sean the message to forward and stop there.
- **Somebody's words made shorter or nicer.** `--ok`, `paid`, `handover --paid`, `on --paid` and `off --asked` get their real words, all of them. The program reads them back when it isn't a plain yes ("not yet", "half", "but", "will be"). Then the owner or Sean has to clear it up, not you. Happy extras ("can't wait", "no changes") are fine for `--ok`. It refuses something that is a plain yes? Ask for one more text with only "good to go", never cut it yourself.
- **Down before day 30**, for any reason besides the owner asking for it. 10 days late isn't one. The program prints the reminder text: give Sean that.
- **Files handed over before "paid in full".** Not the zip, not one page.
- **Touch the owner's web address, email or old website.** They change their own address, with Sean next to them. Only www and the plain address, nothing marked MX or TXT.
- **Go on after CAREFUL or STOP**, or when the check says something has to be on the page before it goes live, like a license number. Email comes first. `--meant "…"` only with the words of who changed it.
- **The line in Cloudflare's list filled in by you.** Without a key only what Sean typed or what's on Sean's picture counts. Just "done"? Ask for the line. Until it's right, nobody changes a row at the owner's company.
- **`--seen "…"` as a way around.** Only when Sean or the owner looked and says so, in their words.
- **A key or password in the chat, in a file or in live.json.** A business name in a practice link. A second Cloudflare account for Sean. Anything with a bill in Sean's name.
- **Customer details in WAKEMONEY.** It's public. Everything stays in their private repo.

## 1. Get their folder
Each customer has a private repo called `site-<slug>`. Find it with `list_repos`, attach it with `add_repo` (access: push), clone it to `~/sites/<slug>`. Already here? `git pull`. Two that could be meant: ask Sean which one.

```
cd ~/sites/<slug> && bash engine/ready.sh && node engine/live.mjs status
```
An older folder: copy `live.mjs`, `live-where.mjs` and `color.mjs` from `tools/maker/engine/`.

No folder yet, only a web address? From WAKEMONEY: `node tools/maker/engine/live.mjs who theirname.com`. It only looks.

## 2. Do what Sean said

| Sean says | First make sure | Run |
|---|---|---|
| "start the practice run" | nothing | `bash .claude/skills/site-live/practice.sh` from WAKEMONEY. Sean's account is open and locked already? Then `next` two times |
| "go on with the practice run: saugus-garage-4821.pages.dev, step 4" | nothing | `bash .claude/skills/site-live/practice.sh saugus-garage-4821.pages.dev 4`. No step? Leave it out, it looks at the link |
| "done" | | `next`, or `next "<their words>"` when it asks for a name, a link or a line on the screen |
| "who has tonys.com?" | | `who tonys.com` |
| "they don't have an address" | | `buy`. Bought? Put it in site.json, build, check, and `up` first. Then `up live` |
| "they lost the login" | | `lost` |
| "where are we with Tony's?" | | `status`, then `next --again` |
| "can this chat open websites?" | | `status`. It says so if it can't |
| "put it on a practice link" | it's built and checked | `up` |
| "they said good to go" | you have the owner's words and the day | `up live --ok "<their words>, by text, Dec 24"`. They have email on that address? Add `--opens "<what they type or tap to open it>"`, in their words. Nothing starts without it |
| "somebody else does it" | who | the same, plus `--by "their old web person"` |
| "is it up?" | | `next`, or `status` when nothing's waiting |
| "their email stopped" | | `status` first, it names what changed. Email rows missing: `undo` gives only those, and the website stays up. None missing, or "still no email": `undo` gives the rest, and the old website comes back |
| "Friday closes at 5 now" and it's live | that's the skill `change-site`, then | `up` |
| "they paid in full" | the money is in | `paid "paid in full, check, Dec 24"`, and `--plan "$10 a month"` if they have one |
| "they'll pay on the 10th" | the owner agreed | `later 2027-02-10` |
| "take it offline" | | `off`. It refuses before day 30 or after paid in full |
| "the owner wants it down" | the owner wrote that | `off --asked "<their words>, by text, Dec 24"` |
| "they paid, put it back" | all of it plus the $25 is in | `on --paid "paid in full plus $25, check, Jan 30"`. They agreed on a new day instead? `later`, then `on` |
| "hand it over" | paid in full, and **no plan** | `handover` |
| "move their address" | it's live, at Wix or Network Solutions | `move` |
| "clean up", "they said no" | | `clean`, with `--why "said no, by text, Dec 24"` |

**With a key** (`CLOUDFLARE_API_TOKEN` is set): run it once as it is. It prints what it will do and stops. If that matches what Sean asked for, run it again with `--yes`. If it would do more, ask first. **Without a key** it makes the zips and says what to tap.

After every step that changed `live.json`: `git add -A && git commit -m "live: <what>" && git push`, so the next chat knows where things are. The practice garage has no repo and doesn't need one.

## 3. Who pays, where it lives
- The website sits in Sean's free Cloudflare account. The web address is always the owner's: their name, their email, their card.
- **On a plan:** it stays there. **No plan:** once it's paid in full, it goes to the owner's own free Cloudflare account (`handover`).
- **Second half not paid 30 days after going live, and no new day:** `off`. Paid: `on`. Sean takes a picture of the site with the date first. The message to the owner is in `private/docs/instructions/2-after-yes.md`, part 6. Write it out with the name filled in. Sean sends it, not you.
- `off` shows a page with their name, "This website is taking a break." and their phone number. `off address` takes the web address off instead, and people get an error. Only when Sean asks for that.
- The owner opens their own Cloudflare account and types their own password. Cloudflare doesn't allow signing up for somebody else.

## 4. 100 websites and no more
That's what one account holds, and Cloudflare doesn't usually raise it. With a key every command says how many are left. **At 80 tell Sean, and clean up:** practice ones, people who said no, handed over a month ago. `clean` refuses anything that's live, and anything an owner's address still points at. What to do past 100: "When it fills up" in `work/1-going-live.md`.

## The key
No key? Everything still works by hand. The steps for Sean are in `work/1-going-live.md`. Never ask for it in the chat. Use the tool `request_credential` with host `api.cloudflare.com`, then run with `CLOUDFLARE_API_TOKEN=saved-in-the-box`, which gets swapped for the real one on the way, and `CLOUDFLARE_ACCOUNT_ID` set to the account's number (not a secret).

**Nobody has tried that yet.** Uploading uses a second short-lived key on the same host, and the box may write over it. Try it on the practice garage first. If the upload is refused, do it by hand (`--by-hand`) and say so.

## Tell Sean
What people see at the address right now, the one next step, and the words for the owner. Say "it's live" only after `next` or `status` saw it. Nothing here has touched a real account yet, so the first time, say that too.

Something odd at a company, or a page that won't open: `addresses.md`. Changed `live.mjs`? `node tools/maker/tests/live.test.mjs` tries it against a pretend Cloudflare, under a minute, no internet.
