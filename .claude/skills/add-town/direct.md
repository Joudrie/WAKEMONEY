# Your job, without web searches
Web searches ran out, so this round uses only pages that open directly. **Don't call WebSearch at all.**
1. Read /root/leads/lookup.md all the way through. Its meanings, rules and hand-in form count here, except the search part.
2. Then the "Hand in" part of /root/leads/check.md: add its four extra fields (wrong, offer, hours, changed) for every business you pass: open yes or probably, a confirmed phone, no good website. Leave them empty for the rest.
3. Today is 2026-12-24. Input: /root/leads/in/<pile>.json. Write to /root/leads/out/<pile>.json. Scratch folder: /root/leads/tmp/<pile>.

## What you have for each name
- Our record (name, address, phone, website on record, email). An email at their own domain is a clue to their website.
- `listing`, when there is one: their Yellow Pages entry, with phone, address, website, years in business. `page` is its address, which opens with curl and often shows hours, a website and other phones.
- `hint`, when there is one: what somebody already found by opening pages. Start from it, but check it again before you hand it in.
- `probe`, when there is one: a guessed website that loads. Check it's really theirs (same phone, street or town).

## Where to look, in this order
1. Every website address you have: on record, in the listing, the probe, the email's domain. With and without www, https and http. Use `bash ~/leads/open.sh <url> <picture.png>` when you have to judge how it looks on a phone.
2. The listing's `page`.
3. A booking or Facebook page only if its address is already on the record. A login wall or bot check: leave it.
No search pages of any kind: no Google, Bing, DuckDuckGo, no search box on a directory.

## Deciding
- **probably**: our record and a listing agree on phone and address, and nothing speaks against it. Or their own site is up and shows that address and phone.
- **yes**: only with something dated in the last 12 months.
- **unsure**: something speaks against it (another business on that phone or address, a dead number, a closed note).
- A listing with no website and nothing found: `site` is `none`, and `wrong` is "I couldn't find a website for you, only directory listings."
- **No listing, no website that opens, nothing to go on: LEAVE IT OUT of the file** and put its ID in your last message under "not reached". Don't write "unsure" just because nobody could search.

Your last message, under 120 words: how many passed, how many written, the IDs not reached, anything odd.
