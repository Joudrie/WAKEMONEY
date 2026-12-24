# Web addresses and Cloudflare: what we know, and where it says so
Everything here was read on the companies' own pages on **2026-12-24**. Buttons move. If a screen looks different, believe the screen, ask Sean for a picture, and fix this page.

`www` goes to our site with a CNAME record. The plain address (`theirname.com`) gets forwarded to `www`. Everything else stays as it is.

The buttons `live.mjs` hands out are in `engine/live-where.mjs`. Change them there, and in `work/1-going-live.md`.

## Before anybody changes anything
`up live` saves every setting the public can see in `live.json` under `before`: who keeps the settings, www, the plain address, MX, TXT, SPF, DMARC, the usual mail names and DKIM keys, CAA. Every `next` looks again (`after`) and says CAREFUL with the rows to put back when something changed that isn't www or the plain address. **It can't list rows with unusual names,** so Sean's picture of the whole page is still the first step.

**A row that's gone can still look fine.** Public lists remember an answer for as long as its TTL says. So `live.mjs` first asks the company's own nameserver (port 53). Claude's computer can't do that: tried on 2026-12-24, port 53 is closed there. Then it asks the public lists, says how long they can remember, and wants another look an hour later and the next day. "I couldn't look" means nobody answered. It's never a yes.

**The settings can be somewhere else than where the address was bought.** Change them where they're kept. Turning on forwarding at GoDaddy when they're kept elsewhere [moves all of them to GoDaddy](https://www.godaddy.com/help/forward-my-godaddy-domain-12123), and their email could stop.

**Email that hangs on the plain address.** With old hosting, MX often points at `theirname.com` itself, or at `mail.theirname.com` on the same computer, or `mail` is a CNAME to it. Or the owner opens it at `theirname.com/webmail`, or in an app that's set to `theirname.com`. Only the owner knows that, so `up live` asks (`opens` in live.json). Forwarding the plain address then kills the email. `live.mjs` sees that and only changes www. Leave it that way. Somebody forwards it anyway? It says CAREFUL and which row to put back. They also can't cancel the old hosting. `www.theirname.com/webmail` goes away either way: first the owner asks their email company for another way in. Never make one up.

**Kept at Cloudflare, in somebody else's account:** we don't know how that behaves with our project. Send the change to whoever has that account, and look at the result.

## Company by company
| | www | The plain address | Watch out |
|---|---|---|---|
| **GoDaddy** | [Edit the www row](https://www.godaddy.com/help/edit-a-cname-record-19237), or [Add New Record](https://www.godaddy.com/help/add-a-cname-record-19236) | [Forwarding](https://www.godaddy.com/help/forward-my-godaddy-domain-12123), Domain, https://, Permanent (301), no masking | It replaces the @ A record and locks it. That's right. The code goes to the owner. An hour, up to 48 |
| **Porkbun** | [DNS under the address](https://kb.porkbun.com/article/231-how-to-add-dns-records-on-porkbun), Add Record | [Details, pencil next to URL Forwarding](https://kb.porkbun.com/article/39-how-to-forward-a-domain-url) | An error means old rows are in the way, mostly `pixie.porkbun.com`. One of those is named `*` and answers for every name |
| **Namecheap** | [Domain List, Manage, Advanced DNS](https://www.namecheap.com/support/knowledgebase/article.aspx/9646/2237/how-to-create-a-cname-record-for-your-domain/) | [URL Redirect Record, host @](https://www.namecheap.com/support/knowledgebase/article.aspx/385/2237/how-to-set-up-a-url-redirect-for-a-domain/) | Two rows for the same host fight. Its forward has no lock: `https://theirname.com` without www won't open |
| **Squarespace** (Google Domains moved here) | [Delete Squarespace Defaults, then Custom Records](https://support.squarespace.com/hc/en-us/articles/215744668-Point-a-Squarespace-domain-to-another-site) | [Website, Domain Forwarding Rules](https://support.squarespace.com/hc/en-us/articles/214767107-Forward-a-domain-to-another-URL) | Asks for the password again. Type the address without https://. A day or two. [Every row has a red trash can](https://support.squarespace.com/hc/en-us/articles/360002101888), and [so does the email part](https://support.squarespace.com/hc/en-us/articles/205812348). "Unable to save this domain forwarding rule" means the plain address still has a row of its own: A, AAAA, ALIAS or CNAME. While it forwards, the rows can't be edited, so for `undo` the forwarding goes first |
| **Wix** | [Manage DNS Records, edit the www row](https://support.wix.com/en/article/connecting-a-wix-domain-to-an-external-site) | No way found | [Another page of theirs](https://support.wix.com/en/article/managing-dns-records-in-your-wix-account) says www is kept for Wix sites and can show "Hostname already in use". So edit the row, don't add one. An address only *connected* to Wix can have its settings at the company that sold it: believe `who` |
| **Network Solutions** | [Domains, Manage, DNS tab](https://www.networksolutions.com/help/article/manage-dns-adns-records) | [Costs extra](https://www.networksolutions.com/help/article/secure-domain-forwarding): $19.49 the first year, then $29.99 | Up to two hours. Their pages refuse scripts, so read them with WebFetch |

For the last two: www now, so it's live today. Later the owner [moves the address to Porkbun](https://kb.porkbun.com/article/89-how-to-transfer-a-domain-to-porkbun-with-no-downtime) (`move`), and the plain address works too. Not within 60 days of buying it. Wix [wants its own steps](https://support.wix.com/en/article/transferring-your-wix-domain-away-from-wix-2477749), and the email rows have to be made again.

The owner can let Sean in without giving a password: [GoDaddy's delegate access](https://www.godaddy.com/help/invite-a-delegate-to-access-my-godaddy-account-12376), which runs out in 2 to 3 days if nobody accepts, and [Squarespace's Domain manager](https://support.squarespace.com/hc/en-us/articles/25974568684557).

## Getting back in
What to tap is in `live-where.mjs` under `lost`. Only GoDaddy says how long the hard way takes: [48 hours](https://www.godaddy.com/help/regain-access-to-my-account-when-i-do-not-have-access-to-the-original-account-email-address-43013). [Namecheap](https://www.namecheap.com/support/knowledgebase/article.aspx/299/44/i-forgot-the-password-username-to-my-namecheap-account-what-should-i-do-now/), [Squarespace](https://support.squarespace.com/hc/en-us/articles/360055624872-Recover-your-account-email-address), [Porkbun](https://kb.porkbun.com/article/42-how-to-reset-your-password-at-porkbun-com), [Wix](https://support.wix.com/en/article/unable-to-log-in-to-your-wix-account) and [Network Solutions](https://www.networksolutions.com/help/article/ns-request-a-domain-registrant-email-update) don't. It has to come from the owner. Never do it for them.

## When it runs out, and the email to confirm
- **Runs out:** every company has to [write about a month and about a week before](https://www.icann.org/resources/pages/domain-name-renewal-expiration-faqs-2018-12-07-en). At GoDaddy the website and email [stop 5 days after](https://www.godaddy.com/help/standard-domain-expiration-timeline-609), at Porkbun [after about 10](https://kb.porkbun.com/article/37-what-happens-after-a-domain-expires).
- **The email to confirm:** no answer for 15 days, and the company [has to switch the address off or cancel it](https://www.icann.org/resources/pages/registration-data-accurate-2023-11-02-en). That's the rule for all of them. We found no page of Porkbun's own about it.
- **The license at Porkbun:** [some new accounts](https://kb.porkbun.com/article/225-why-porkbun-id-verification) get checked by a company called Veriff. Porkbun deletes it after 15 days.

## What an address costs
Porkbun: [$11.81 a year for a .com](https://porkbun.com/tld/com), same to renew, going up [about 7% a year until 2030](https://kb.porkbun.com/article/201-why-did-com-prices-go-up-and-how-high-will-they-go). Network Solutions: [$9.99 to $11.99, then $34.99](https://www.networksolutions.com/domains). GoDaddy, Namecheap and Wix: we couldn't read their prices.

## A page won't open
| You see | It means | Do |
|---|---|---|
| Error 522 | www points at us, but Cloudflare doesn't have the address on the project ([it says so here](https://developers.cloudflare.com/pages/configuration/custom-domains/)) | Custom domains, Set up a custom domain, www |
| Error 404 | the address is right, but there's no website behind it | Custom domains: www has to say Active. Deployments: the newest website has to be in Production |
| "Not secure" or a lock error | the lock (certificate) isn't ready, or a CAA record blocks it | Wait an hour. Then look at CAA: it has to allow letsencrypt.org, pki.goog or ssl.com ([the list](https://developers.cloudflare.com/pages/configuration/custom-domains/#caa-records)) |
| The old website | the change hasn't reached that phone yet | Another phone, off the wifi. Up to 48 hours |
| Email stopped | an MX or TXT row changed, or the settings moved to another company | `undo` names the rows to put back, right away. The website can stay. Still no email: `undo` again, for all of it. Everything else waits |
| It went off by itself | the web address ran out | `status` says until when it's paid. The owner renews it |

## Cloudflare
- **Pages, not Workers.** Cloudflare now [points new sites to Workers](https://developers.cloudflare.com/pages/). But Workers [can't use an address whose settings stay at GoDaddy](https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/#compatibility-matrix), and Pages can. With Workers we'd have to move every owner's settings, email too. Pages has no end date on their site. If they ever announce one, this is what has to change.
- **The plain address can't go straight to Pages** unless all its settings [move to Cloudflare](https://developers.cloudflare.com/pages/configuration/custom-domains/#add-a-custom-apex-domain). That's why it's forwarded.
- **Upload:** [a zip or a folder, 1,000 files by hand, 20,000 with wrangler, 25 MB each](https://developers.cloudflare.com/pages/get-started/direct-upload/). A project started by upload can't be switched to GitHub later.
- **Going back:** [any earlier production upload, in one tap](https://developers.cloudflare.com/pages/configuration/rollbacks/). They keep [the newest 100, and anything under 30 days](https://developers.cloudflare.com/pages/platform/limits/#deployments).
- **Free plan:** [100 websites per account, practice ones too, and "not routinely increased"](https://developers.cloudflare.com/pages/platform/limits/#projects) (their page is from November 28, 2026). 100 addresses each. [No charge per visitor](https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/) for plain files. A new account can only make a few projects in its first 48 hours.
- **Businesses on the free plan:** nothing in [their terms](https://www.cloudflare.com/terms/) forbids it, and their [plans page](https://www.cloudflare.com/plans/) only describes Free as "for personal or hobby projects that aren't business-critical". What the terms do forbid: selling access to Cloudflare, signing up for somebody else, getting around a usage limit (so no second free account to get past 100), taking card numbers on a free site, and health records. So Sean sells a website, never "hosting", and the owner opens their own account.
- **The name in front of .pages.dev:** the [terms](https://www.cloudflare.com/service-specific-terms-developer-platform/) forbid "names of other businesses" there and say they can close the account for it. So we use town, kind and a number, like `saugus-garage-4821`. The owner's customers never see it.
- **Google and the practice link:** the build's `_headers` file [tells Google to stay away from pages.dev](https://developers.cloudflare.com/pages/configuration/headers/). `practice` checks it.
- **Old uploads stay open** at long links like `ab12cd34.saugus-garage-4821.pages.dev`, also when the site is off. Never send anybody one of those.
- **Moving a project to another account:** their pages don't describe a way. Handing over means uploading it again in the owner's account.
- **The key:** an [account API token](https://developers.cloudflare.com/fundamentals/api/get-started/account-owned-tokens/) with one permission, [Cloudflare Pages: Edit](https://developers.cloudflare.com/pages/configuration/api/). That's enough for uploads, addresses and going back. `clean` uses it to delete one website, after showing what it will do. It can also delete every website in the account, and it can't touch the owner's web address.
- **Videos:** Pages [sends a file whole](https://developers.cloudflare.com/pages/configuration/serving-pages/#behavior) when a phone asks for a part. Safari [needs parts to play a video](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/#range-requests).
