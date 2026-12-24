# Going live, tap by tap
You do the parts with a login. Claude does the rest. Say it like this: "put Tony's on a practice link", "Tony said good to go", "take Tony's offline", "they paid, put it back", "paid in full, hand it over".

**Nothing here has touched a real Cloudflare or GoDaddy account yet.** What's been practiced is at the bottom. The buttons are from their own help pages, read December 24, 2026. If a screen looks different, send Claude a picture.

## Once, a few days before the first yes (15 minutes)
A brand new account can only make a few websites in its first two days, so don't wait for the first customer.
1. Go to [dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up).
2. Your work email and a new password. Tap **Create Account**.
3. Open the email they send and tap the link.
4. Turn on two-step login: **My Profile**, **Authentication**, **Add** next to the phone app one. Save the backup codes somewhere safe.

Don't add a card. Don't add a web address when it asks. You don't need either.

## The first website, by hand (10 minutes, on a computer)
Do this once with a pretend one. Tell Claude "put the pretend garage on a practice link". You get two zip files and a name like `saugus-garage-4821`.
1. Open [Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages).
2. **Create application**, **Get started**, **Drag and drop your files**.
3. Type the name Claude gave you.
4. Drop in the zip that ends in **break**. Tap **Deploy site**. That's the "taking a break" page. It goes in first so it's there if you ever need it.
5. Open the project. **Create a new deployment**, **Production**.
6. Drop in the zip that ends in **website**. Tap **Save and Deploy**.
7. Open the .pages.dev address on your phone. Tell Claude "done".

A change later is steps 5 to 7 again.

## The key: do it after that first one (5 minutes, once)
With a key, Claude uploads by itself. No computer, no zips, and "take Tony's offline" works from your phone at work. Without it, every change is you at a computer. It's worth it.
1. In Cloudflare, tap your picture at the top right, **Settings**, then **Access management**, **Account API tokens**. Or [open it here](https://dash.cloudflare.com/?to=/:account/settings/api-tokens).
2. **Create token**. Name it "Claude websites".
3. **Start from scratch**, **Entire Account**.
4. Find **Cloudflare Pages** and pick **Edit**. Nothing else.
5. Expiration: **1 year**. Then **Review token**, **Create token**.
6. It shows the key one time. **Never paste it in a chat.** Tell Claude "I have the Cloudflare key" and a box opens for it.
7. Claude also needs your account number. It's on the Workers & Pages page under **Account Details**. That one isn't secret.

What the key can do: upload, change and delete the websites in your account. It can't touch anybody's web address or email. Lost it or worried? Delete it on that same page and make a new one.

*Not sure yet: the box may not work for uploading. We'll find out with the pretend site. If it doesn't, Claude tells you and it's by hand until we fix it.*

## Going live with the owner (30 minutes, sitting with them)
**Before you go:** they texted "good to go". Forward it to Claude. Claude looks up where their address's settings are and sends you the steps for that company. **If Claude says STOP, don't change anything that day.**

**In your Cloudflare:** *(Claude does this part if there's a key)*
1. Open the project, **Custom domains**, **Set up a custom domain**.
2. Type `www.theirname.com`, then **Continue**.
3. If it offers to move the whole address to Cloudflare, say no. Their email could stop. The next screen isn't in Cloudflare's guide, so send Claude a picture the first time.

**At GoDaddy, the owner logs in:**
1. **Domain Portfolio**, tap the address, then **DNS**.
2. **Take a picture of the whole page.**
3. Find the row that says CNAME and www. Tap **Edit**.
4. Change **Value** to the .pages.dev address. Set TTL to the shortest one. **Save**.
5. Still on DNS: **Forwarding**, **Add Forwarding**, the one for the domain.
6. Pick **https://**, type `www.theirname.com`, pick **Permanent (301)**. No masking. **Save**.
7. Go back out to the address and turn on **Auto-renew**.

It may ask for a code. That goes to the owner. **Don't touch anything marked MX or TXT.** That's their email.

Tell Claude "done". Claude checks the page, the forward and that their email settings didn't move. It usually works within an hour, but can take two days.

Porkbun, Namecheap or Squarespace: same two changes, and Claude sends you their buttons.

## Take it offline
Only when it's 30 days late and there's no new day. Take a picture of the website and the date first.

**With the key:** tell Claude "take Tony's offline". Done in a minute.

**By hand:**
1. Open the project, **Deployments**.
2. Go to the one at the very bottom. That's the break page.
3. The three dots, **Rollback to this deployment**, confirm.

People see the business name, "This website is taking a break." and the phone number. Nothing's deleted. Their address, email and old website aren't touched.

**Why a page, and not taking their address off?** Their customers get a phone number instead of an error, and it goes back in one tap. Taking the address off is only three taps too, but then people see a Cloudflare error, the website still opens on the practice link, and it can take a while to come back. If you ever want that one: "take their address off instead".

## Put it back
When what they owe plus the $25 is in. Tell Claude "they paid, put it back".

By hand: **Deployments**, the newest upload near the top, the three dots, **Rollback to this deployment**.

## Hand it over (20 minutes together)
Only when it's **paid in full** and they have the receipt. Tell Claude "paid in full, hand it over". You get a zip for the owner with everything in it and one page that explains it.
1. **The day before:** at GoDaddy, make sure the TTL of www is the shortest one. Then it's down for minutes and not an hour.
2. **They** open [dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up), type their own email and password, and tap the buttons. Cloudflare doesn't let you sign up for somebody else.
3. In **their** account: **Create application**, **Get started**, **Drag and drop your files**. A new name, then the zip that ends in **website**.
4. Open the new .pages.dev address. Look at every page.
5. In **your** account: the project, **Custom domains**, the three dots, **Remove domain**. Now it's down.
6. In **their** account: **Custom domains**, **Set up a custom domain**, `www.theirname.com`.
7. At GoDaddy: change www to the **new** .pages.dev address.
8. Open it together. Tell Claude the new address.

Keep your copy for a month at least. Never delete it while their www still points at it.

## Two things to know
- **The practice link doesn't have their name in it.** Cloudflare's rules don't allow another business's name in front of .pages.dev, and they can close your account for it. That would take every customer down. So it's town, kind and a number. Their customers never see it.
- **Never charge for "hosting."** You sell the website and looking after it. Cloudflare doesn't allow selling their service, and it's free anyway. Business websites aren't forbidden on the free plan.

## What's been practiced
**For real, on this computer:** a website and the break page served by Cloudflare's own program: every page, link, the wrong-address page, hiding the practice link from Google. The zips. The owner's page. Looking up a real web address.

**With a pretend Cloudflare we made from their guides:** the whole road, by hand and with a key. Practice link, live, a change, offline, back, handed over. Also: a wrong key, a missing upload, no "good to go", not paid in full, a check that isn't at 0. It stopped every time it should.

**Never done:** a real Cloudflare account, dragging in a zip, the real key and the box for it, a real address at GoDaddy or anywhere, how long it's down when you hand it over. Do the pretend garage from start to finish before a real owner is waiting.
