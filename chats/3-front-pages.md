# Chat 3: front pages for the best places in the other towns
**Your folders:** `tools/fronts/`, `tools/shop/`, `.claude/skills/front-page/`, `work/fronts/`, `work/3-*`

**Read `chats/orders.md` first.** Sean changed what a front page is: a real, practical home page, with a small moving piece as the extra on top.

**The goal:** "I already made your front page" works in every town, not only Wakefield.

80 exist, all made for Wakefield. The 27 below are green, open as far as we could check, and have none.

## Start
Clone the public repo `joudrie/joudrie.github.io` next to this one, then `bash tools/shop/setup.sh`. Read `tools/shop/BUILD.md` and `tools/shop/FACTS.md` all the way through, and look at `tools/shop/kit/bar.jpg`. That's how good they have to be.

## Then, for each place
1. **Facts and pictures** with FACTS.md. If it turns out closed, or it has a good website now, skip it and write that in `work/fronts/skipped.md`.
2. **The page** with BUILD.md. Each builder agent gets its own workshop and two or three places. Set `town`.
   - A proper website home page first: top bar, what they do, the main buttons, menu or services, photos, hours, how to find them.
   - The moving piece is a small extra. Reuse one we have when it fits.
   - Their own logo, sign, photos and prices whenever they're online. No faces, no kids, no readable plates, nothing from reviewers.
   - The buttons that kind of owner asks about first. They don't have to work.
   - The phone matters most.
3. **A second agent looks at it as the owner.** Boring, unclear or cheap goes back.
4. **Tests** at 0 bad, then the preview pictures and the 10 second clip.

Save `preview.jpg`, `look.webp` and `clip.mp4` in `work/fronts/<slug>/`, plus `work/fronts/cards.json` with what the Leads card needs. The command chat puts them online.

20 great ones beat 40 okay ones.

**Then make it one line.** A skill, `front-page`: Sean types "front page for Love Joy Nails in Saugus" in any chat and gets one.

## The list, best first
| Business | Town | Type | ID |
|---|---|---|---|
| Ultraflex Gym | Saugus | Classes, gym, dance | Sau-354 |
| Bruhm's Tire and Services | Saugus | Garage, body shop | Sau-77 |
| Adam's Complete Landscaping Masonry Tree Service | Saugus | Painter, yard, cleaning, home help | Sau-907 |
| Walt Curran and Sons Automotive | Stoneham | Garage, body shop | Sto-804 |
| Halcon carpentry Inc | Saugus | Remodeler, builder | Sau-739 |
| Keane's Auto Body | Woburn | Garage, body shop | Wob-50 |
| Law Offices of Joshua N. Garick | Reading | Lawyer | Rea-604 |
| Teachable Moments Preschool | Melrose | Daycare, preschool | Mel-376 |
| Apex Remodeling Inc | Saugus | Remodeler, builder | Sau-657 |
| Love Joy Nails | Saugus | Hair, nails, barber, spa | Sau-983 |
| Hinchey Brothers Plumbing Inc | Melrose | Plumber, electrician, heating, roofer | Mel-333 |
| Adams Kitchens Inc | Stoneham | Remodeler, builder | Sto-549 |
| Safari Landscaping | Melrose | Painter, yard, cleaning, home help | Mel-602 |
| Doughty & Sons, Inc. | Woburn | Plumber, electrician, heating, roofer | Wob-1720 |
| The Beauty Bar | Reading | Hair, nails, barber, spa | Rea-172 |
| Puddle Duck Daycare | Woburn | Daycare, preschool | Wob-153 |
| Woburn Electrical School | Woburn | Classes, gym, dance | Wob-614 |
| Today's Fitness Center | Woburn | Classes, gym, dance | Wob-704 |
| A & Al Landscaping | Woburn | Painter, yard, cleaning, home help | Wob-2268 |
| The Purpose School | Stoneham | Daycare, preschool | Sto-625 |
| Ideal EyeCare | Reading | Doctor, clinic | Rea-568 |
| Bare By Tal | Saugus | Hair, nails, barber, spa | Sau-968 |
| Expertease Studio | Reading | Hair, nails, barber, spa | Rea-170 |
| Gina's Paradise Esthetics | Reading | Hair, nails, barber, spa | Rea-464 |
| Hair By Meredith | Reading | Hair, nails, barber, spa | Rea-587 |
| Anna's Nails & Spa | Melrose | Hair, nails, barber, spa | Mel-102 |
| Planet X Mini Glow Golf | Saugus | Classes, gym, dance | Sau-63 |

**Do these last.** Agents usually get a page from their company, and two of them we couldn't prove are open:

| Business | Town | Type | ID |
|---|---|---|---|
| Maria Buonopane | Stoneham | Real estate agent | Sto-652 |
| J & J Complete Automotive | Wakefield | Garage, body shop | Wak-33 |
| Lisa Howitt | Melrose | Real estate agent | Mel-1024 |
| Lori Kramich | Lynnfield | Real estate agent | Lyn-402 |
| Real Estate with Emma | Lynnfield | Real estate agent | Lyn-239 |
| Hixon + Bevilacqua Home Group | Lynnfield | Real estate agent | Lyn-405 |
| Laura DeVelis Realtor Lamacchia Realty | Woburn | Real estate agent | Wob-4060 |
| M-FAL MASONRY INC | Wakefield | Remodeler, builder | Wak-28 |

When the list is done, take the next best greens marked "Probably" open from `docs/files/Wakefield-leads.xlsx`, check them with FACTS.md first, and keep going.
