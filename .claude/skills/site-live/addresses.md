# Web addresses and Cloudflare: what we know, and where it says so
Everything here was read on the companies' own pages on **2026-12-24**. Buttons move. If a screen looks different, believe the screen, ask Sean for a picture, and fix this page.

`www` goes to our site with a CNAME record. The plain address (`theirname.com`) gets forwarded to `www`. Everything else stays as it is.

## Before anybody changes anything
`node engine/live.mjs status` shows where the settings are kept, where www goes now, and their email (MX). `up live` saves all of it in `live.json` under `before`, so it can be put back. Sean takes a picture too.

**The settings can be somewhere else than where the address was bought.** Then stop:
- Change www and the forward where the settings are, not where it was bought.
- Turning on forwarding at GoDaddy when the settings are elsewhere [moves all of them to GoDaddy](https://www.godaddy.com/help/forward-my-godaddy-domain-12123). Their email could stop.
- Kept at Wix, an old web person or a hosting company: the owner calls them and asks for the two changes, or asks who can log in.

## Company by company
| | www (CNAME) | The plain address (forward) | Watch out |
|---|---|---|---|
| **GoDaddy** | Domain Portfolio, the address, DNS. [Edit the www row](https://www.godaddy.com/help/edit-a-cname-record-19237), or [Add New Record](https://www.godaddy.com/help/add-a-cname-record-19236) | [DNS, Forwarding, Add Forwarding](https://www.godaddy.com/help/forward-my-godaddy-domain-12123), Domain, https://, Permanent (301), no masking | It replaces the @ A record and locks it. That's right. It can ask for a code: the owner gets it. An hour, up to 48 |
| **Porkbun** | [DNS under the address](https://kb.porkbun.com/article/231-how-to-add-dns-records-on-porkbun), Add Record, CNAME, host www | [Details, pencil next to URL Forwarding](https://kb.porkbun.com/article/39-how-to-forward-a-domain-url), hostname empty, advanced: 301, include the path | An error there means old rows are in the way, mostly `pixie.porkbun.com`. Take those out first |
| **Namecheap** | [Domain List, Manage, Advanced DNS](https://www.namecheap.com/support/knowledgebase/article.aspx/9646/2237/how-to-create-a-cname-record-for-your-domain/), Add New Record, CNAME, www | [Same place](https://www.namecheap.com/support/knowledgebase/article.aspx/385/2237/how-to-set-up-a-url-redirect-for-a-domain/): URL Redirect Record, host @, Permanent (301) | Two rows for the same host fight, so take the old one out. Its forward has no lock: `https://theirname.com` without www won't open. Print it with www |
| **Squarespace** (Google Domains moved here) | [DNS](https://support.squarespace.com/hc/en-us/articles/215744668-Point-a-Squarespace-domain-to-another-site), delete Squarespace Defaults, Custom Records, CNAME, www | [Website, Domain Forwarding Rules, Add rule](https://support.squarespace.com/hc/en-us/articles/214767107-Forward-a-domain-to-another-URL), @, 301, Maintain paths | Type the address without https://. A day or two |

The owner can let Sean in without giving a password: [GoDaddy's delegate access](https://www.godaddy.com/help/invite-a-delegate-to-access-my-godaddy-account-12376). Sean needs a free GoDaddy account for it, and the invite runs out in 2 to 3 days.

## A page won't open
| You see | It means | Do |
|---|---|---|
| Error 522 | www points at us, but Cloudflare doesn't have the address on the project ([it says so here](https://developers.cloudflare.com/pages/configuration/custom-domains/)) | Custom domains, Set up a custom domain, www |
| "Not secure" or a lock error | the lock (certificate) isn't ready, or a CAA record blocks it | Wait an hour. Then look at CAA: it has to allow letsencrypt.org, pki.goog or ssl.com ([the list](https://developers.cloudflare.com/pages/configuration/custom-domains/#caa-records)) |
| The old website | the change hasn't reached that phone yet | Another phone, off the wifi. Up to 48 hours |
| Email stopped | an MX or TXT row changed, or the settings moved to another company | Put back what `live.json` has under `before`, right away. Everything else waits |
| It went off by itself | the web address ran out | `status` says until when it's paid. The owner renews it |

## Cloudflare
- **Pages, not Workers.** Cloudflare now [points new sites to Workers](https://developers.cloudflare.com/pages/). But Workers [can't use an address whose settings stay at GoDaddy](https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/#compatibility-matrix), and Pages can. With Workers we'd have to move every owner's settings, email too. Pages has no end date on their site. If they ever announce one, this is what has to change.
- **The plain address can't go straight to Pages** unless all its settings [move to Cloudflare](https://developers.cloudflare.com/pages/configuration/custom-domains/#add-a-custom-apex-domain). That's why it's forwarded.
- **Upload:** [a zip or a folder, 1,000 files by hand, 20,000 with wrangler, 25 MB each](https://developers.cloudflare.com/pages/get-started/direct-upload/). A project started by upload can't be switched to GitHub later.
- **Going back:** [any earlier production upload, in one tap](https://developers.cloudflare.com/pages/configuration/rollbacks/). They keep [the newest 100, and anything under 30 days](https://developers.cloudflare.com/pages/platform/limits/#deployments).
- **Free plan:** [100 websites per account, 100 addresses each](https://developers.cloudflare.com/pages/platform/limits/). [No charge per visitor](https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/) for plain files. A new account can only make a few projects in its first 48 hours.
- **Businesses on the free plan:** nothing in [their terms](https://www.cloudflare.com/terms/) forbids it, and their [plans page](https://www.cloudflare.com/plans/) only describes Free as "for personal or hobby projects that aren't business-critical". What the terms do forbid: selling access to Cloudflare, signing up for somebody else, taking card numbers on a free site, and health records. So Sean sells a website, never "hosting", and the owner opens their own account.
- **The name in front of .pages.dev:** the [terms](https://www.cloudflare.com/service-specific-terms-developer-platform/) forbid "names of other businesses" there and say they can close the account for it. So we use town, kind and a number, like `saugus-garage-4821`. The owner's customers never see it.
- **Google and the practice link:** the build's `_headers` file [tells Google to stay away from pages.dev](https://developers.cloudflare.com/pages/configuration/headers/). `practice` checks it.
- **Old uploads stay open** at long links like `ab12cd34.saugus-garage-4821.pages.dev`, also when the site is off. Never send anybody one of those.
- **Moving a project to another account:** their pages don't describe a way. Handing over means uploading it again in the owner's account.
- **The key:** an [account API token](https://developers.cloudflare.com/fundamentals/api/get-started/account-owned-tokens/) with one permission, [Cloudflare Pages: Edit](https://developers.cloudflare.com/pages/configuration/api/). That's enough for uploads, addresses and going back. It can also delete every website in the account, and it can't touch the owner's web address.
- **Videos:** Pages [sends a file whole](https://developers.cloudflare.com/pages/configuration/serving-pages/#behavior) when a phone asks for a part. Safari [needs parts to play a video](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/#range-requests).
