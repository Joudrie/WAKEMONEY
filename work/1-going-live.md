# Going live
Ask the owner: “Do you have a web address, and can you sign in to it right now?”
- **They don’t have one:** go to [Path 1](#path-1-they-have-no-web-address)
- **They have one and can sign in:** go to [Path 2](#path-2-they-can-sign-in)
- **They have one, but lost the login:** go to [Path 3](#path-3-they-lost-the-login)
- **You’ve never done this:** do the [practice run](#practice-run) first

**You never have to know what’s next.** Do one step, tell Claude “done”, and Claude looks if it worked. Then you get the next one. Does a screen look different? Send Claude a picture.

The buttons are from each company’s own help pages, read December 24, 2026. Nobody has tapped them for real yet.

## Practice run
About 20 minutes, before January 5. A pretend garage. No owner, no money, no web address. Use a computer: we don’t know if a phone can upload the files.

### 1. Open your account
Do this part first. A brand new account can only make a few websites in its first two days.
1. Open [dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up).
2. Type your work email and a new password.
3. Tap **Create Account**. You’ll see: an email from Cloudflare.
4. Open that email and tap the link.
5. Tap **My Profile**, then **Authentication**.
6. Next to **Mobile App Authentication**, tap **Add**. It may ask for your password again. This is two-step login, with an app on your phone.
7. It has backup codes too. Save them somewhere safe.

It never needs a card. If it asks for a card or a web address, look for a way to skip it, or send Claude a picture.

### 2. Put it online
1. Tell Claude “start the practice run”. You’ll see: a name like saugus-garage-4821, and a file that ends in **break.zip**.
2. Open [Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages).
3. Tap **Create application**.
4. Tap **Get started**.
5. Tap **Drag and drop your files**.
6. Type the name Claude gave you.
7. Drop in the file that ends in **break.zip**.
8. Tap **Deploy site**. You’ll see: a link that ends in .pages.dev.
9. Tell Claude “done”. You’ll see: a second file, **website.zip**.
10. Open the garage in Workers & Pages.
11. Tap **Create a new deployment**, then **Production**.
12. Drop in the file that ends in **website.zip**.
13. Tap **Save and Deploy**.
14. Tell Claude “done”.
15. Open the link on your phone. You’ll see: Petkus Auto Body.

Why two files? The first one is a page that says “This website is taking a break.” It goes in first, so it’s there if you ever need it.

### 3. Change it
1. Tell Claude “done”. You’ll see: a new **website.zip**.
2. Open the garage in Workers & Pages.
3. Tap **Create a new deployment**, then **Production**.
4. Drop in the new file.
5. Tap **Save and Deploy**.
6. Open the link on your phone again. You’ll see: “You did it. This line is the change” at the top.
7. Tell Claude “done”.

### 4. Take it down
1. Open the garage in Workers & Pages.
2. Tap **Deployments**.
3. Go to the one at the very bottom.
4. Tap the three dots next to it.
5. Tap **Rollback to this deployment**, and confirm.
6. Open the link on your phone. You’ll see: “This website is taking a break.” and a phone number.
7. Tell Claude “done”.

### 5. Put it back
1. Tap **Deployments** again.
2. Go to the newest website, near the top. Not the break page.
3. Tap the three dots next to it.
4. Tap **Rollback to this deployment**, and confirm.
5. Open the link on your phone. You’ll see: the garage again.
6. Tell Claude “done”.

### 6. Take it away
Your account holds 100 websites, so practice ones don’t stay.
1. Open the garage in Workers & Pages. Check the name.
2. Tap **Settings**, then **General**.
3. Tap **Delete project**, and confirm.
4. Tell Claude “done”.

That’s all of it. A real customer is the same, plus their web address.

## Path 1: they have no web address
About 15 minutes, sitting with the owner. They buy it, not you. It’s about $12 a year for a .com at Porkbun.
1. Say: “If somebody wanted to find you online, what would they type?”
2. Tell Claude two or three names. You’ll see: which ones are free.
3. The owner opens [porkbun.com](https://porkbun.com) on their own phone.
4. They make an account, with their own name, email and phone number. Say: “This one’s yours, so it goes in your name and on your card. I never see the password.” You’ll see: maybe a question for a picture of their license. That’s normal.
5. They type the name in the search box.
6. They tap the **+** next to it.
7. They tap **Checkout**.
8. Read the name out loud, letter by letter. It can’t be changed after.
9. Say no to **web hosting** and **email hosting**. Say: “You don’t need those. The website’s with me, and you can add email any time.”
10. They tap **Continue to Billing** and pay with their own card.
11. They open their email and tap the link that asks to confirm it. Skip this and the address gets switched off after 15 days.
12. Tell Claude “they bought it”, with the name.
13. Go to [Path 2](#path-2-they-can-sign-in), and pick Porkbun.

**What it costs:** $11.81 a year for a .com on December 24, 2026, and the same to renew. Privacy is free. It goes up a little: Porkbun expects about 7% a year until 2030.

**They want another company?** That’s fine. Look for “renews at” before they pay. Network Solutions is about $10 to $12 the first year and $34.99 a year after that. We couldn’t read GoDaddy’s, Namecheap’s or Wix’s prices. Anything that isn’t the web address itself is an extra. Say no.

*From: [the price](https://porkbun.com/tld/com), [why it goes up](https://kb.porkbun.com/article/201-why-did-com-prices-go-up-and-how-high-will-they-go), [how to buy](https://kb.porkbun.com/article/212-how-to-register-a-domain-at-porkbun), [the email to confirm](https://support.squarespace.com/hc/en-us/articles/217963508), [Network Solutions’ price](https://www.networksolutions.com/domains).*

## Path 2: they can sign in
About 30 minutes, sitting with the owner.

### Before you go
1. The owner texts you “good to go”. Send it to Claude, with their web address.
2. Claude looks it up and copies all its settings. You’ll see: which company it is, and where their email is.
3. **Does Claude say STOP?** Then nobody changes anything that day.

### In your Cloudflare
Claude does this part if you have [the key](#the-key).
1. Open the website in [Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages).
2. Tap **Custom domains**.
3. Tap **Set up a custom domain**.
4. Type www. and their address, like www.theirname.com.
5. Tap **Continue**. Does it offer to move the whole address to Cloudflare? Say no. Their email could stop.

### Then at their company
The owner signs in. Say: “You type the password, I don’t need to see it. I’m only changing where your website goes. Your email stays how it is.”

There are only two changes. One: the row called **www** points at the new website. Two: their address without the www sends people to the one with it.

What you’ll see is a list of rows, each with a type, a name and a value.
- **Take a picture of the whole list first.**
- **MX** and **TXT** are their email. Hands off.
- **CNAME** is the type of row we need.
- **@** means their address without the www.
- **TTL** is how long phones remember the old one. Pick the shortest.

Claude already knows which rows they have, and sends you only the steps that fit.

Now pick their company: [GoDaddy](#godaddy), [Namecheap](#namecheap), [Squarespace](#squarespace), [Porkbun](#porkbun), [Wix](#wix), [Network Solutions](#network-solutions), [somebody else](#another-company-or-an-old-web-person).

### GoDaddy
1. They sign in at godaddy.com.
2. Tap **Domain Portfolio**.
3. Tap their address.
4. Tap **DNS**. You’ll see: the list of rows. Take the picture.
5. Find the row called **www**. It says CNAME? Tap **Edit**. It says A? Delete that one row. No CNAME row? Tap **Add New Record**, type CNAME, name www.
6. In **Value**, type the .pages.dev address Claude gave you, without https://.
7. In **TTL**, pick the shortest.
8. Tap **Save**. It may send the owner a code. They type it in.
9. Tell Claude “done”. You’ll see: if it’s right.
10. Still under DNS, tap **Forwarding**.
11. Tap **Add Forwarding**, the one for the domain.
12. Pick **https://** and type www.theirname.com.
13. Pick **Permanent (301)**. No masking.
14. Tap **Save**. You’ll see: the row with A and @ changes by itself and gets a lock. That’s right.
15. Go back to the address. Switch on **Auto-renew**, then **Continue**. Say: “This is the one bill that keeps coming. If it runs out, your website goes off, and your email too.”
16. Tell Claude “done”. Next: [Then you wait](#then-you-wait).

*From: [www](https://www.godaddy.com/help/edit-a-cname-record-19237), [forwarding](https://www.godaddy.com/help/forward-my-godaddy-domain-12123), [auto-renew](https://www.godaddy.com/help/turn-on-auto-renew-for-my-domain-41085).*

### Namecheap
1. They sign in at namecheap.com.
2. On the left, tap **Domain List**.
3. Next to their address, tap **Manage**.
4. Tap **Advanced DNS**. You’ll see: a list called Host Records. Take the picture.
5. Is there a row where the host is **www**? Take it out.
6. Tap **Add New Record**, and pick **CNAME Record**.
7. In **Host**, type www.
8. In **Value**, type the .pages.dev address Claude gave you, without https://.
9. Tap **Save All Changes**.
10. Tell Claude “done”. You’ll see: if it’s right. Namecheap says to give it 30 minutes.
11. Find the rows where the host is **@**. Take out the ones marked **A** or **URL Redirect**. Not MX, not TXT.
12. Tap **Add New Record**, and pick **URL Redirect Record**.
13. In **Host**, type @.
14. In **Value**, type https://www.theirname.com.
15. Pick **Permanent (301)**.
16. Tap **Save All Changes**.
17. In Domain List, see that auto-renew is on. Say: “This is the one bill that keeps coming. If it runs out, your website goes off, and your email too.”
18. Tell Claude “done”. Next: [Then you wait](#then-you-wait).

Print it **with** the www. At Namecheap, https://theirname.com without www doesn’t open.

*From: [www](https://www.namecheap.com/support/knowledgebase/article.aspx/9646/2237/how-to-create-a-cname-record-for-your-domain/), [forwarding](https://www.namecheap.com/support/knowledgebase/article.aspx/385/2237/how-to-set-up-a-url-redirect-for-a-domain/). We didn’t find their page on auto-renew.*

### Squarespace
Addresses that were with Google Domains are here now.
1. They sign in at account.squarespace.com.
2. Open **Domains**, and tap their address.
3. Tap **DNS**, then **DNS settings**. You’ll see: a part called Squarespace Defaults, and one called Custom Records. Take the picture.
4. Next to **Squarespace Defaults**, tap the red trash can. Only that one.
5. Under **Custom Records**, tap **Add Record**. Is there already a row named www? Take that one out first.
6. Pick **CNAME**.
7. In **Name**, type www.
8. In **Data**, type the .pages.dev address Claude gave you, without https://.
9. Tap **Save**.
10. Tell Claude “done”. You’ll see: if it’s right.
11. Tap **Website**, and scroll down to **Domain Forwarding Rules**.
12. Tap **Add rule**. The owner types their password again.
13. In **Subdomain**, type @.
14. In **Website URL**, type www.theirname.com, without https://.
15. Pick **Permanent Redirect (301)** and **Maintain paths**.
16. Tap **Save**. Squarespace says a day or two.
17. On the address’s page, see that **Auto-renew** is on. Say: “This is the one bill that keeps coming. If it runs out, your website goes off, and your email too.”
18. Tell Claude “done”. Next: [Then you wait](#then-you-wait).

*From: [www](https://support.squarespace.com/hc/en-us/articles/215744668-Point-a-Squarespace-domain-to-another-site), [forwarding](https://support.squarespace.com/hc/en-us/articles/214767107-Forward-a-domain-to-another-URL).*

### Porkbun
1. They sign in at porkbun.com.
2. Under their address, tap **DNS**. You’ll see: a list of rows. Take the picture.
3. Take out the rows that say **pixie.porkbun.com**. They’re only filler. Is there another row for www? Take that one out too.
4. Tap **Add Record**, and pick **CNAME**.
5. In **Host**, type www.
6. In **Answer**, type the .pages.dev address Claude gave you, without https://.
7. Tap **Add**.
8. Tell Claude “done”. You’ll see: if it’s right.
9. Go back to the list of addresses, and tap **Details**.
10. Tap the pencil next to **URL Forwarding**.
11. Leave **Hostname** empty.
12. In **Forward Traffic To**, type https://www.theirname.com.
13. Tap **Toggle advanced settings**.
14. Pick **301 Permanent**, and tick **Include the requested URI path**.
15. Tap **Submit**. You’ll see: it’s under Current Forwards. A red message means an old row is in the way. Take that row out first.
16. In the list of addresses, tap the round arrow under **Renew**. Does it say **Enable Auto Renew**? Tap it. Say: “This is the one bill that keeps coming. If it runs out, your website goes off, and your email too.”
17. Tell Claude “done”. Next: [Then you wait](#then-you-wait).

*From: [www](https://kb.porkbun.com/article/231-how-to-add-dns-records-on-porkbun), [forwarding](https://kb.porkbun.com/article/39-how-to-forward-a-domain-url), [auto-renew](https://kb.porkbun.com/article/70-how-to-turn-off-auto-renew).*

### Wix
1. They sign in at wix.com.
2. Open **Domains**.
3. Next to their address, tap the three dots.
4. Tap **Manage DNS Records**. You’ll see: groups of rows. Take the picture.
5. Under **CNAME (Aliases)**, find the row with **www**. Tap **Edit**. There isn’t one? Send Claude a picture.
6. A message comes up. Tap **Got it**.
7. In **Value**, type the .pages.dev address Claude gave you, without https://.
8. Tap **Save**, then **Save Changes**. Does it say “Hostname already in use”? Stop and send Claude a picture.
9. Tell Claude “done”. You’ll see: if it’s right.
10. Open **Premium Subscriptions** and find the address. It has to show a date for the next payment. Say: “This is the one bill that keeps coming. If it runs out, your website goes off, and your email too.”
11. Tell Claude “done”. Next: [Then you wait](#then-you-wait).

**One thing doesn’t work at Wix:** theirname.com without the www can’t go to the new website. It keeps showing the old Wix one. So print it **with** the www. To fix it for good, the owner [moves the address to Porkbun](#moving-an-address-to-porkbun) later.

*From: [using a Wix address for a website somewhere else](https://support.wix.com/en/article/connecting-a-wix-domain-to-an-external-site), [the rows](https://support.wix.com/en/article/managing-dns-records-in-your-wix-account), [renewing](https://support.wix.com/en/article/checking-your-domain-subscription-renewal-date).*

### Network Solutions
1. They sign in at networksolutions.com.
2. On the left, tap **Domains**.
3. Next to their address, tap **Manage**.
4. Tap the **DNS** tab. You’ll see: a list of rows. Take the picture.
5. Find the row for **www**, and tap the three dots next to it.
6. It says CNAME? Tap **Edit**. It says A? Delete that one row, tap **+Add Record**, pick CNAME, and type www.
7. In **Alias to**, type the .pages.dev address Claude gave you, without https://.
8. In **TTL**, pick the smallest number.
9. Tap **Add** or **Edit** to save it.
10. Tell Claude “done”. You’ll see: if it’s right. They say up to two hours.
11. On the address’s page, see that auto-renew is on. Say: “This is the one bill that keeps coming. If it runs out, your website goes off, and your email too.”
12. Tell Claude “done”. Next: [Then you wait](#then-you-wait).

**One thing costs extra here:** sending theirname.com without the www to the new website. It’s $19.49 the first year, then $29.99 a year. Don’t buy it. Print it **with** the www. To fix it for good, the owner [moves the address to Porkbun](#moving-an-address-to-porkbun) later. That’s cheaper too.

*From: [the rows](https://www.networksolutions.com/help/article/manage-dns-adns-records), [what forwarding costs](https://www.networksolutions.com/help/article/secure-domain-forwarding). We didn’t find their page on auto-renew.*

### Another company, or an old web person
1. Tell Claude “somebody else does it”. You’ll see: a message with their real address in it.
2. The owner sends that message. Say: “Can you text this to whoever set up your old website? It’s only for the website. Your email stays how it is.”
3. The owner gets an answer that it’s done.
4. Tell Claude “done”. Next: [Then you wait](#then-you-wait).

### Then you wait
1. Say: “That’s all I need from you. It can take an hour till everybody sees it, sometimes two days. I didn’t touch your email.”
2. In 20 minutes, ask Claude “is it up yet?”
3. Open it on your phone, with the wifi off.
4. Do they have email on that address? Send them one from your phone. Say: “Did you get my email?”
5. Ask for the second half. It’s due today.

If they pay for an old website, they keep it for a month. Does Claude say their email is part of that plan? Then they can’t cancel it, or the email stops.

## Path 3: they lost the login
Start the day they say yes. It can take days.
1. Tell Claude the address. You’ll see: which company it’s with, and where the login is.
2. Say: “Do you get an email once a year about renewing your web address?”
3. The owner searches every inbox they have for the company’s name. The inbox that has it is the login.
4. Nothing? Say: “Who made your old website? Do you still have their number?”
5. An old web person has it? They don’t have to give it back today. Go to [another company, or an old web person](#another-company-or-an-old-web-person).
6. Nobody has it? Pick the company below. The owner does it, because it’s their address.

**What the website does meanwhile:** the new one is done and waits on the practice link. The old one stays up. Say: “Your new website’s done. We’re only waiting on your login. Nothing breaks while we sort that out.”

**It takes too long?** They buy a new address, about $12, and it’s usually live the same day. Say: “We can get you a new address today. If you get the old one back, we point it at the same website.” That’s [Path 1](#path-1-they-have-no-web-address).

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
1. Open the sign in page at squarespace.com.
2. Tap **Can’t log in?**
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
**They need:** for the form, a color photo of their license and two papers with the name and address that are on the account, like a bank statement and a bill from the last 90 days.
**It takes:** minutes with the old email or phone. For the form, they don’t say.
1. Open the sign in page at networksolutions.com.
2. Tap **Forgot User ID?**
3. Tap **Forgot Email? Search by domain**, and type the web address.
4. Go back and tap **Forgot Password?** You’ll see: a text or an email.
5. They can’t get those? Open the [recovery form](https://www.networksolutions.com/my-account/account-recovery-new) and pick **Domain Owner**.
6. They’re in. Change the email on the account to one they use.

*From: [user ID and password](https://www.networksolutions.com/help/article/forgot-user-id-and-password), [what the form needs](https://www.networksolutions.com/help/article/ns-request-a-domain-registrant-email-update).*

## If their email stops
Fix this before anything else. Claude has a copy of every setting it could see, from before you started.
1. Tell Claude “their email stopped”. You’ll see: exactly which rows to put back, and what to type.
2. The owner signs in at the company again.
3. Put back the rows marked **MX** and **TXT** first.
4. Hold it against the picture you took.
5. Tell Claude “done”. You’ll see: if everything’s the way it was.
6. Say: “It’s back the way it was. Email can take an hour to catch up.”

Claude also looks at their email rows every time you say “done”, and speaks up if one changed.

## The second half
**It’s due the day it goes live.** Not paid 30 days later, and no new day agreed? The website comes down. When it’s paid, plus the $25, it goes back up. Claude keeps the days, and won’t take it down early.

### Take it down
1. Take a picture of the website with the date.
2. Tell Claude “take Tony’s offline”. You’ll see: the steps, or that it’s done if you have [the key](#the-key).
3. Open the website in Workers & Pages.
4. Tap **Deployments**.
5. Go to the one at the very bottom, and tap the three dots.
6. Tap **Rollback to this deployment**, and confirm. You’ll see: their name, “This website is taking a break.” and their phone number.
7. Tell Claude “done”, and send the owner the message from “When they say yes”, part 6.

Never touch their web address, their email or their old website.

### Put it back up
1. Tell Claude “they paid, put it back”.
2. Open the website in Workers & Pages.
3. Tap **Deployments**.
4. Go to the newest website, near the top, and tap the three dots.
5. Tap **Rollback to this deployment**, and confirm.
6. Tell Claude “done”.

## Paid in full: plan or no plan
**On a plan:** the website stays with us, for free. The web address is theirs, on their card. No bill is ever in your name. You’re done.
**No plan:** it goes to their own free Cloudflare account, like this.

### Hand it over
About 20 minutes together. The website’s down for a few of them.
1. Tell Claude “paid in full, no plan, hand it over”.
2. The day before: at their company, set the **TTL** of the www row to the shortest.
3. The owner opens [dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up). Their email, their password. Say: “This is where your website lives from now on. It’s free, and it’s yours.”
4. In their account: **Create application**, **Get started**, **Drag and drop your files**.
5. Type a name that isn’t the business name, like the town and a number.
6. Drop in the file that ends in **website.zip**, and tap **Deploy site**.
7. Tell Claude the new link. You’ll see: if it’s right.
8. In your account: **Custom domains**, the three dots, **Remove domain**. Now it’s down.
9. In their account: **Custom domains**, **Set up a custom domain**, and type www.theirname.com.
10. At their company, change the www row to the new .pages.dev address, without https://.
11. Open it together. Say: “It’s all yours. The website, the files, the web address and the account.”
12. Email them the zip Claude made.
13. A month later, tell Claude “clean up Tony’s old copy”.

## Moving an address to Porkbun
Only for Wix and Network Solutions, after it’s live. About $12, and it usually adds a year. Not in the first 60 days after they bought it.
1. Tell Claude “move their address”. Claude says no if their email could stop.
2. The owner opens an account at porkbun.com.
3. At the old company, save a copy of the settings. Wix: **Manage DNS Records**, **Export**. Network Solutions: the **DNS** tab, **Export File**.
4. At the old company, ask for the transfer code. It comes by email.
5. At [porkbun.com/transfer](https://porkbun.com/transfer), type the address and the code. Leave all three boxes ticked, and pay.
6. Tap **Set Up DNS Now**, and upload the copy.
7. Hold the list against your picture. Every MX and every TXT has to be there.
8. At the old company, change the **nameservers** to Porkbun’s. That’s who keeps the settings. Claude gives you the buttons.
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

**Still full? What I’d pick:** the next customer on a plan opens their own free Cloudflare account, and [adds you as a member](https://developers.cloudflare.com/fundamentals/manage-members/manage/). You look after it the same way. It’s free, it’s theirs, and there’s no bill in your name. Nobody has tried that part yet.

**The other ways:** [$5 a month](https://developers.cloudflare.com/workers/platform/pricing/) gets you 500, but on another Cloudflare product, where every owner’s settings have to [move to Cloudflare first](https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/#compatibility-matrix), email too. [$25 a month](https://developers.cloudflare.com/cloudflare-for-platforms/workers-for-platforms/reference/pricing/) has no limit, but that’s a lot of work for something we don’t need yet.

**Don’t open a second free account for yourself.** Their [terms](https://www.cloudflare.com/terms/) forbid getting around a limit, and they can close an account for that.

## Good to know
- **The practice link never has their name in it.** Cloudflare doesn’t allow another business’s name in front of .pages.dev, and can close your account for it. So it’s town, kind and a number.
- **Never charge for “hosting”.** You sell the website, and looking after it. Cloudflare doesn’t allow selling their service.

## What’s been practiced
**Works, tried here:** the whole practice run, with every mistake we could think of. All six companies, an old web person, buying, a lost login, email rows that go missing, day 30, paid and back up, handing over, moving to Porkbun, the count to 100. By hand and with a key. All of it against a pretend Cloudflare and pretend web addresses that we made from their guides.

**Never done:** a real Cloudflare account, a real sign in at any of the six companies, the real key, how long it’s really down when you hand it over. The practice run on your computer is the first real one.
