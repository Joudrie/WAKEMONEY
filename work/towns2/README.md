# Ten more towns

Winchester, Burlington, Andover, North Andover, Methuen, Dracut, Billerica, Waltham, Lexington and Tewksbury, all in Massachusetts.

Each town has its own folder. `town.json` is every place, scored. `fixes.json` is what we found when we looked up the best ones one by one. `towns.json` is each town's busy streets and the letters its IDs start with.

Green is 70% or more. "Ready to call" means open, no good website, and the phone checked out. "Second look" is how many of those a second person tried to prove wrong and couldn't.

| Town | Places | Green | Looked up | Ready to call | Second look |
|---|---|---|---|---|---|
| Winchester | 1,607 | 13 | 40 | 6 | 6 |
| Burlington | 4,026 | 39 | 40 | 10 | 10 |
| Andover | 3,061 | 37 | 40 | 3 | 3 |
| North Andover | 2,848 | 60 | 40 | 8 | 8 |
| Methuen | 2,873 | 58 | 40 | 14 | 14 |
| Dracut | 1,600 | 42 | 40 | 13 | 13 |
| Billerica | 2,658 | 54 | 40 | 11 | 11 |
| Waltham | 6,627 | 78 | 40 | 13 | 13 |
| Lexington | 3,063 | 36 | 40 | 5 | 5 |
| Tewksbury | 2,003 | 46 | 40 | 15 | 0 |
| **All** | **30,366** | **463** | **400** | **98** | **83** |

## The five best in each town

Best first, only from the ones we looked up.

**Winchester:** Maffa Construction, (781) 844-8706; Currie & Associates, (781) 756-1000; Winchester School Of Chinese Culture, (617) 909-2497; Marilyn R. Capek, Md, (781) 729-3150; Claire Constantine Law, (781) 729-1011

**Burlington:** Highland Dental Studio, (781) 552-5198; Little Steps Child Care, (781) 273-0027; Law Offices of Gary F Romagna & Associates, (781) 229-0077; CCC Seamless Gutters, (781) 933-5011; EASE hair studio, (781) 365-0739

**Andover:** Schwartz Hannum PC, (978) 623-0900; Andover Rompers Nursery School, (978) 475-4080; Osborne Plumbing, (978) 509-1095

**North Andover:** The Lush Group, (978) 880-8095; Timothy A. Giard & Son Plumbing & Heating Inc, (978) 689-8336; Oakley O'sullivan And Eaton, (978) 474-4447; Steven J Harris Md Pc, (978) 685-9600; Lucky Nails, (978) 686-7665

**Methuen:** E&W Auto Body, (978) 423-9147; Law Office of Rachel L. Judkins, (978) 687-9154; Precise Physical Therapy, (978) 455-4254; A Plus Two Autobody Inc, (978) 794-2040; Northeast Nephrology & Internal Medicine, (978) 689-2500

**Dracut:** LeRiche Electric, (978) 420-6008; Dracut Exhaust & Brake, (978) 957-8344; Lee's Custom Exhaust, (978) 455-0842; Rays Auto Repair Dracut, (978) 674-8448; Annis & Mulligan, (978) 957-7757

**Billerica:** Lahlaf Geotechnical Consulting, Inc., (978) 330-5912; Global Masonry & Construction Corporation, (978) 670-0899; Pleasant Automobile Sales, (978) 528-3188; Butler and Sons Electrical Contractor, (978) 667-1606; Bassett Glass, (978) 663-5771

**Waltham:** Valiant Oil Co Inc, (781) 891-1000; Long Life Auto Repair, (781) 891-8680; Skipton Kennel, (781) 899-2800; Royal Wheel and Tire, (781) 907-7181; Prospect Hill Forge, (781) 816-9433

**Lexington:** Lexington Health Stop, (781) 863-8080; Balikian Law, (617) 314-6367; O'donnell & Tessitore, (781) 863-0610; Dr. Joyce Tattelman, (781) 860-7306; Mass Ave Car Wash, (781) 862-6544

**Tewksbury:** LiveWire Electric, (781) 315-2008; Malas Motors, (978) 455-0436; Farmer & Dee Funeral Home, (978) 851-7411; Darleene Daycare, Tewksbury Ma  01876, (978) 851-7206; Ceramident Dental Laboratory, (978) 658-4436

## To put these on the site

1. Add the lines of `towns.json` to the end of the towns list, in this order, so no ID changes. The IDs use the `code` in each line, because Winchester and North Andover would clash with other towns.
2. For each one: `node tools/columns.mjs add work/towns2/<dir>/town.json`. It scores them again.
3. In `fixes.json`, `website_state` is what chat 2 calls `site`: none, page (only a Facebook or booking page), down, old, fine, uc (being built), ask (could not open it). `looks` is 2 when it had a second look.

Addresses that only come from loan or nonprofit records are left out, because they are often somebody's house. So are personal emails.
