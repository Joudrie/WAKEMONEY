# Read this first (every agent working on chat 1)
Sean Joudrie sells websites to local owners in Massachusetts, one person, about $700 each. We're building the machine that turns an owner's messy answers into a real, finished, one-of-a-kind website in under an hour. **Practical and premium first:** a customer finds the hours, the prices and the phone number in five seconds, on a phone, and the owner thinks it looks expensive. Something that moves (3D, `tools/shop/kit/bar.jpg`) is one strong accent the owner can say yes or no to, never the base of the page. A plain, formal site has to be just as good. Sites may look related; different styles to pick from are made by another chat and dropped in, so facts, working parts and look are kept apart. The plan is `chats/1-website-maker.md`. How every site is laid out, and the contract all parts are built to, is `tools/maker/SITE.md`. Read it before you write code. If the contract needs a change, make the smallest one, write it in SITE.md, and say so in your final message.

## Rules
- Work in `/home/user/WAKEMONEY` directly. Change ONLY the files your job names. Others are working next to you in the same folder. Never run `git commit`, `git add`, `git checkout`, `git stash` or `git push`: the main chat does that.
- Never touch `docs/`, `private/` (read is fine), `tools/fronts/`, `tools/shop/` or the other chats' folders.
- This repo is public. No customer details, home addresses, personal emails, logins. Pretend owners get clearly fake names and (781) 555-01xx numbers.
- Never contact anybody, open an account, spend money or publish anything. Don't use Higgsfield. No Google or Google Maps through a script.
- Never make up a fact, price or number. "Don't know" is fine.
- Browser: at most 3 at once on this computer, so start every browser command through `bash /home/user/WAKEMONEY/tools/maker/slot.sh <command>`. It waits for a free place. Keep a browser open only while you use it. Playwright and Chromium are there already: `require('playwright')`, `chromium.launch()`. Never install Playwright. 3D is slow here (no graphics card), so pictures are 402x744 (phone) and 1280x720 (computer) at scale 1.
- Keep any one command under a minute. Split longer ones, or run them in the background.
- Node 22, Python 3 with Pillow. `esbuild`, `three` and `lucide-static` are in `/root/shop/node_modules`. Scratch work goes in `/root/shop/tmp/<your job>/`.
- Look at your own pictures with the Read tool before you call anything done. Put several shots in one picture to save looks. Say it works only after you saw it work.
- Words on websites are plain and short, like a person talking. No "elevate", "seamless", "crafted", "passion", "experience", "trusted". No exclamation marks. Use ’ for apostrophes. No long dashes. Never a claim the owner didn't make.
- Looks we don't want: little uppercase labels over headings, centered hero with two buttons, three equal cards with shadows, beige paper with a thin serif, purple gradients, frosted glass, emoji, numbered "how it works".
- Code style: compact modern JS without a framework, few comments, a one-line comment at the top of each file that says what it is. No new npm packages without saying why.
- Final message: short. What exists, how you tested it, what isn't right yet, anything the main chat must know. No long reports.
