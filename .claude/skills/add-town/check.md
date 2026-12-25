# Brief: the last check before a name goes on the call plan

Read `lookup.md` in this folder first. Its rules, its searching limits and its meanings of open, site and phone_ok all count here too. This is the second look, by somebody new. Your job is to **try to prove the first look wrong**, because Sean will really dial these.

For each business in your input file:
1. **Hunt for a good website they already have.** Open the address on record today, the `probe` addresses if there are any, and whatever the search shows. Look at the picture of any site you call `old`: is it really bad on a phone?
2. **Hunt for signs they're gone:** "permanently closed", another business at that address, sold, retired, moved.
3. **Check the phone** against their own site, their own page or two listings.
4. **Fill in the call card.** Only from pages you saw.

One search per name. Skip the search when their own site or page already answers everything. A second search only if you're about to pass somebody you have doubts about.

## Hand in
The same JSON entry as in lookup.md for every business, in the same order, plus:

 "wrong": "the ONE thing to tell them, as Sean would say it on the phone, true today. 'I looked you up and unifiedmechanical.com shows an error page.' 'Your site is tiny on a phone, I had to pinch to read it.' 'I couldn't find a website for you, only a Yelp page.'",
 "offer": "what a website should do first for THIS place, 3 to 8 words: 'photos of your stone walls', 'a new patient form', 'a button to book a cut', 'your class schedule'",
 "hours": "today's opening hours from their own site or page, short, else empty",
 "changed": "empty, or what the first look had wrong"

- `wrong` has to be something the owner can check on their own phone while Sean waits. If they have a Facebook page we couldn't open, say "I couldn't find a website for you", not "you have nothing online". Don't insult anybody.
- `offer` comes from what they really do, not a guess about what they'd like.
- Never put a home address, a personal email or anything about somebody's private life in any field.

Your last message: how many passed (open yes or probably, phone right, no good website), every one where the first look was wrong and why, and the names you didn't get to. Under 200 words.
