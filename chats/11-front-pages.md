# More front pages, from two chats
Chat 3 is finishing its 112. These are the people Sean calls in the first ten days who don't have a page yet, first call first. Sean asked for 50 more on December 24, 2026.

| Chat | Branch | Its places |
|---|---|---|
| Chat 5 | `claude/chat-5-fronts` | list A |
| Chat 11 | `claude/chat-11-fronts` | list B |

## Start
Read `chats/0-rules.md`. The newest front page tools are on Chat 3's branch, so start from there and bring in the shared work:
```
git fetch origin claude/modest-shannon-tvppxa claude/keen-mayer-lpr33q
git checkout -B <your branch> origin/claude/modest-shannon-tvppxa && git merge --no-edit origin/claude/keen-mayer-lpr33q
```
Then follow the skill `front-page` and `tools/shop/BUILD.md`. Do one place all the way first, look at it hard, and only then split the rest between agents.

## Rules
- Go down your list in order. **50 good pages between the two of you is the goal**, about 25 each, so finish days 1 to 6 first. Limit left after that? Keep going down.
- **Your files only:** `tools/fronts/sites/<slug>.json` and `.css`, `tools/fronts/art/<slug>/`, `work/fronts/<slug>/`. Cards go in `work/fronts/cards-5.json` or `cards-11.json`, skipped places in `skipped-5.md` or `skipped-11.md`. Don't change Chat 3's shared files. Something in the tools is broken? Tell Chat 3 (`session_01YHagmRLn1VFxfMNpCTZULc`).
- Closed, a good website already, or no pictures of their own? Skip it, write down why with the proof, and go on. Never fill a hole with something made up.
- Pictures only from the business itself. No faces, kids, reviewer photos or readable plates. A home address never goes on a page or in this repo. Every page keeps the sample label, noindex and the take-down line.
- The same trade twice in a row gets a different style.
- One fresh agent plays the owner for every page. Under 7 out of 10, or anything untrue, gets fixed.
- **Don't put anything online and never contact anybody.** Push after every five pages, because the limit can stop you any time.
- Every 12 pages, message the command chat: the commit, one picture of all 12, and who you skipped. Three lines.

## The lists
### List A: Chat 5
| Day | Place | Kind |
|---|---|---|
| 1 | A & F Autobody Repair | Garage, body shop |
| 1 | MyGlass Co. - Woburn Glass Company | Garage, body shop |
| 1 | Walt Curran and Sons Automotive | Garage |
| 3 | CareConnect Services | Home care |
| 3 | Boston Vision Company | Doctor, clinic |
| 3 | Mark Gianatassio D.M.D. | Dentist |
| 3 | Zen Muscular Therapy & Wellness Center | Chiropractor, massage, wellness |
| 3 | F. Khajavi M.d. F.a.c.p. Inc | Doctor, clinic |
| 3 | The Movement Mechanic Physical Therapy | Chiropractor, massage, wellness |
| 3 | Globo Dental | Dentist |
| 3 | North Shore Cataract and Laser | Doctor, clinic |
| 4 | Mind to Muscle Massage Therapy | Chiropractor, massage, wellness |
| 4 | LaRosa Toland Law Offices | Lawyer |
| 4 | Keating Law Office | Lawyer |
| 4 | Law Offices Of Susan Dematteo | Lawyer |
| 4 | Kimball & Kimball | Lawyer |
| 4 | Birenbaum & Goldberg | Lawyer |
| 4 | Driscoll Freeman And Ass | Lawyer |
| 4 | Levenson Goldberg & Co | Accountant, bookkeeper |
| 5 | A.J. Black | Plumber, electrician, heating, roofer |
| 5 | U.S. Tile Company | Remodeler, builder |
| 5 | Boston Chimney & Tower Company, LLC | Remodeler, builder |
| 5 | Apex Remodeling Inc | Remodeler, builder |
| 5 | Boston Black Top | Remodeler, builder |
| 5 | CC Cruz Carpentry Corp. | Remodeler, builder |
| 5 | McLaughlin Weatherization | Remodeler, builder |
| 5 | AA Fire Protection | Remodeler, builder |
| 6 | John Cacciatore Plumbing & Heating Inc | Plumber, electrician, heating, roofer |
| 6 | Richard L Black Plumbing | Plumber, electrician, heating, roofer |
| 6 | Chiller Technology | Plumber, electrician, heating, roofer |
| 6 | John Novello- Electrician | Plumber, electrician, heating, roofer |
| 6 | R Collins Electric | Heating, plumbing, electric, roofing |
| 6 | Acme Building Services, Inc. | Painter, yard, cleaning, home help |
| 7 | Holton Street Garage Inc | Garage, body shop |
| 7 | Auto Image Detailing | Garage, body shop |
| 7 | Peabody Redemption Center Company | Shop |
| 7 | A Pet's Choice | Pet care |
| 7 | Mystic Valley Travel | Travel |
| 7 | Wholesale Printing | Printing, signs, shipping |
| 8 | Color Plus by Idania | Hair, nails, barber, spa |
| 8 | Route 38 Barbershop | Hair, nails, barber, spa |
| 8 | Elite Nails and Spa | Hair, nails, barber, spa |
| 8 | Just Nails | Hair, nails, barber, spa |
| 9 | Arvanites Law Group | Lawyer |
| 9 | Law Offices Of Christopher R. Deagazio, Pc | Lawyer |
| 9 | Health & Home Care Training Center | Classes, gym, dance |
| 9 | Indian Rock Stables | Classes, gym, dance |
| 9 | Beyond Self Defense | Classes, gym, dance |
| 9 | Karate Pro Dojo | Classes, gym, dance |
| 9 | Pro Trades Academy | Classes, gym, dance |
| 10 | Jendriel Auto Body | Garage, body shop |
| 10 | PK Motor Cars | Car or parts dealer |
| 10 | Luis Auto Body | Garage, body shop |
| 10 | Turn Key Auto Repair | Garage, body shop |
| 10 | Sullivan Team | Real estate agent |
| 10 | Angela DiRusso William Raveis Real Estate | Real estate agent |
| 10 | Robert F. Commito Md, Pc | Doctor, clinic |
| 10 | Wu Rong-Jang DMD | Dentist |
| 10 | Fischer Neurology Associates | Doctor, clinic |

### List B: Chat 11
| Day | Place | Kind |
|---|---|---|
| 1 | Northeast Autobody | Garage, body shop |
| 1 | Accurate Auto Body | Garage, body shop |
| 1 | Burkes Automotive | Garage, body shop |
| 3 | Lynn Dental Health | Dentist |
| 3 | Dental Care North | Dentist |
| 3 | Murano J R DPM | Doctor, clinic |
| 3 | David Siegenberg, MD | Doctor |
| 3 | Carlo Cecchetti, M.d., P.c | Doctor, clinic |
| 3 | Zabota Adult Day Health | Home care, senior living |
| 3 | Tidd Home | Home care, senior living |
| 3 | Melrose Center For Oral Health, Pc | Dentist |
| 4 | Stelman Law | Lawyer |
| 4 | Law Offices of William J. Griset, Jr. | Lawyer |
| 4 | Baker Law Office | Lawyer |
| 4 | Latham Law Offices | Lawyer |
| 4 | Mcavoy & Mcavoy Llp | Lawyer |
| 4 | Ball Bros Adjustment Co. | Insurance, money advice |
| 4 | Lawton & Lawton | Lawyer |
| 5 | Greg Hale Plumbing and Heating | Plumber, electrician, heating, roofer |
| 5 | MKJC Carpentry | Remodeler, builder |
| 5 | IMA Construction Corp | Remodeler, builder |
| 5 | E A Colangeli Construction | Remodeler, builder |
| 5 | Greenwood & Sons | Remodeler, builder |
| 5 | Nunzio's Upholstering | Remodeler, builder |
| 5 | North Shore Residential Development | Remodeler, builder |
| 5 | Windham Wood Interiors | Remodeler, builder |
| 6 | Doroci Electrical Services | Plumber, electrician, heating, roofer |
| 6 | Steven C Papuchis Lic. Electrician | Plumber, electrician, heating, roofer |
| 6 | Austin Service & Sales | Commercial heating and cooling |
| 6 | Platinum Plumbing Heating & Drain Cleaning | Plumber, electrician, heating, roofer |
| 6 | W-electrical Services Corporation | Plumber, electrician, heating, roofer |
| 6 | Saugus Center Taxi | Mover, driver, towing |
| 7 | Callahan Auto Service | Garage, body shop |
| 7 | Woburn Brake & Alignment | Garage, body shop |
| 7 | Elegant Paws | Pet care |
| 7 | Doggone Purr-Fect | Pet care |
| 7 | McLaughlin Dello Russo Funeral Home | Something else |
| 7 | Le Grand Chic | Shop |
| 7 | Pioneer International Corp. | Shop |
| 8 | Maurizio Salon & Day Spa | Hair, nails, barber, spa |
| 8 | Studio Deux | Hair, nails, barber, spa |
| 8 | Nina Celeste Beauty | Hair, nails, barber, spa |
| 8 | BEX beauty studio | Hair, nails, barber, spa |
| 9 | Peter A. Belmonte Attorney At Law | Lawyer |
| 9 | Kutchin & Sheehan, Llc | Lawyer |
| 9 | Porter Driving School | Classes, gym, dance |
| 9 | St. Ann's Preschool | Daycare, preschool |
| 9 | BMR Music Lessons | Classes, gym, dance |
| 9 | Play Academy | Daycare, preschool |
| 9 | Just Dancin | Classes, gym, dance |
| 10 | Mike's Custom Auto Body | Garage, body shop |
| 10 | Inline Autobody | Garage, body shop |
| 10 | Lofa Auto Body | Garage, body shop |
| 10 | Pat DeWolfe | Real estate agent |
| 10 | SmartHomes Realty | Real estate agent |
| 10 | Allied Homecare Services | Home care, senior living |
| 10 | Melrose Family Chiropractic and Sports Injury Centre | Chiropractor, massage, wellness |
| 10 | Woburn Smiles | Dentist |
