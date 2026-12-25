# Chat 5: website templates that feel premium
**Your folders:** `tools/templates/`, `docs/templates/`, `work/templates/`, `work/5-*`

**The goal:** whatever an owner asks for, most of the site already exists. Sean picks the kind of business and a style, drops in the owner's answers, and it's a premium website. The whole job, start to finish, has to fit in an hour.

**What Sean said:** the front pages we have are really eye-catching but a bit impractical. Real sites should be practical and premium first. Moving pieces like the spinning pizza are a big selling point, so keep them as one strong accent an owner can say yes or no to. Some owners want something more formal, and that has to be just as good. It's fine if sites look related. What matters is having different styles to pick from.

**The website is the sundae, the moving piece is the cherry.** Judge every template with the piece turned off. If it isn't a great website without it, it isn't done.

## 1. Study first
Look at real things before designing anything.
- **Sean's Codex:** the public repo `Joudrie/Codex` is a picture index of thousands of design and code projects. `data/index.json` is the list, `media/` has a picture of each. Pull out what helps a small local business site: layouts, type, menus, booking, galleries, motion, page changes. Skip games and science. Check the license before using any code. Also read the public skills `leonxlnx/taste-skill`, `juliobsz/skills` and `nateherkai/scroll-craft`.
- **The best real websites, by kind of business.** 12 or more small, local, really good ones for each, not big chains. `tools/shop/study/look.sh` opens them as a phone and a computer and makes a picture sheet. Write down what each one has, what's on the first phone screen, and the order of the page.
  1. Restaurants, pizza, takeout and cafes
  2. Barbers, hair, nails and spas
  3. Garages and body shops
  4. Builders, plumbers, electricians, roofers and masons
  5. Landscapers and cleaners
  6. Lawyers, accountants and insurance
  7. Dentists, doctors and clinics
  8. Gyms, dance and classes
  9. Real estate agents, daycares and pet care
- **What customers want** from each kind of site, from real surveys, with the source and date.

Write `work/templates/study.md`: one table for each kind. Feature, how many of them have it, and our call: must have, nice to have, or skip. Then the standard page order for that kind. That's the average of the best ones, which is exactly what Sean asked for.
Searches are shared with the other chats, so a few per kind. Open lists of good sites directly where you can.

## 2. The styles
Five or so that are truly different and work for any kind of business. A starting point: **Classic** (formal, for lawyers or a nice restaurant), **Clean** (modern, booking first), **Bold** (big type and color, like the front pages but practical), **Warm** (neighborhood and homey), **Photo** (their pictures do the talking). Change these if the study says so.
Make the barbershop and the restaurant in every style first, home page only. Put them all in one picture, `work/templates/styles.jpg`, push it, and message the command chat so Sean can see it. Keep working while you wait.
If you could swap the name and nobody would notice it's a different business, it isn't good enough. If it looks like a free template, it isn't good enough.

## 3. The templates
Every kind of business in every style. A home page plus the pages that kind needs (menu, services and prices, gallery, about, contact, book or quote).
- One settings file per site, `site.json`: the business, the style, the colors, the sections, the words. No code to touch.
- Chat 1 is making the question form and the maker. Read `tools/maker/` on its branch first and use the same names for the same things, so its answers go straight into your templates. Write the format down in `tools/templates/README.md`.
- Every must-have from the study is a ready-made block that looks right in every style. An owner's "yes, yes, no" turns blocks on and off.
- The moving piece is a slot. The ones we have are in `tools/fronts/src/`. The page has to look finished without one.
- Free-to-use photos for now, with where they came from written down. Made-up names like "Sean's Barbershop", clearly samples.

## 4. The picker
`docs/templates/`: one page for Sean to flip through on a phone with the owner. Tap the kind, tap the style, see the real thing. No password.

## Check it
Phone first. Then: opens fast on a slow phone, every button does something, readable for everybody, fine with motion off. A second agent looks at each one as a picky owner: does this look worth $700 or more, and could I find the hours, the price list and the phone number in five seconds?

## Finished when
Every kind on the list works in every style from a settings file alone, and swapping the style takes one word.
