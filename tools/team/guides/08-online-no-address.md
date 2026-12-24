# Put a website online: they have no web address
group: Online
time: 40 minutes, sitting with the owner
need: Their "good to go" text; Their card and their email; Your Cloudflare account
find: buy domain porkbun register new .com go live
tried: no
source: Porkbun, buying an address | https://kb.porkbun.com/article/212-how-to-register-a-domain-at-porkbun
source: Porkbun, the www row | https://kb.porkbun.com/article/231-how-to-add-dns-records-on-porkbun
source: Porkbun, forwarding | https://kb.porkbun.com/article/39-how-to-set-up-url-forwarding
## Pick the name together
Short, easy to spell, ends in .com. Say it out loud once.
## The owner makes the account
At [porkbun.com](https://porkbun.com/account/create), with **their** email and password. It's theirs, never yours.
## Search the name
Type it in, tap the magnifying glass, then the **+** next to the .com. Tap **Checkout**.
## Check the spelling
It can't be changed after. Then **Continue to Billing**. It goes on **their** card, about $12 a year.
## Turn on automatic renewal
If the address runs out, the website goes down.
## Add their address in your Cloudflare
Open the project, **Custom domains**, **Set up a custom domain**. Type `www.theirname.com`, then **Continue**. With a key, Claude does this one.
## Open DNS at Porkbun
DNS is the list that says where their address goes. Under their address, tap **DNS**. Delete the rows that end in `pixie.porkbun.com`. Those are only Porkbun's parking page.
Only do that on a brand new address.
## Add the row that points to the website
**Add Record**. Type is **CNAME**, Host is `www`, Answer is the address that ends in .pages.dev. Tap **Add**.
## Forward the address without www
Then it opens either way. **Details**, then the pencil next to **URL Forwarding**. Leave Hostname empty. Forward to `https://www.theirname.com`. Open the advanced settings and pick the **301 Permanent** one. Tap **Submit**.
## Tell Claude "done"
Claude checks it. Then get the second half, because it's due the day it's live.
