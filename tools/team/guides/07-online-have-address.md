# Put a website online: they have a web address
group: Online
time: 30 minutes, sitting with the owner
need: Their "good to go" text; Their login for the web address, on their phone or computer; Your Cloudflare account
find: go live domain dns godaddy porkbun namecheap squarespace cname launch
tried: no
source: GoDaddy, the www row | https://www.godaddy.com/help/edit-a-cname-record-19237
source: GoDaddy, forwarding | https://www.godaddy.com/help/forward-my-godaddy-domain-12123
source: Cloudflare, your own web address | https://developers.cloudflare.com/pages/configuration/custom-domains/
## The day before, tell Claude
"Tony said good to go." Paste the text. Claude looks up which company has their settings and sends you that company's buttons. **If Claude says STOP, don't change anything.**
On a payment plan? Half has to be paid first.
## Add their address in your Cloudflare
Open the project, **Custom domains**, **Set up a custom domain**. Type `www.theirname.com`, then **Continue**. With a key, Claude does this one.
If it offers to move the whole address to Cloudflare, say no. Their email could stop.
## The owner logs in and opens DNS
DNS is the list that says where their address goes. At GoDaddy: **Domain Portfolio**, tap the address, then **DNS**.
## Take a picture of the whole page
That's how you put it back if something goes wrong.
## Tap Edit on the row that points to the website
{dns-row}
It says CNAME and www. **Leave MX and TXT alone.** That's their email.
## Change Value to the new address
Value is where the row points. The new one ends in .pages.dev, and Claude gives it to you. TTL is how long the old one sticks around, so pick the shortest. Tap **Save**.
## Forward the address without www
Then it opens either way. Still on DNS: **Forwarding**, **Add Forwarding**, the one for the domain.
## Pick https and Permanent
Pick **https://**, type `www.theirname.com`, pick **Permanent (301)**. That means for good. No masking. Tap **Save**. It may ask for a code. That goes to the owner.
## Turn on Auto-renew
Then it doesn't run out and take the website down. Go back out to the address. It has to be on their card.
## Tell Claude "done"
Claude checks the page and that their email settings didn't move. It usually works within an hour, but can take two days.
## Get the second half
It's due the day it's live. Their plan starts 30 days later, so text them that day.
