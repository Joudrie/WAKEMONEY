# The rest of the North Shore, and Pelham

Each town has its own folder. `town.json` is every place, scored. `fixes.json` is what we found when we looked up the best ones one by one. `towns.json` is each town's busy streets and the letters its IDs start with.

Green is 70% or more. "Ready to call" means open, no good website, and the phone checked out.

| Town | Places | Green | Looked up | Ready to call |
|---|---|---|---|---|
| Lynn | 4,504 | 140 | 40 | 14 |
| Salem | 4,065 | 67 | 40 | 10 |
| Beverly | 4,309 | 74 | 40 | 9 |
| Danvers | 3,412 | 53 | 40 | 11 |
| North Reading | 1,430 | 29 | 40 | 10 |
| Middleton | 1,178 | 22 | 40 | 13 |
| Marblehead | 1,759 | 37 | 40 | 13 |
| Swampscott with Nahant | 1,196 | 28 | 40 | 12 |
| Pelham NH | 718 | 22 | 40 | 10 |
| Salem NH | 3,564 | 60 | 0 | 0 |
| Hudson NH | 1,581 | 38 | 40 | 15 |
| Windham NH | 1,163 | 16 | 0 | 0 |
| Gloucester | 2,697 | 58 | 0 | 0 |
| Newburyport | 2,565 | 34 | 0 | 0 |
| Amesbury | 1,464 | 21 | 0 | 0 |
| Ipswich | 1,193 | 20 | 0 | 0 |
| Salisbury | 865 | 24 | 0 | 0 |
| Rowley | 599 | 16 | 0 | 0 |
| Georgetown | 537 | 14 | 0 | 0 |
| Small towns | not yet | | | |
| **All** | **38,799** | **773** | **400** | **117** |

## The five best in each town

Best first, only from the ones we looked up.

**Lynn:** Pudgy's Towing & Auto Repair, Inc., (781) 595-8999; U.S. Tile Company, (781) 727-2002; Sublime Construction Corp., (781) 346-7049; Zabota Adult Day Health, (781) 595-3200; Roland L. Appleton Inc., (781) 592-5523

**Salem:** CNC Autowerks, (978) 741-0511; Highland Ave Auto Body, (978) 745-8950; Creedon's Transmissions, (978) 744-0647; 781motorsports, (781) 656-4097; Stephen Zolotas Attorney, (978) 744-5333

**Beverly:** Waldbaum & Dunn - MA Drunk Driving Defense Only, (978) 921-4100; Michael's Auto Body, (978) 927-4964; Sullivan Team, (781) 771-9949; Kristiad Tailoring, (978) 652-6432; Medical Psychology Center, (978) 921-4000

**Danvers:** Stelman Law, (978) 774-4600; Built By Buccieri Private Fitness, (617) 947-6948; Children's Montessori Center, (978) 224-9100; Four Seasons Nails & Spa, (978) 777-4346; Super Nails, (978) 777-5352

**North Reading:** Law Office of Douglas M. Mercurio, (978) 276-3100; Veteran Glass Co., (617) 571-3988; Rilos Auto Repair Inc, (781) 246-5588; Lew's, (978) 664-2421; Hanson Estate and Elder Law Center, (978) 276-9030

**Middleton:** Olimpio John C, (978) 750-6699; Magnifico Brothers Plumbing & Heating Gas, (978) 836-2193; Louis Benson Electrician, (978) 479-9156; Abner Plumbing & Heating, (978) 750-4005; Middleton Transmission & Auto Repair, (978) 777-7072

**Marblehead:** James U Rice DMD, (781) 631-3162; Atlantic Motor Works, (781) 990-3122; HND Architects, (781) 631-7299; Oceanside Cabinets, (781) 639-4199; Marblehead Children's Center, (781) 631-1954

**Swampscott:** Oceanside Dental Associates, (781) 598-0040; Teremok Family Daycare, (781) 731-5890; Cosmetic and Family Dentistry of the North Shore, (781) 593-1180; Raffaele's Hair Salon, (781) 592-1145; Poulin Electric Company, Inc., (781) 581-1186

**Pelham NH:** Woody's Auto Repair and Towing, (603) 635-3371; Chippaway Art Glass, (603) 893-2286; The Perfect Place for Children, (603) 635-9207; Bob's Tees, (603) 635-8510; Sunrise Farm, (603) 635-7631

**Salem NH:** not looked up yet

**Hudson NH:** Three Auto Inc, (978) 761-2731; Abel Feliz Auto Body and Collision, (603) 577-1139; Automotive Repair Specialists Inc, (603) 880-9494; Andy's Auto Body, (603) 883-8881; Smith Plumbing & Heating, (603) 889-9432

**Windham NH:** not looked up yet

**Gloucester:** not looked up yet

**Newburyport:** not looked up yet

**Amesbury:** not looked up yet

**Ipswich:** not looked up yet

**Salisbury:** not looked up yet

**Rowley:** not looked up yet

**Georgetown:** not looked up yet

"Small towns" is one list for Topsfield, Essex, Rockport, Boxford, Hamilton, Manchester-by-the-Sea, Newbury and Wenham. Each place says its town.

## To put these on the site

1. Add the lines of `towns.json` to the end of `private/towns.json`, in this order, so no ID changes.
2. For each one: `node tools/columns.mjs add work/towns/<dir>/town.json`. It scores them again.
3. The usual IDs are the first three letters of the town. Lynn, Salem NH, Salisbury and Small towns would clash with others, so they use the `code` in `towns.json`: `CODE` in `tools/sheet.py` and `code` in chat 2's `apply.mjs` have to read it.
4. In `fixes.json`, `website_state` is what chat 2 calls `site`: none, page (only a Facebook or booking page), down, old, fine, uc (being built), ask (could not open it).

Addresses from the loan and nonprofit records are left out, because they are often somebody's house. So are personal emails.
