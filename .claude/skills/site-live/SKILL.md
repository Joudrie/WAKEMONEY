---
name: site-live
description: Use when Sean wants a customer's website online, offline, back online or handed over, or anything about a customer's web address. Such as "start the practice run", "put Tony's on a practice link", "Tony said good to go", "put it live", "is Tony's up?", "they don't have a web address", "they lost the login", "who has tonys.com?", "their email stopped", "they paid in full", "take Tony's offline, they never paid", "they paid, turn it back on", "hand it over", "clean up", or GoDaddy, Namecheap, Squarespace, Porkbun, Wix, Network Solutions or Cloudflare.
---

# Put a website online, take it offline, put it back, hand it over

One program does all of it: `node engine/live.mjs`, from the customer's folder. It hands out **one step at a time**, looks for itself if the step worked, and writes it down in `live.json`. Don't go around it with your own wrangler, API or DNS advice.

Sean has never done this and it's Sean's biggest worry. So:
- **Send one step, never the list.** Word for word what `next` prints, with the "You'll see", "Careful" and "Say to the owner" lines. Leave out the lines meant for you: the commands in brackets and `(Claude: send Sean …)`. Send that file.
- **Sean says "done": run `next`.** It checks, then prints the next step. "Not yet" means tell Sean what's wrong and that one step again.
- **"Not there yet" is normal.** Tell Sean there's nothing to do, and look again yourself in 20 minutes (`send_later`).
- **A picture from Sean:** find the button on it and say where it is. If the screen really is different, fix the words in `engine/live-where.mjs` too.

## Never
- **Live before the owner wrote "good to go"**, and the check says 0 bad. "Sean says it's fine" isn't the owner writing it. Send Sean the message to forward and stop there.
- **Files handed over before "paid in full".** Not the zip, not one page.
- **Touch the owner's web address, email or old website.** They change their own address, with Sean next to them. Only www and the plain address, nothing marked MX or TXT.
- **Go on after CAREFUL or STOP.** Email comes first. `--meant "…"` only with the words of who changed it.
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
| "start the practice run" | nothing | `bash .claude/skills/site-live/practice.sh` from WAKEMONEY. Sean has the account already? Then `next` right away |
| "done" | | `next`, or `next <word>` when it asks for a name or a link |
| "who has tonys.com?" | | `who tonys.com` |
| "they don't have an address" | | `buy` |
| "they lost the login" | | `lost` |
| "put it on a practice link" | it's built and checked | `up` |
| "they said good to go" | you have the owner's words and the day | `up live --ok "good to go, by text, Dec 24"` |
| "somebody else does it" | who | the same, plus `--by "their old web person"` |
| "is it up?" | | `next`, or `status` when nothing's waiting |
| "their email stopped" | | `status`. It names the rows to put back. All of it: `undo` |
| "Friday closes at 5 now" and it's live | that's the skill `change-site`, then | `up` |
| "they paid in full" | the money is in | `paid "paid in full, check, Dec 24"`, and `--plan "$10 a month"` if they have one |
| "they'll pay on the 10th" | the owner agreed | `later 2027-02-10` |
| "take it offline" | | `off`. It refuses before day 30 or after paid in full |
| "they paid, put it back" | what they owed plus the $25 is in | `on --paid "…"` |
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
That's what one account holds, and Cloudflare doesn't usually raise it. With a key every command says how many are left. **At 80 tell Sean, and clean up:** practice ones, people who said no, handed over a month ago. `clean` refuses anything that's live. What to do past 100: "When it fills up" in `work/1-going-live.md`.

## The key
No key? Everything still works by hand. The steps for Sean are in `work/1-going-live.md`. Never ask for it in the chat. Use the tool `request_credential` with host `api.cloudflare.com`, then run with `CLOUDFLARE_API_TOKEN=saved-in-the-box`, which gets swapped for the real one on the way, and `CLOUDFLARE_ACCOUNT_ID` set to the account's number (not a secret).

**Nobody has tried that yet.** Uploading uses a second short-lived key on the same host, and the box may write over it. Try it on the practice garage first. If the upload is refused, do it by hand (`--by-hand`) and say so.

## Tell Sean
What people see at the address right now, the one next step, and the words for the owner. Say "it's live" only after `next` or `status` saw it. Nothing here has touched a real account yet, so the first time, say that too.

Something odd at a company, or a page that won't open: `addresses.md`.
