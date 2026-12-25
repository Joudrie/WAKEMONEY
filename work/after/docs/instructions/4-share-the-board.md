# Share the board
You do this once, on a laptop. About 5 minutes, free, no card. Until then the board works fine, but only on the phone you're holding.

It makes a free place at Google where everybody's phone keeps the same board. **Only the business name, what kind of place it is, the stage, the day, who marked it, and who has which town go there.** Notes, meeting times, phone numbers and money stay on each person's own phone.

We read Google's own directions on December 24, but we couldn't open the screens without your login. The steps that say **should look like this** might be worded a little different.

## Do this once
1. On a laptop, go to [console.firebase.google.com](https://console.firebase.google.com). Sign in with your work Gmail. **Check the picture in the top corner,** so it isn't your own email.
2. Make a new project. **Should look like this:** a button that says "Create a project" or "Get started".
3. Name it something plain, like **sites-board**. The name shows in the address. Say yes to the terms.
4. If it asks about Gemini or Google Analytics, turn both off. You don't need them.
5. On the left, open **Databases & Storage,** then **Realtime Database.** Not Firestore, that's a different one.
6. Click **Create database.** Pick **us-central1** for the place, because you can't change it after. Pick **Locked mode.**
7. Click the **Rules** tab. **Should look like this:** a box with a few lines that say "false". Delete everything in it.
8. Copy the block at the bottom of this page, paste it in, and click **Publish.**
9. Click the **Data** tab. **Should look like this:** a web address on top that starts with https:// and ends in **firebaseio.com.** Copy it.

Open this page on the laptop too, so you can copy and paste.

**Then paste this in a Claude chat, with the web address from step 9 on the end:**
> switch on the board:

## Try it with somebody
Do this the minute Claude says it's on. Cam, or anybody who calls for you.
1. Open the board on both phones. If it asks for a name, each of you types your own.
2. Add a made-up place, like "Test Shop", on one phone.
3. It should show up on the other one in a couple of seconds.
4. Tap it, then **Take it off the board.**

Everything you marked before goes up by itself. You don't type anything twice.

## What it costs
Nothing. It never asks for a card. **If Google ever wants you to upgrade or add billing, say no.** Without a card it can't charge you. The worst it can do is stop until next month, and your phones keep their own copy.

## If somebody messes with it
Anybody who finds the address can read it and add to it, the same as our site. They can't change or delete anything, and it takes 300 marks a day at the most.
- **Something fake on it?** Tap it, then **Take it off the board.** That fixes it on every phone.
- **It keeps happening?** Tell Claude "somebody's messing with the board."

Hit **Copy the list** on the board once a week and text it to yourself. That's your backup.

## The block to paste
Hit Copy, then paste it in step 8. All of it, with nothing before or after.
> {
>   "rules": {
>     "log": {
>       ".read": true,
>       "$id": {
>         ".write": "!data.exists() && newData.exists()",
>         ".validate": "$id.matches(/^[0-9]{5}-[0-2][0-9]{2}$/) && $id.beginsWith('' + ((now - now % 86400000) / 86400000) + '-') && newData.hasChildren(['g', 't', 'w']) && (newData.hasChild('u') || newData.hasChild('z') ? !(newData.hasChild('u') && newData.hasChild('z')) && !newData.hasChild('b') && !newData.hasChild('n') && !newData.hasChild('k') && !newData.hasChild('s') && !newData.hasChild('d') : newData.hasChildren(['b', 'n', 'k', 's', 'd']))",
>         "g": { ".validate": "newData.isString() && newData.val().matches(/^[-0-9A-Za-z_]{20}$/)" },
>         "u": { ".validate": "newData.isString() && newData.val().matches(/^[-0-9A-Za-z_]{20}$/)" },
>         "z": { ".validate": "newData.isNumber() && newData.val() >= -1 && newData.val() <= 30 && newData.val() % 1 === 0" },
>         "b": { ".validate": "newData.isString() && newData.val().matches(/^[a-z0-9][-a-z0-9]{0,59}$/)" },
>         "n": { ".validate": "newData.isString() && newData.val().matches(/^[^<>@]{1,60}$/) && newData.val().matches(/[A-Za-z0-9]/) && !newData.val().contains('\\n') && !newData.val().matches(/[0-9][-0-9 ().]{5,}[0-9]/) && !newData.val().matches(/(https?:|www[.])/i)" },
>         "k": { ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 12 && newData.val() % 1 === 0" },
>         "s": { ".validate": "newData.isString() && newData.val().matches(/^(na|vm|dm|back|ring|yes|meet|met|deal|half|build|live|paid|due|no|bad)$/)" },
>         "d": { ".validate": "newData.isString() && newData.val().matches(/^20[2-9][0-9]-[01][0-9]-[0-3][0-9]$/)" },
>         "w": { ".validate": "newData.isString() && newData.val().matches(/^[A-Za-z]{1,12}( [A-Z])?$/)" },
>         "t": { ".validate": "newData.val() === now" },
>         "$other": { ".validate": false }
>       }
>     }
>   }
> }
