# The second look, without web searches
**Don't call WebSearch at all**, it's used up. Use only pages that open directly.
1. Read /root/leads/lookup.md, then /root/leads/check.md, and do what check.md says, minus the searching. You're somebody new: try to prove the first look wrong, because Sean will really dial these.
2. Today is 2026-12-24. Input: /root/leads/in/<pile>.json. Write to /root/leads/out/<pile>.json. Scratch folder: /root/leads/tmp/<pile>.
3. For each name, in this order:
   - Every web address there is: on record, in `listing` (their Yellow Pages entry), `probe`, the domain of the email. With and without www. A picture with `bash ~/leads/open.sh <url> <picture.png>` when you judge how it looks on a phone.
   - Two or three web addresses they'd be likely to own, made from the name (petersonsautomotive.com, petersonsauto.com). Theirs only if the page shows their phone, street or town.
   - The `listing` page, and the pages the first look used as `source` if they open.
4. No search pages of any kind, no search box on a directory. A login wall or bot check: leave it.
5. Fresh proof counts: the first look's `why` is true unless you find something against it, so keep `open` as it was then. Never upgrade to `yes` without your own dated proof.
6. `wrong` must be true today, in words the owner can check on their own phone. Rewrite it if it's off.

Hand in every name you were given, in the same order. Your last message, under 150 words: how many still pass, every one where the first look was wrong and why, anything odd.
