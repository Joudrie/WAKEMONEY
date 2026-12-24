---
name: site-live
description: Use when Sean wants a customer's website online, offline, back online or handed over, such as "put Tony's on a practice link", "Tony said good to go", "put it live", "take Tony's offline, they never paid", "they paid, turn it back on", "Tony's paid in full, hand it over", "is Tony's up?", or anything about a customer's web address, GoDaddy or Cloudflare.
---

# Put a website online, take it offline, put it back, hand it over

One program does all of it: `node engine/live.mjs`, from the customer's folder. It checks first, says what it's about to do, and writes down what happened in `live.json`. Don't go around it with your own wrangler or API commands.

The site sits in Sean's Cloudflare account until it's paid. The web address stays in the owner's name, always.

## Never
- **Live before the owner wrote "good to go"**, and the check says 0 bad. "Sean says it's fine" isn't the owner writing it. Send Sean the message to forward and stop there.
- **Files handed over before "paid in full".** Not the zip, not one page, not "just so they can see".
- **Delete anything**, or touch the owner's web address, email or old website. They change their own address, with Sean next to them.
- **A key or password in the chat, in a file or in live.json.**
- **Customer details in WAKEMONEY.** It's public. Everything stays in their private repo.

## 1. Get their folder
Each customer has a private repo called `site-<slug>`. Find it with `list_repos`, attach it with `add_repo` (access: push), clone it to `~/sites/<slug>`. Already here? `git pull`. Two that could be meant: ask Sean which one.

```
cd ~/sites/<slug> && bash engine/ready.sh && node engine/live.mjs status
```
An older folder without `engine/live.mjs`: copy `live.mjs` and `color.mjs` from `tools/maker/engine/`.

## 2. Do what Sean said

| Sean says | First make sure | Run |
|---|---|---|
| "put it on a practice link" | it's built and checked | `up` |
| "they said good to go" | you have the owner's words and the day | `up live --ok "good to go, by text, Dec 24"` |
| "Friday closes at 5 now" and it's live | that's the skill `change-site`, then | `up` |
| "take it offline" | 30 days since it was due, and no new day agreed. If Sean didn't say so, ask that one question | `off` |
| "they paid, put it back" | what they owed plus $25 is in | `on` |
| "paid in full, hand it over" | the money is in and they have the receipt | `handover --paid "paid in full, check, Dec 24"` |
| "is it up?" | | `status` |

**With a key** (`CLOUDFLARE_API_TOKEN` is set): run it once as it is. It prints what it will do and stops. If that matches what Sean asked for, run it again with `--yes`. If it would do more, ask first.

**Without a key:** it makes the zip and prints the steps. Send Sean the zip file and the steps, word for word, with the names filled in. When Sean says it's done, run `done`. It looks at the real page and only writes it down when it's right.

After every step: `git add -A && git commit -m "live: <what>" && git push`, so the next chat knows where things are.

## 3. Going live, the day itself
Read what `up live` printed before Sean leaves to meet the owner. It looked up where the address's settings are kept.
- It names a company: send Sean those steps. The first one is always a picture of the settings.
- It says **STOP**: nobody changes anything. Find out who runs the settings (`addresses.md` next to this file).
- Afterwards run `done`. It checks the page, the forward, and that their email settings are still the same. Not there yet is normal for an hour. Try again later, and tell Sean you will.

## 4. Offline
`off` swaps the website for a page with their name, "This website is taking a break." and their phone number. That's the normal way: their customers see a page and a number instead of an error, and it goes back with one tap. `off address` takes their web address off the project instead. Use it only when Sean asks for it: people get an error page, and the site still opens on the practice link.

Sean takes a picture of the site with the date first. The message to the owner is in `private/docs/instructions/2-after-yes.md`, part 6. Write it out with the name filled in. Sean sends it, not you.

## 5. Handing over
`handover` makes one zip with the files and a page in plain words for the owner, and prints the steps. The owner opens their own Cloudflare account and types their own password. Cloudflare doesn't allow signing up for somebody else. Then `done theirnew.pages.dev`. Keep Sean's copy.

After that it's theirs: `off` refuses, and `up` makes a zip to put in the owner's account.

## The key
No key? Everything still works by hand. Sean wants one: the steps are in `work/1-going-live.md`. Never ask for it in the chat. Use the tool `request_credential` with host `api.cloudflare.com`, then run with `CLOUDFLARE_API_TOKEN=saved-in-the-box`, which gets swapped for the real one on the way, and `CLOUDFLARE_ACCOUNT_ID` set to the account's number (not a secret).

**Nobody has tried that yet.** Uploading uses a second short-lived key on the same host, and the box may write over it. Try it on a pretend site first. If the upload is refused, do it by hand (`--by-hand`) and say so.

## Tell Sean
Two or three lines: what people see at the address right now, what Sean has to do next, and the message to send the owner. Say "it's live" only after `done` or `status` saw it.

Something odd at GoDaddy, Porkbun, Namecheap or Squarespace, or a page that won't open: `addresses.md`.
