# Going live
Ask the owner: “Do you have a web address, like theirname.com, and can you sign in to it right now?”
- **They don’t have one:** do [the practice link](#first-for-every-owner-the-practice-link), then [Path 1](#path-1-they-have-no-web-address)
- **They can sign in:** do [the practice link](#first-for-every-owner-the-practice-link), then [Path 2](#path-2-they-can-sign-in)
- **They lost the login:** start [Path 3](#path-3-they-lost-the-login) today. Do [the practice link](#first-for-every-owner-the-practice-link) while you wait
- **You’ve never done this:** do the [practice run](#practice-run) first

**You never have to know what’s next.** Claude gives you one step. You do it and write “done”. Claude looks if it worked, then gives you the next one. These pages are the same steps, to read ahead.
**Where you tell Claude:** open Claude Code, start a chat, pick **WAKEMONEY**, and as the cloud environment the one that can open every website (yours is called **Museum**). One chat for each owner. Lost it? Start a new one and ask “where are we with Tony’s?”
**Not sure about a button?** Send Claude a picture of the screen. A picture is always right, and guessing isn’t.

The buttons are from each company’s own help pages, read December 24, 2026. Nobody has tapped them for real yet.

## Practice run
A pretend garage. Do it by January 2: in its first 48 hours, a new account can only make a few websites. No owner, no money, no web address.
**Bring:** a computer, and your phone.
**It takes:** about 30 minutes, all in one chat.

**Lost the chat?** Every step ends with a line like “Go on with the practice run: saugus-garage-4821.pages.dev, step 4”. Paste that into a new chat, with WAKEMONEY picked.

### 1. Open your account
Cloudflare keeps our websites online, for free. It never needs a card.
1. Open [dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up) on the computer.
2. Type your work email and a new password.
3. Tap **Create Account**.
4. Open the email from Cloudflare and tap the link.

It asks for a card or a web address? Look for a way to skip it.

### 2. Lock it
This is two-step login. From now on nobody gets in with only your password.
1. On your phone, get the app **Google Authenticator**.
2. On the computer, in Cloudflare, tap the little person at the top.
3. Tap **My Profile**, then **Authentication**.
4. At **Two-Factor Authentication**, tap **Set up**.
5. Next to **Mobile App Authentication**, tap **Add**. It may ask for your password again. You’ll see: a square full of dots.
6. Open the app on your phone, add a new one, and point the camera at the square. You’ll see: 6 numbers in the app.
7. Type the 6 numbers into Cloudflare.
8. You’ll see: backup codes. Print them or write them down. They get you in if you lose your phone.
9. Tap **Next** till it’s done.

### 3. Put it online
1. Tell Claude “start the practice run, my account is open”. You’ll see: a name like saugus-garage-4821, and a file that ends in **break.zip**. Tap the file, and it lands in your Downloads. No .zip at the end, or a folder? Fine, drop that in.
2. Open [Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages).
3. Tap **Create application**.
4. Tap **Get started**.
5. Tap **Drag and drop your files**.
6. Type the name Claude gave you.
7. Drop in the file that ends in **break.zip**.
8. Tap **Deploy site**. You’ll see: a link that ends in .pages.dev.
9. Tell Claude “done”. Is the name in the link different from Claude’s? Then send Claude the link. You’ll see: a second file that ends in **website-1.zip**.
10. Open it in **Workers & Pages**, then tap **Create a new deployment**. A deployment is one upload.
11. Tap **Production**. That’s the one everybody sees.
12. Drop in the file that ends in **website-1.zip**.
13. Tap **Save and Deploy**.
14. Tell Claude “done”.
15. Open the link on your phone. You’ll see: Petkus Auto Body.

**The link ends in workers.dev?** That’s the wrong kind. Stop, and send Claude a picture.

Why two files? The first one is a page that says “This website is taking a break.” It goes in first, so it’s there if you ever need it.

### 4. Change it
1. Tell Claude “done”. You’ll see: a new file that ends in **website-2.zip**. Every new version gets the next number, and the highest one is the right one.
2. Open the garage in [Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages).
3. Tap **Create a new deployment**, then **Production**.
4. Drop in the file that ends in **website-2.zip**.
5. Tap **Save and Deploy**.
6. Open the link on your phone again. You’ll see: “You did it. This line is the change” at the top.
7. Tell Claude “done”.

### 5. Take it down
1. Open the garage in Workers & Pages.
2. Tap **Deployments**. You’ll see: everything you uploaded, newest first.
3. Go to the one at the very bottom. That’s the break page.
4. Tap the three dots next to it.
5. Tap **Rollback to this deployment**, and confirm. Rollback means going back to that one.
6. Open the link on your phone. You’ll see: “This website is taking a break.” and a phone number.
7. Tell Claude “done”.

### 6. Put it back
1. Tap **Deployments** again.
2. Go to the newest website, near the top. Not the break page.
3. Tap the three dots next to it.
4. Tap **Rollback to this deployment**, and confirm.
5. Open the link on your phone. You’ll see: the garage again, with your line at the top.
6. Tell Claude “done”.

### 7. Take it away
Your account holds 100 websites, so practice ones don’t stay.
1. Open the garage in Workers & Pages. Check the name.
2. Tap **Settings**, then **General**.
3. Tap **Delete project**, and confirm.
4. Tell Claude “done”.

**The best rehearsal:** buy the web address for your own website with Path 1 and Path 2. Nobody’s email is on it.

*From: [the first 48 hours](https://developers.cloudflare.com/pages/platform/limits/#projects), [two-step login](https://developers.cloudflare.com/fundamentals/user-profiles/2fa/), [where My Profile is](https://developers.cloudflare.com/fundamentals/user-profiles/), [uploading](https://developers.cloudflare.com/pages/get-started/direct-upload/), [going back](https://developers.cloudflare.com/pages/configuration/rollbacks/).*

## First, for every owner: the practice link
The finished website, on a link only you and the owner have. Their web address isn’t touched yet.
**Bring:** a computer. The owner doesn’t have to be there.
**It takes:** 10 minutes, then you wait for the owner.
1. Tell Claude “put Tony’s on a practice link”. You’ll see: a name, and a file that ends in **break.zip**.
2. Open [Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages).
3. Tap **Create application**, **Get started**, then **Drag and drop your files**.
4. Type the name Claude gave you. It never has the owner’s name in it.
5. Drop in the file that ends in **break.zip**, and tap **Deploy site**. You’ll see: a link that ends in .pages.dev. It ends in workers.dev? Stop, and send Claude a picture.
6. Tell Claude “done”. You’ll see: a file that ends in **website-1.zip**.
7. Open it in **Workers & Pages**, then tap **Create a new deployment**, then **Production**.
8. Drop in the file that ends in **website-1.zip**, and tap **Save and Deploy**.
9. Tell Claude “done”.
10. Open the link on your phone, and tap every button.
11. Tell Claude “done”, and text the owner: “Here’s your website: [link]. Take a good look at the prices, hours and phone number. If it’s all good, text me back “good to go” and I’ll put it live.”
12. Wait for “good to go”. “Good to go, but” or “almost” isn’t it yet.

**They want something changed?** Tell Claude what. You’ll see: a file with the next number. Upload it like steps 7 and 8, and send them the link again.

**Never send a zip file to the owner.** They get the link.

## Path 1: they have no web address
They buy it, not you. It’s about $12 a year for a .com at Porkbun, a company that sells web addresses.
**Bring:** your computer. The owner needs their phone, their email open on it, their card and their license.
**It takes:** about 15 minutes, sitting together. Path 2 comes right after.

### Pick the name
1. Say: “If somebody wanted to find you online, what would they type?”
2. Tell Claude “they don’t have a web address”, and two or three names. You’ll see: which ones are free.
3. Pick one together. Read it out loud, letter by letter. It can’t be changed after.

### They buy it
1. The owner opens [porkbun.com](https://porkbun.com) on their phone.
2. They tap **create account**, and type their own name, email and phone number. Say: “This one’s yours, so it goes in your name and on your card. I never see the password.”
3. It may ask for a picture of their license. That’s normal.
4. They type the name in the search box.
5. They tap the **magnifying glass**, and wait a few seconds.
6. They tap the **+** next to the name.
7. They tap **Checkout**. Hold the name against what you picked.
8. It offers web hosting and email hosting. Leave both out. Say: “You don’t need those. The website’s with me, and you can add email any time.”
9. They tap **Continue to Billing**, and pay with their own card.
10. They open their email, and tap the link in the one that asks to confirm. Nobody answers it for 15 days? Then the address gets switched off.
11. Tell Claude “they bought it”. You’ll see: that it’s in their name now.

### Put their address in the website
The website has to know its own address. So it goes up once more, before anything else.
1. Claude sends you a file with the next number.
2. Open the website in [Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages).
3. Tap **Create a new deployment**, then **Production**.
4. Drop in the new file, and tap **Save and Deploy**.
5. Tell Claude “done”. You’ll see: that it’s the newest one.
6. Go on with [Path 2](#path-2-they-can-sign-in). Their company is Porkbun.

*From: [how to buy](https://kb.porkbun.com/article/212-how-to-register-a-domain-at-porkbun), [the price](https://porkbun.com/tld/com), [the license](https://kb.porkbun.com/article/225-why-porkbun-id-verification), [the 15 days](https://www.icann.org/resources/pages/registration-data-accurate-2023-11-02-en), which is the rule for every company.*

## Path 2: they can sign in
Their web address is like a sign. Today you turn it to the new website. One or two small changes, and their email stays how it is.
**Bring:** your computer, signed in to Cloudflare and Claude. The owner needs their username and password, not only a phone that signs in by itself. Also their phone for a code, and their card.
**It takes:** about 30 minutes, sitting together.

### Before you go
1. You have the owner’s “good to go”. Send it to Claude, word for word, with their web address. Claude says it isn’t a plain yes, but it is? Ask for one more text with only “good to go”.
2. Claude looks the address up and copies its settings. You’ll see: which company to go to, and where their email is.
3. They have email on that address? Ask: “What do you type or tap to open it?” Tell Claude their words, before anybody changes a row. Their web address can be in there, like theirname.com/webmail, and that page can go away.
4. Claude says the page goes away? The owner asks the company that has their email: “What else can I type to get to my email?” They try it, and see their inbox. Tell Claude what they type now.
5. Claude says something’s missing on the website, like a license number? Get that from the owner first.
6. Claude says STOP? Then nobody changes anything that day.
7. **Go to the company Claude named, even if the owner says another one.** People often pay one company while another one keeps the settings.

### In your Cloudflare
1. Open the website in [Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages).
2. Tap **Custom domains**, then **Set up a custom domain**. A domain is a web address.
3. Type www. and their address, like www.theirname.com.
4. Tap **Continue**. It asks where the settings should be? Pick the one that keeps them at their company, never the one that moves them to Cloudflare. Not sure? Send a picture before you tap.
5. Open **Custom domains** again. You’ll see: www.theirname.com in the list. It isn’t there? Send Claude a picture, and change nothing at their company yet.
6. Tell Claude the line you see, letter by letter.

### At their company
On your computer, open a private window: the three dots at the top right, then **New Incognito window**. The owner signs in there. Say: “You type the password, I don’t need to see it. I’m only changing where your website goes. Your email stays how it is.”

**They only get in on their phone?** Use the phone’s browser, not the app. It wants a password they don’t know? First look for **Continue with Google**, and tap that if it’s how they get in. No? They tap “forgot password” and make a new one. They tap, you read. Text them the .pages.dev address.

You’ll see a list of rows. Each one has a type, a name and a value.
- **Take a picture of the whole list first.**
- **MX** and **TXT** are their email. Hands off.
- **CNAME** is the type you need. It means “this name points over there”.
- **www** is the row you change. **@** means their address without the www.
- **TTL** is how long phones remember the old one. Pick the shortest.

**Do only the steps Claude sends you.** Claude didn’t send the forwarding? Skip it. Their email hangs on that row.

[GoDaddy](#godaddy) · [Namecheap](#namecheap) · [Squarespace](#squarespace) · [Porkbun](#porkbun) · [Wix](#wix) · [Network Solutions](#network-solutions) · [Somebody else has the login](#somebody-else-has-the-login)

### GoDaddy
1. In the private window, they sign in at godaddy.com.
2. Tap **Domain Portfolio**, then their address.
3. Tap **DNS**. You’ll see: the list of rows. Take the picture.
4. **No rows, or it says something about nameservers?** Those say which company keeps the settings, and here it’s not GoDaddy. Stop, and don’t tap Forwarding. It would move all their settings, and their email could stop. Send Claude a picture.
5. Do the one Claude sends you:
   - **There’s a CNAME row named www:** tap **Edit** next to it.
   - **There’s an A row named www:** delete that one row. Then tap **Add New Record**, pick CNAME, and type www as the name.
   - **There’s no www row:** tap **Add New Record**, pick CNAME, and type www as the name.
6. In **Value**, type the .pages.dev address Claude gave you, without https://.
7. In **TTL**, pick the shortest.
8. Tap **Save**. It may send the owner a code. They type it in.
9. Tell Claude “done”, and send a picture of the new row. You’ll see: if it’s spelled right.
10. **Claude didn’t send the forwarding? Go to 16.** Still under DNS, tap **Forwarding**.
11. Tap **Add Forwarding**, the one for the domain.
12. Pick **https://**, and type www.theirname.com.
13. Pick **Permanent (301)**. No masking.
14. Tap **Save**. You’ll see: the row with A and @ changes by itself and gets a lock. That’s right.
15. Tell Claude “done”, and send a picture of it.
16. Go back to the address. Switch on **Auto-renew**, then tap **Continue**. Say: “If this bill isn’t paid, your website and your email go off.”
17. Close the private window, and tell Claude “done”. Next: [Then you wait](#then-you-wait).

*From: [www](https://www.godaddy.com/help/edit-a-cname-record-19237), [forwarding](https://www.godaddy.com/help/forward-my-godaddy-domain-12123), [auto-renew](https://www.godaddy.com/help/turn-on-auto-renew-for-my-domain-41085).*

### Namecheap
1. In the private window, they sign in at namecheap.com.
2. On the left, tap **Domain List**.
3. Next to their address, tap **Manage**.
4. Tap **Advanced DNS**. You’ll see: a list called Host Records. Take the picture. There’s no list you can change? Stop, and send Claude a picture.
5. Is there a row where the host is **www**? Take it out.
6. Tap **Add New Record**, and pick **CNAME Record**.
7. In **Host**, type www.
8. In **Value**, type the .pages.dev address Claude gave you, without https://.
9. In **TTL**, pick the shortest.
10. Tap **Save All Changes**.
11. Tell Claude “done”, and send a picture of the new row. You’ll see: if it’s spelled right. Namecheap says to give it 30 minutes.
12. **Claude didn’t send the forwarding? Go to 18.** Find the rows where the host is **@**. Take out the ones marked **A** or **URL Redirect**. Not MX, not TXT.
13. Tap **Add New Record**, and pick **URL Redirect Record**.
14. In **Host**, type @.
15. In **Value**, type https://www.theirname.com.
16. Pick **Permanent (301)**.
17. Tap **Save All Changes**. Tell Claude “done”, and send a picture of it.
18. In Domain List, see that auto-renew is on. Say: “If this bill isn’t paid, your website and your email go off.”
19. Close the private window, and tell Claude “done”. Next: [Then you wait](#then-you-wait).

Print it **with** the www. At Namecheap, https://theirname.com without www doesn’t open.

*From: [www](https://www.namecheap.com/support/knowledgebase/article.aspx/9646/2237/how-to-create-a-cname-record-for-your-domain/), [forwarding](https://www.namecheap.com/support/knowledgebase/article.aspx/385/2237/how-to-set-up-a-url-redirect-for-a-domain/). We didn’t find their page on auto-renew.*

### Squarespace
1. In the private window, they open squarespace.com/login. It came from Google Domains? They tap **Continue with Google**, and pick the Google account they had there.
2. Open **Domains**, and tap their address.
3. Tap **DNS**, then **DNS settings**. Take the picture. The rows can’t be changed? The address is being forwarded: tap **Website**, take a picture of **Domain Forwarding Rules**, tap the red trash can next to each rule, and come back.
4. Is there a part called **Squarespace Defaults**? Tap its red trash can. There isn’t one? Skip this. **Never the trash can on the Google part: that’s their email.**
5. Under **Custom Records**, is there a row named www? Take that one out.
6. Tap **Add Record**, and pick **CNAME**.
7. In **Name**, type www.
8. In **Data**, type the .pages.dev address Claude gave you, without https://.
9. Tap **Save**.
10. Tell Claude “done”, and send a picture of the new row. You’ll see: if it’s spelled right.
11. **Claude didn’t send the forwarding? Go to 18.** Took out a rule? Add it again now, like in the picture. Not one for www. **Claude did send it?** It names old rows with @? Tap the red trash can next to those, and only those. Tell Claude “done”.
12. Tap **Website**, and scroll down to **Domain Forwarding Rules**.
13. Tap **Add rule**. Squarespace checks again that it’s them. The owner does that part.
14. In **Subdomain**, type @.
15. In **Website URL**, type www.theirname.com, without https://.
16. Pick **Permanent Redirect (301)** and **Maintain paths**.
17. Tap **Save**. It says “Unable to save this domain forwarding rule”? In DNS settings, take out the rows with @ that are type A or AAAA. Never MX or TXT. Then add the rule again. Was there a rule for something else, like order.theirname.com? Add that one again too. Tell Claude “done”, and send a picture of it.
18. On the address’s page, see that **Auto-renew** is on. Say: “If this bill isn’t paid, your website and your email go off.”
19. Close the private window, and tell Claude “done”. Next: [Then you wait](#then-you-wait).

*From: [signing in with Google](https://support.squarespace.com/hc/en-us/articles/17131164996365), [www](https://support.squarespace.com/hc/en-us/articles/215744668-Point-a-Squarespace-domain-to-another-site), [forwarding](https://support.squarespace.com/hc/en-us/articles/214767107-Forward-a-domain-to-another-URL), [the red trash cans](https://support.squarespace.com/hc/en-us/articles/360002101888), [the email part](https://support.squarespace.com/hc/en-us/articles/205812348).*

### Porkbun
1. In the private window, they sign in at porkbun.com.
2. Under their address, tap **DNS**. You’ll see: the rows. Take the picture.
3. Take out the rows that say **pixie.porkbun.com**. They’re only filler.
4. Is there another row for www? Take that one out too.
5. Tap **Add Record**, and pick **CNAME**.
6. In **Host**, type www.
7. In **Answer**, type the .pages.dev address Claude gave you, without https://.
8. Tap **Add**.
9. Tell Claude “done”, and send a picture of the new row. You’ll see: if it’s spelled right.
10. **Claude didn’t send the forwarding? Go to 18.** Go back to the list of addresses, and tap **Details**.
11. Tap the pencil next to **URL Forwarding**.
12. Leave **Hostname** empty.
13. In **Forward Traffic To**, type https://www.theirname.com.
14. Tap **Toggle advanced settings**.
15. Pick **301 Permanent**, and tick **Include the requested URI path**.
16. Tap **Submit**. You’ll see: it’s under Current Forwards. A red message means an old row is in the way. Take that row out first.
17. Tell Claude “done”, and send a picture of it.
18. In the list of addresses, tap the round arrow under **Renew**. It says **Enable Auto Renew**? Tap it. Say: “If this bill isn’t paid, your website and your email go off.”
19. Close the private window, and tell Claude “done”. Next: [Then you wait](#then-you-wait).

*From: [www](https://kb.porkbun.com/article/231-how-to-add-dns-records-on-porkbun), [forwarding](https://kb.porkbun.com/article/39-how-to-forward-a-domain-url), [auto-renew](https://kb.porkbun.com/article/70-how-to-turn-off-auto-renew).*

### Wix
1. In the private window, they sign in at wix.com.
2. Open **Domains**.
3. Next to their address, tap the three dots.
4. Tap **Manage DNS Records**. You’ll see: groups of rows. Take the picture.
5. Under **CNAME (Aliases)**, find the row with **www**. There isn’t one? Send Claude a picture.
6. Tap **Edit** next to it. A message comes up. Tap **Got it**.
7. In **Value**, type the .pages.dev address Claude gave you, without https://.
8. Tap **Save**, then **Save Changes**. It says “Hostname already in use”? Stop, and send Claude a picture.
9. Tell Claude “done”, and send a picture of the new row. You’ll see: if it’s spelled right.
10. Open **Premium Subscriptions** and find the address. It has to show a date for the next payment. Say: “If this bill isn’t paid, your website and your email go off.”
11. Close the private window, and tell Claude “done”. Next: [Then you wait](#then-you-wait).

**One thing doesn’t work at Wix:** theirname.com without the www keeps showing the old website. Say: “Use it with the www. Without it you still get the old website. We can fix that later for about $12.” That’s [moving the address to Porkbun](#moving-an-address-to-porkbun).

*From: [using a Wix address for a website somewhere else](https://support.wix.com/en/article/connecting-a-wix-domain-to-an-external-site), [the rows](https://support.wix.com/en/article/managing-dns-records-in-your-wix-account), [renewing](https://support.wix.com/en/article/checking-your-domain-subscription-renewal-date).*

### Network Solutions
1. In the private window, they sign in at networksolutions.com.
2. On the left, tap **Domains**.
3. Next to their address, tap **Manage**.
4. Tap the **DNS** tab. You’ll see: the rows. Take the picture.
5. Do the one Claude sends you:
   - **There’s a CNAME row for www:** tap the three dots next to it, then **Edit**.
   - **There’s an A row for www:** tap its three dots, and delete that one row. Then tap **+Add Record**, pick CNAME, and type www.
   - **There’s no www row:** tap **+Add Record**, pick CNAME, and type www.
6. In **Alias to**, type the .pages.dev address Claude gave you, without https://.
7. In **TTL**, pick the smallest number.
8. Tap **Add** or **Edit** to save it.
9. Tell Claude “done”, and send a picture of the new row. You’ll see: if it’s spelled right. They say up to two hours.
10. On the address’s page, see that auto-renew is on. Say: “If this bill isn’t paid, your website and your email go off.”
11. Close the private window, and tell Claude “done”. Next: [Then you wait](#then-you-wait).

**One thing costs extra here:** sending theirname.com without the www to the new website. It’s $19.49 the first year, then $29.99 a year. Don’t buy it. Say: “Use it with the www. Without it you still get the old website. We can fix that later for about $12.” That’s [moving the address to Porkbun](#moving-an-address-to-porkbun).

*From: [the rows](https://www.networksolutions.com/help/article/manage-dns-adns-records), [what forwarding costs](https://www.networksolutions.com/help/article/secure-domain-forwarding). We didn’t find their page on auto-renew.*

### Somebody else has the login
“My nephew did it”, an old web person, or a company that isn’t on this list. They make the change, and you don’t need the login. Do [Before you go](#before-you-go) and [In your Cloudflare](#in-your-cloudflare) first.
1. Tell Claude “somebody else does it”. You’ll see: a message with their real address in it.
2. The owner sends it. Say: “Can you text this to whoever set up your old website? It’s only for the website. Your email stays how it is.”
3. **They ask how?** Call them, and read them the steps for that company from this page. Only what’s in the message.
4. They say it’s done? They text you a picture of the row. Send it to Claude. You’ll see: if it’s spelled right.
5. The owner asks the same person: “Does the address renew by itself, and whose card is it on?” It should be the owner’s own card, and in the owner’s name. If not, they ask to change that once it’s live.
6. Tell Claude “done”. Next: [Then you wait](#then-you-wait).

**They lost the login too?** The owner tries [Path 3](#path-3-they-lost-the-login) first.

### Then you wait
1. Say: “That’s all I need from you. It can take an hour, sometimes two days. You may see an error for a little while. That’s normal. I didn’t touch your email.”
2. In 20 minutes, ask Claude “is it up yet?”
3. **Not up and you have to go?** Go. Say: “I’ll text you the second it’s up.” You can do the rest from home.
4. Claude says the www one is up? Then it’s live, even if the one without www takes two more days. Open it on your phone, with the wifi off.
5. They have email on that address? Test that first. Send them one, and ask: “Did you get my email?”
6. Text the owner the link, with the www: “You’re live at www.theirname.com! Turn your wifi off and tap it.” You left already? Add: “The other half is due today.”
7. You’re still there? **Only after they’ve seen it,** ask for the second half. It’s due today.
8. Claude says their email is part of the old plan? Say: “Keep paying your old web company. Your email is with them. Use the address with the www. Without it you still get the old website, and I leave that alone because your email runs on it.” Then they change the link on Google and Facebook to the one with www.

## Path 3: they lost the login
It can take days, so start the day they say yes. The new website waits on the practice link, and the old one stays up.
**Bring:** your computer. The owner needs their phone, every email they have, and their license.
**It takes:** a few minutes if they still have the old email. Without it, days.
1. Tell Claude “they lost the login”, and the address. You’ll see: which company has it. **Go to that one, even if the owner says another one.**
2. Say: “Do you get an email once a year about renewing your web address?”
3. The owner searches every inbox they have for the company’s name. The inbox that has it is the login.
4. Nothing? Say: “Who made your old website? Do you still have their number?” That person has it? Do [Before you go](#before-you-go) and [In your Cloudflare](#in-your-cloudflare), then [Somebody else has the login](#somebody-else-has-the-login).
5. Nobody has it? The owner tries the company below first. It turns out to be in somebody else’s name? Then that person has to do it.
6. They’re in? Go to [Path 2](#path-2-they-can-sign-in).

Say: “Your new website’s done. We’re only waiting on your login. Nothing breaks while we sort that out.”

**It takes too long?** Say: “We can get you a new address today, about $12. If the old one comes back, it can go to the same website.” That’s [Path 1](#path-1-they-have-no-web-address).

[GoDaddy](#back-into-godaddy) · [Namecheap](#back-into-namecheap) · [Squarespace](#back-into-squarespace) · [Porkbun](#back-into-porkbun) · [Wix](#back-into-wix) · [Network Solutions](#back-into-network-solutions)

### Back into GoDaddy
**They need:** a color photo of their license or passport. If a business is named on the account, a business paper too, but nothing printed off a website.
**It takes:** minutes with the old email. Without it, GoDaddy answers within 48 hours.
1. Open the sign in page at godaddy.com.
2. They still get mail at the old email? Reset the password. Done.
3. They don’t? Tap **Need to find your username?**
4. Tap **Can’t access your email?**
5. Tap **Start Verification**, and send the photo.
6. They’re in. Change the email on the account to one they use.

*From: [without the old email](https://www.godaddy.com/help/regain-access-to-my-account-when-i-do-not-have-access-to-the-original-account-email-address-43013), [when somebody else opened the account](https://www.godaddy.com/help/regain-access-to-my-domain-or-my-godaddy-account-4043).*

### Back into Namecheap
**They need:** the username, the email or the web address. Any one works.
**It takes:** minutes with the old email. Without it, Namecheap doesn’t say.
1. Open the sign in page at namecheap.com.
2. Tap **Forgot your password?**
3. Type the web address, and tap **Reset Password**. You’ll see: an email with a link and the username.
4. They can’t open that email? Use the live chat on namecheap.com. It may ask for a photo of their license.
5. They’re in. Change the email on the account to one they use.

*From: [the password](https://www.namecheap.com/support/knowledgebase/article.aspx/299/44/i-forgot-the-password-username-to-my-namecheap-account-what-should-i-do-now/), [the live chat](https://www.namecheap.com/help-center/live-chat/).*

### Back into Squarespace
**They need:** only the web address. Squarespace may check who they are.
**It takes:** minutes if the email turns up. If not, Squarespace doesn’t say.
1. Open squarespace.com/login. It came from Google Domains? Tap **Continue with Google** first.
2. Still not in? Tap **Can’t log in?**
3. Tap **Forgot the email address?**
4. Type the web address, and tap **Send email**.
5. Look in every inbox they have, and in spam. The one it lands in is the login.
6. Nothing came? They contact Squarespace’s help.
7. They’re in. Change the email on the account to one they use.

*From: [finding the email](https://support.squarespace.com/hc/en-us/articles/360055624872-Recover-your-account-email-address).*

### Back into Porkbun
**They need:** their email or username.
**It takes:** minutes with the old email. Without it, call.
1. Open porkbun.com and tap **Sign in**.
2. Type their email.
3. Tap **Forgotten password, 2FA, or security key**.
4. Tap **send email code**, and tap the code in the email.
5. They can’t open that email? Call 1-855-767-5286, 9 to 5 Pacific time. That’s noon to 8 here.
6. They’re in. Change the email on the account to one they use.

*From: [the password](https://kb.porkbun.com/article/42-how-to-reset-your-password-at-porkbun-com), [the phone number](https://kb.porkbun.com/article/106-how-to-get-phone-support).*

### Back into Wix
**They need:** the phone number on the account. Without it, a photo of their license and a selfie.
**It takes:** minutes with the phone. For the form, Wix doesn’t say.
1. Open wix.com and tap **Log In**.
2. Tap **Forgot Email?**, then **I forgot my login email**.
3. Type the website’s address, then their phone number. You’ll see: a text with the email in it.
4. No phone on the account? Fill in the **Account Recovery** form.
5. They’re in. Change the email on the account to one they use.

*From: [can’t log in](https://support.wix.com/en/article/unable-to-log-in-to-your-wix-account).*

### Back into Network Solutions
**They need:** for the form, a color photo of their license and two papers with the same name, and the name and address that are on the account. Like a bank statement and a bill from the last 90 days.
**It takes:** minutes with the old email or phone. For the form, they don’t say.
1. Open the sign in page at networksolutions.com.
2. Tap **Forgot User ID?**
3. Tap **Forgot Email? Search by domain**, and type the web address. You’ll see: an email about the user ID.
4. Nothing came? It went to whoever set it up, like the nephew. Call them and ask for the user ID.
5. On the sign in page, type the user ID, tap **Next**, then **Forgot Password?** It asks for the user ID again. You’ll see: a text or an email.
6. It goes to somebody else, like the nephew? Call them. They open it and set a new password for the owner. Nobody gets it? Open the [recovery form](https://www.networksolutions.com/my-account/account-recovery-new) and pick **Domain Owner**.
7. They’re in. Change the email on the account to one they use.

*From: [user ID and password](https://www.networksolutions.com/help/article/forgot-user-id-and-password), [what the form needs](https://www.networksolutions.com/help/article/ns-request-a-domain-registrant-email-update).*

## If something looks wrong

### Their email stopped
Fix this before anything else.
1. Tell Claude “their email stopped”. You’ll see: exactly which rows to put back, and what to type.
2. The owner signs in at the company again.
3. Put back the rows Claude names, **MX** and **TXT** first. Hold them against the picture you took. At Squarespace, first take a picture of **Domain Forwarding Rules**, and take out each rule. While it forwards, no row can be changed. Add the forwarding again after.
4. Tell Claude “done”. You’ll see: that they’re back, or which ones are still missing.
5. Send them a test email. It can take an hour. It comes? Stop there. The website can stay.
6. It doesn’t come? Tell Claude “still no email”. You’ll see: the rest to put back. Then the old website is back too.

Claude checks their email rows every time you say “done”, an hour later and the next day.

### Claude says “I couldn’t look”
That’s not a yes and not a no. Nothing is broken. Wait a few minutes and say “done” again. Still the same after three times? Ask Claude if this chat can open websites. It can’t? Then you look on your phone, and say “I see it”.

### An error, or the old website
Normal in the first hour. Type it with the www, on another phone, with the wifi off. Still there the next day? Tell Claude what it says.

## What owners ask
**“Why does Porkbun want my license?”** Say: “They check some new accounts, to keep fakes out. They delete the picture after 15 days.” It’s [on their page](https://kb.porkbun.com/article/225-why-porkbun-id-verification).

**“That email never came.”** Look in spam. Look if the email on the account is spelled right. Still nothing? The owner [calls Porkbun](https://kb.porkbun.com/article/106-how-to-get-phone-support), 1-855-767-5286, noon to 8 our time.

**“The card on file is old.”** Change it today, while they’re signed in. Porkbun: **Account**, **Settings / Billing**, [Update Card](https://kb.porkbun.com/article/142-how-to-update-your-credit-card-billing-information). GoDaddy: **Payment Methods**, [Add Payment Method](https://www.godaddy.com/help/add-a-payment-method-to-my-godaddy-account-20037). Somewhere else? Send Claude a picture.

**“Why do I see a lock error now?”** Say: “It’s brand new, and the lock is still being made. Give it an hour.” The next day it’s still there? Tell Claude.

**“It runs out in January and I can’t get in.”** Start [Path 3](#path-3-they-lost-the-login) today, and renew it before you change anything. Search their email for the company’s name: every company has to [write about a month before, and again a week before](https://www.icann.org/resources/pages/domain-name-renewal-expiration-faqs-2018-12-07-en). After the last day there’s only a little time. At GoDaddy the website and the email [stop after 5 days](https://www.godaddy.com/help/standard-domain-expiration-timeline-609), at Porkbun [after about 10](https://kb.porkbun.com/article/37-what-happens-after-a-domain-expires).

**“Do I keep paying for my old website?”** Say: “Keep it one more month. Then ask them: if I cancel this, do my email and my web address keep working? Only cancel on a yes.” At Wix and Network Solutions, [move the address](#moving-an-address-to-porkbun) first. Is their email part of the old plan? Then they can’t cancel it.

**“Can I buy it somewhere else?”** Yes. Look for “renews at” before they pay. [Network Solutions](https://www.networksolutions.com/domains) is about $10 to $12 the first year and $34.99 a year after that. Anything that isn’t the web address itself is an extra. Say no.

**“Does the price go up?”** A little. It was [$11.81 a year](https://porkbun.com/tld/com) for a .com on December 24, 2026, and the same to renew. Porkbun expects [about 7% more a year until 2030](https://kb.porkbun.com/article/201-why-did-com-prices-go-up-and-how-high-will-they-go).

## The second half
**It’s due the day it goes live,** once they’ve seen it on their phone. Not paid 30 days later, and no new day? Then it comes down. When all of it is paid, plus the $25, it goes back up.

Claude keeps the days, and gives you the reminder text to send. They need more time? Tell Claude the new day.

### Take it down
**Bring:** a computer.
1. Take a picture of the website with the date.
2. Tell Claude “take Tony’s offline”. You’ll see: the steps, or that it’s done if you have [the key](#the-key).
3. Open the website in [Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages).
4. Tap **Deployments**.
5. Go to the one at the very bottom, and tap the three dots.
6. Tap **Rollback to this deployment**, and confirm. You’ll see: their name, “This website is taking a break.” and their phone number.
7. Tell Claude “done”.
8. Send the owner the message from “When they say yes”, part 6.

Never touch their web address, their email or their old website.

### Put it back up
1. Tell Claude “they paid, put it back”, and how they paid.
2. Open the website in [Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages).
3. Tap **Deployments**.
4. Go to the newest website, near the top, and tap the three dots.
5. Tap **Rollback to this deployment**, and confirm.
6. Tell Claude “done”.

## Paid in full: plan or no plan
**On a plan:** the website stays with us, for free. The web address is theirs, on their card. No bill is ever in your name. You’re done.
**No plan:** it goes to their own free Cloudflare account, like this.

### Hand it over
**Bring:** your computer, and theirs if they have one. No? They sign in on yours, in a private window. They need their phone, their email, and their login for the web address.
**It takes:** about 30 minutes together. The website’s down for a few of them.
1. Tell Claude “paid in full, no plan, hand it over”.
2. The day before: at their company, set the **TTL** of the www row to the shortest. Then the gap is minutes and not an hour. At Squarespace, the forwarding goes out first and back in after, here and in step 11.
3. The owner opens [dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up). Their email, their password. Say: “This is where your website lives from now on. It’s free, and it’s yours.”
4. The owner turns on two-step login, like you did in [Lock it](#2-lock-it).
5. In their account: **Workers & Pages**, **Create application**, **Get started**, **Drag and drop your files**.
6. Type a name that isn’t the business name, like the town and a number.
7. Drop in the **website** file Claude sent, and tap **Deploy site**.
8. Tell Claude the new link. You’ll see: if it’s right.
9. In your account: **Custom domains**, the three dots, **Remove domain**. Now it’s down.
10. In their account: **Custom domains**, **Set up a custom domain**, and type www.theirname.com. The settings stay at their company, like [last time](#in-your-cloudflare). Tell Claude the line you see.
11. At their company, change the www row to the new .pages.dev address, without https://.
12. Tell Claude “done”, and send a picture of the new row.
13. Open it together. Say: “It’s all yours. The website, the files, the web address and the account.”
14. Email them the file that ends in **handover.zip**. That’s the only one the owner ever gets.
15. A month later, tell Claude “clean up Tony’s old copy”.

## Moving an address to Porkbun
Only for Wix and Network Solutions, after it’s live. About $12, and it usually adds a year. Not in the first 60 days after they bought it.
**Bring:** your computer. The owner needs their login, their email and their card.
**It takes:** about 30 minutes, then 5 to 7 days by itself.
1. Tell Claude “move their address”. Claude says no if their email could stop.
2. The owner opens an account at porkbun.com.
3. At the old company, save a copy of the settings. Wix: **Manage DNS Records**, **Export**. Network Solutions: the **DNS** tab, **Export File**.
4. At the old company, ask for the transfer code. It comes by email.
5. At [porkbun.com/transfer](https://porkbun.com/transfer), type the address and the code. Leave all three boxes ticked, and pay.
6. Tap **Set Up DNS Now**, and upload the copy.
7. Hold the list against your picture. Every MX and every TXT has to be there.
8. At the old company, change the **nameservers** to Porkbun’s. Claude gives you the buttons.
9. Tell Claude “done”, and wait till Claude says go.
10. At Porkbun, tap **Start the transfer**. It takes 5 to 7 days. The website and the email keep working.
11. Tell Claude “done”. You’ll see: the last step, for the address without www.

*From: [moving with nothing going down](https://kb.porkbun.com/article/89-how-to-transfer-a-domain-to-porkbun-with-no-downtime), [leaving Wix](https://support.wix.com/en/article/transferring-your-wix-domain-away-from-wix-2477749).*

## The key
Do this after the practice run. 5 minutes, once. Then Claude uploads by itself, and “take Tony’s offline” works from your phone at work.
1. In Cloudflare, open [Account API tokens](https://dash.cloudflare.com/?to=/:account/settings/api-tokens).
2. Tap **Create token**, and name it “Claude websites”.
3. Tap **Start from scratch**, then **Entire Account**.
4. Find **Cloudflare Pages** and pick **Edit**. Nothing else.
5. For how long, pick **1 year**.
6. Tap **Review token**, then **Create token**. You’ll see: the key, one time only.
7. Tell Claude “I have the Cloudflare key”. You’ll see: a box to put it in. **Never paste it in a chat.**
8. Open Workers & Pages, find **Account Details**, and tell Claude the account number. That one isn’t secret.

It can upload, change and delete the websites in your account. It can’t touch anybody’s web address or email. Lost it? Delete it on that same page and make a new one.

*We don’t know yet if the box works for uploading. If it doesn’t, it stays by hand.*

## When it fills up
Your free account holds [100 websites](https://developers.cloudflare.com/pages/platform/limits/#projects), practice ones too, and Cloudflare says it doesn’t usually raise that. With the key, Claude counts every time and warns you at 80. One customer is one place: the practice link turns into the real website.

**First, clean up.** Practice ones, people who said no, and ones you handed over a month ago.

**Still full? What I’d pick:** the next customer on a plan opens their own free Cloudflare account, and [adds you as a member](https://developers.cloudflare.com/fundamentals/manage-members/manage/). You look after it the same way. Free, theirs, and no bill in your name. Nobody has tried that part yet.

**The other way:** [$5 a month](https://developers.cloudflare.com/workers/platform/pricing/) gets you 500, but every owner’s settings have to [move to Cloudflare first](https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/#compatibility-matrix), email too.

**Don’t open a second free account for yourself.** Their [terms](https://www.cloudflare.com/terms/) forbid getting around a limit, and they can close an account for that.

## Good to know
- **The practice link never has their name in it.** Cloudflare doesn’t allow another business’s name in front of .pages.dev, and can close your account for it. So it’s town, kind and a number.
- **Never charge for “hosting”.** You sell the website, and looking after it. Cloudflare doesn’t allow selling their service.

## What’s been practiced
**Works, tried here:** the practice run, all six companies, all three paths, email rows that go missing, day 30, handing over, moving to Porkbun, a chat that can’t open websites. All of it against a pretend Cloudflare that we made from their guides.

**Never done:** a real Cloudflare account, a real sign in at any of the six companies, the real key. The practice run on your computer is the first real one.
