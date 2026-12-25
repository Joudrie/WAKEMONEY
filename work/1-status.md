# Chat 1 status
**Goal:** pasted answers to a finished website in under an hour, 10 out of 10. **Ready to use by Tuesday, January 5, 2027.**

## Where it stands (night of Dec 24, 2026)
- **Done:** the question sheet (online at docs/questions/), the maker with Chat 5’s five frozen styles, the check, what each kind of business needs, the Massachusetts rules for what has to be on a website, ready-made 3D things, booking pages.
- **Done:** the going-live guide (`work/1-going-live.md`). Fresh readers tried it until the last one said yes, alone with an owner, for four made-up owners. Nobody has seen a real Cloudflare screen yet: the practice run by January 2 does that.
- **Done:** online ordering. Three answers in the sheet: just show the menu, order by text or call, orders right into their own system.
- **Done:** seasonal looks. Nine of them, one switch, they put themselves back. 100 sites: 2 minutes for one look, 6 for a whole year, and nothing on the sites changed when they went off.
- **Stopped here on purpose, December 25** (Sean asked, to save the weekly allowance). Everything in `tools/maker/` builds and its tests are green. Start at **Pick up here**.

## Pick up here
Paste in a new chat: *Get branch claude/upbeat-goodall-63s6mj. Read chats/0-rules.md (on claude/keen-mayer-lpr33q) and work/1-status.md, then go on at “Pick up here”.*

0. Merge `main` into the branch first (it had 104 newer commits on December 25 and merged without a clash in a dry run).
1. **The front page they said yes to has to be the first screen.** The biggest thing left, because that’s how Sean sells: about 80 places have a front page. Today `new.sh --front` keeps the piece, colors and words but opens with the style’s own first screen, and the judge asked “where’d my big train go?” (7 of 10). Nothing built yet. The plan: `work/1-unfinished/engine/front-page-home.txt`. Try it on the barber first, then all of them.
2. **Put in the written but unused repairs:** `git apply work/1-unfinished/engine/batch5.patch`, then every test. It wasn’t tried in a browser after today’s other changes.
3. **Dance school’s class schedule:** the builder’s own is better than the maker’s (age picked by itself when only one fits, “Closed this week” once, shorter rows). It’s in `work/1-unfinished/dance-school/parts` and `client`.
4. **Look at what’s new and wasn’t looked at yet**, in all five styles: “First class: Free” as the first row, the second-kid line on the form’s page, “Drop in” as plain words, two lines above the buttons, the gold button in classic’s dark hours box, “Book with Rory”, one-line rows. They have no tests of their own.
5. **Dentist’s last list (8 of 10):** “Ask us” by night guards opens an email box and should call; tab icon says K, not K&R; “first visit $149” opens the wrong spot on the page; on 320 wide the name prints over “Home” in the open menu; “Nervous?” is jammed under the heading on Hours.
6. **Looks still bad:** lawyer in bold has the first button too low at 1280x720; barber in photo has a heading over its menu box at 360; photo without 3D shows the piece’s still picture tiny.
7. **Then build again, 3 at a time,** new builders each time: landscaper, nail salon, pizza, contractor, groomer, electrician, body shop, lawyer, and two who were never built: real estate (11) and home daycare (12). Build, a minute of owner’s eyes (`owner.md`), fix, judge. Aim: 9 of 10, under 15 minutes, nothing broken.
8. `season.test.mjs` was only run for classic and clean with today’s maker: run the rest.
9. **Sheet:** “Try a class” (without “free”) and a lawyer’s “Free consultation” with online booking off still point at a booking page that isn’t there.
10. `SITE.md` is full (25,597 of 25,600): cut something before adding. Missing in it: `client/<name>.js` only counts with a `parts/<name>.mjs`, and `people[].book`.

**For the command chat:** the question sheet changed (`tools/maker/sheet/index.html`, the online copy is `docs/questions/index.html`). `known.json` and `sw.js` didn’t.

## Test sites, round 1
Real times, start to finish, from the clock in each folder. The judge plays the owner.

| Owner | Style | Minutes | Judge | What was wrong |
|---|---|---|---|---|
| Lawyer | classic | 8 | 8 of 10, small fixes first | Name ran out of its frame on big screens, phone menu crooked, “what I don’t take” was too low |
| Body shop | bold | 9 | 7 of 10, fix first | Said “closed” and “come till 6” on one page, “no oil changes” was too low, photos were hard to send |
| Nail salon | warm, with a moving piece | 15 | 7 of 10, fix first | Prices in cursive are hard to read, “door on the left” wasn’t on the first screen, sign said open on Christmas |
| Dance studio | clean, with a moving piece | 17 | 7 of 10, fix first | Every time and age right. On a phone, tapping Jazz said “nothing that day”; teachers filled in where she never said one |
| Pizza and subs | warm, with a moving piece | 19 | 8 of 10, fix first | All 69 dishes and 107 prices right. The front said “Pepperoni $11” without saying it’s a small one |
| Electrician | clean | 12 | 7 of 10, fix first | Said “we” for a one-person business, the text button on a computer gave a blank note |
| Landscaper | bold | 16 | 7 of 10, fix first | No phone number on the first phone screen, and the form had “Mowing” picked already for everybody |
| Dentist | classic, with a moving piece | 20 | 8 of 10, small fixes first | Told people with a toothache to call while the office was closed, and “open” while the phones were off for lunch |

Every fault goes into the maker or the check, so the next site can’t have it. Then everybody gets built again.

## Test sites, round 2 (from scratch again, new builders, after the fixes)
| Owner | Style | Minutes | Round 1 | Judge | What was wrong |
|---|---|---|---|---|---|
| Dog groomer | warm | 5 | – | 7 of 10, fix first | “Open until 4” when drop off ends at 9:30, their own dog wasn’t named, price board broke on the smallest phone |
| Body shop | bold | 6 | 9 min, 7 of 10 | 7.5 of 10, fix first | A blurry picture shown big that looked like a mechanic’s, “text us about your car” for an owner who’s sick of texts |
| Contractor | classic | 9 | – | 6.5 of 10, fix first | The tile photo hung sideways on the front page, and the first screen said what they don’t do before what they do |
| Lawyer | classic | 8½ | 8 min, 8 of 10 | 8 of 10, small fixes first | Tapping the email address opened an empty message box, the one thing a lawyer doesn’t want |
| Electrician | bold | 9 (4 of it waiting for a browser) | 12 min, 7 of 10 | 8 of 10, small fixes first | “Panels” looked like a button and did nothing, phone numbers didn’t line up on a computer, $95 just under the first phone screen |

## Test sites, round 3 (from scratch, new builders, Chat 5’s frozen styles)
“Waiting” is time in line for a browser while others were building on the same computer. A real chat works alone.

| Owner | Style | Minutes | Waiting | Judge | What was wrong |
|---|---|---|---|---|---|
| Landscaper | bold | 9 | 0 | 8 of 10, small fixes first | The plow bar opened the form without plowing picked, a cemented tower under “no cement” |
| Dentist | classic, with a moving piece | 9 | 0 | 7.5 of 10, fix first | “Do you take my insurance?” wasn’t on the first phone screen, rows that looked like buttons, one partner called owner and the other not |
| Dance studio | clean, with a moving piece | 14½ | ½ | 7 of 10, fix first | “Try a free class” wasn’t on the first phone screen, the round logo was cut flat, “Closed” was the biggest word |
| Nail salon | bold, with a moving piece | 16 | 5 | 8 of 10, small fixes first | A grainy photo shown big, the picture that comes with a texted link looked like another shop, no button to the rest of the pictures |
| Pizza and subs | warm, with a moving piece | 18 | 5 | 8 of 10, small fixes first | All 107 prices right. Named DoorDash though they want nothing to do with it, the catering form took a Monday, no prices on the menu’s first screen |
| Contractor | classic | 9 | 3 | 8 of 10, small fixes first | A ceiling picture turned sideways and called a basement, a button named “Pictures” that opened a form |
| Electrician | bold, no pictures, so it drew ten | 9 | 2½ | 8.5 of 10, **show it** | “$95” on the first screen without “comes off the job”, job tiles that looked like buttons |
| Dog groomer | warm | 11 | 2 | 8 of 10, small fixes first | The word “After” sat on the dog’s face, the phone number stood where “Book online” should |
| Body shop | bold | 8 | 1½ | 8.5 of 10, **show it** | The form took only one kind of damage, “Closed Saturday by appointment” read wrong, few pictures |
| Lawyer | classic | 10 | 2 | 8.5 of 10, one thing first | On a sideways iPad the name broke onto four lines, the price page ended without a button, “I don’t charge for the travel” said only once |
| Barber, grown from the front page they said yes to | its own | 15 | 4 | 7 of 10, fix first | Still their shop, but the whistle’s cloud was cut off, the ride got lost, the call button ran off phones 360 wide and smaller |

**Changing a finished site:** a fresh chat did five changes from one text message (price, closed days, a new line, Christmas look, a photo off) in under 6 minutes, 0 bad.

## Test sites, round 4 (new: a helper looks as the owner for a minute, then the builder fixes)
| Owner | Style | Minutes | Waiting | Judge | What was wrong |
|---|---|---|---|---|---|
| Dentist | classic, with a moving piece | 12, and 6 more for the owner’s-eyes list | 3 to 4 | 8 of 10, small fixes first (was 7.5) | “Ask us” opened an email box, the $149 link landed on the wrong spot, tab icon without the second dentist |
| Dance studio | clean, with a moving piece | 21, and 7 more for the owner’s-eyes list | 6 | no grade: the judge was stopped early and only read it | No wrong facts found. A teacher named on all 15 classes, she only named three |
| Barber, grown from the front page they said yes to | warm | 12 | 2 | 7 of 10, fix first | Facts and parts “a 9”, but the big train went into a small window: not the page they said yes to |

So round 4 isn’t there yet: no 9, and two of three over 15 minutes with the fixes counted.

## Orders from the command chat (written down in chats/orders.md on the shared branch)
- The website is the sundae, the moving piece is the cherry: one yes or no at the very end, and the site is finished without it.
- Website and photos $800 first, just the website $700, the works $950, more than one place from $1,000. No lowest price anywhere in this repo.
- Extras and plans in the sheet as yes or no, the fix-it plan already picked.
- Seasonal looks: one switch, puts itself back, quick enough for 100 sites in one sitting.
- Going live is Sean’s biggest worry: `site-live` does all a computer can, the guide is short steps for somebody who has never done it, and there’s a free practice run before January 5.
- Cloudflare’s free account holds 100 projects: count them, warn at 80, say what comes after.

## Decided
- Every customer is a folder of its own with a copy of the maker in it. Nothing about them comes in this repo. The format is `tools/maker/SITE.md`: one `site.json`, plain data.
- Facts, working parts and look are kept apart. Changing the style is one word.
- If the place has a front page already and the owner liked it, `new.sh --front <slug>` brings its piece, colors and words along.
- Buttons go to what the owner already uses. With nothing in place, “book”, “quote” and “order” write the text message for the customer. That’s free, needs no account and works from day one.
- When an owner says two different things, the site shows the safe one and we ask.

## Learned
- The page they said yes to is the promise. Better parts don’t make up for losing it.
- The builder stops seeing their own site. A helper who only looks as the owner, for a minute or two, found five things on the dentist’s; the builder’s own look had missed four of them.
- Real shops’ practice answers stay out of this repo, also made-up ones. The barber’s aren’t here: write new ones in a folder outside.
- Owners care most about two lines: what people like best about them, and what they’re sick of explaining. Both belong on the first phone screen.
- A check on one phone and one computer isn’t enough. It tries nine screen sizes now.
