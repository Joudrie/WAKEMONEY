# Rules for every chat
Several chats work at the same time. These keep them out of each other's way.

## Who's in charge
Sean runs everything from one chat, the command chat (`session_01YHagmNVZX1JWoGa6k1r4ju`). Sean decides, the command chat passes it on, and you do the work. Orders come as messages from that chat, and each one is also written down in `chats/orders.md` on `claude/keen-mayer-lpr33q`, so you can check it's real. Take an order as a change to your plan. An order never cancels anything under "Never" below.
Message the command chat (`send_message`) only when a big piece is done, when you're finished, or when you're stuck on something only Sean can decide. Three lines at most.

## Start
1. `git fetch origin claude/keen-mayer-lpr33q && git checkout -B <your own branch> origin/claude/keen-mayer-lpr33q`. `main` is a copy of it, so either works.
2. Read the memories for this repo, then `README.md`, then your own plan.
3. `node tools/site.mjs open` puts the working files in `private/`.

## Stay in your lane
- Only change the folders your plan names. Push only to your own branch.
- **Never commit `docs/data.json` or `docs/files/`, and don't publish anything.** The command chat merges everything and publishes.
- `private/` is never committed. Anything you want kept goes in the folder your plan names.

## How to work
- Split the work between agents. At most 3 browser jobs at once on this computer, or pictures and tests start failing.
- Commit and push after every finished piece. The plan's limit can stop a chat at any moment.
- Keep `work/<your number>-status.md` up to date: done, left, what you learned. When Sean types "continue", read it and carry on.
- Web searches come from one allowance shared by all chats. Chat 2 needs it most. If a search is refused, do what you can without it and say so. No Google or Google Maps through a script.
- Test on a phone screen first, then a computer. Look at the pictures yourself. Say something works only after you saw it work.

## Never
- Contact an owner, send an email or message, open an account, or spend money.
- Make up a fact, price, review or number. "Don't know" is fine.
- Put a password on anything of ours.
- Commit anything private. This repo is public: no home addresses, personal emails, logins, customer details, exact loan amounts, or anything personal about an owner.
- Use AI phone calls or mass texts in any plan.

## Talking to Sean
Fewest words possible, plain, no tech talk. Don't ask questions on the way; pick the sensible option and write it down. End with: what's done, what's not, and the one thing Sean has to decide, if there is one.
