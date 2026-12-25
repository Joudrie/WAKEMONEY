# Pages for places with no pictures of their own
Do both parts yourself for each place, one after the other: first the facts, then the page.
1. **Facts.** Read tools/shop/FACTS.md. No picture is fine. What we saw before is in ~/shop/facts/_vet-*.md (grep the name). Prove it's open with something DATED 2026 and find what they do, hours, phone, address, stars and review count with the site they're on. At most 2 searches per place. Not provable for 2026, closed, or a good website already: write one line in ~/shop/facts/_vet-n.md with the proof, and go on without a page. Write ~/shop/facts/<slug>.md.
2. **Page.** Read tools/shop/BUILD.md and follow it all, with these changes:
   - No stock photos, no reviewers' photos, nothing made up, no invented logo: the name in the style's lettering is the sign. If you do find a real logo or sign of theirs, use it.
   - Where the big photo goes: one clean empty spot that says "Your photos here". `python3 -I work/5-yours.py <slug> "<background>" "<line color>"` makes `art/<slug>/yours.webp` in the page's own quiet colors (good contrast between the two). In the json: `"photos": [{ "file": "yours", "alt": "An empty spot for your own photos" }]` and `"home": { "photo": "yours" }`. Only ONE such spot on the whole home page, no photo section, no Photos page, none on the inner pages. Look at how it's cropped on phone and computer: camera and words whole, nothing on top of them. It has to look meant, like a frame waiting for a picture.
   - No moving piece (`wants.moving: 0`, card `lk: 0`).
   - Stars and review count only from a source you opened, with the site's name, and only if they're 4.5 or more: "5.0 from 69 reviews on Google". Doctors, dentists, lawyers: put stars only in the card, not on the page.
   - Generic facts of the trade are not facts of this place. A short true page beats a full one. Few services known? A short list, and let the hours, the phone and the address be big.
   - Colors: from anything true about the place, otherwise calm ones that fit the trade. Two garages must not look alike.
   - No street if the address is a home or you're not sure.
   - Don't say his or her about anybody unless their own site does.
   - Card `f`: start with the proof it's open and its date. Say "No photos of theirs found, so the photo shoot fits." The repo is public: nothing personal or embarrassing about anybody in the card.
   - Put scripts and scratch files in your own new folder.
Final message: per place 2 lines (what's on it, what you weren't sure of), the last line of check.sh, and which places got no page and why.

# Learned on the first six
- First look for real pictures of theirs (own booking page portfolio, own site, a logo). Found good ones? Then make a normal page with them by tools/shop/BUILD.md, no empty spot.
- A booking page (Vagaro, GlossGenius, Fresha) is not a website: link the real booking button to it. A modern site of their own under any address = no page, say so.
- Birdeye's "11 months ago" rounds down: the exact date is in the page source as `reviewDate`. It must be 2026.
- The words "Your photos here" must be big enough on a phone; crop yours.webp tighter if they come out small, and keep signs and badges off them. A thin frame looks good.
- Main button: something that works today (call, their booking page, a form with `quote`). "Soon" buttons go in the six.
- `find.py` gives Lynn the wrong ID: Lynn is Lnn-, Lynnfield is Lyn-. The ID in your prompt is right.
- What the call plan says about each place (proof, what's wrong with the website, hours, stars): `python3 -c "import json;[print(json.dumps(x)) for x in json.load(open('work/leads/call-plan.json')) if x['id']=='<ID>']"`. Check it, don't copy it blindly.
- Daycares: no kids in pictures, no license claims beyond what the state list says. Card shapes and all other rules stay.
- Your final message stays short.

# From the second judge
- Trade first: a body shop or garage gets strong lettering (bold, clean, warm), never a gold frame and an elegant serif.
- Suite numbers belong in `at`: "319 Lynnway, Suite 303D".
- A short list is shown whole on home (`max`), best sellers first. No About or Services page that only repeats home.
- The empty spot is on home only, never on inner pages. Give it a thin frame in css; look at it at 360x640 too: words whole, clear of signs and cards.
- The headline under the name says something new, not the trade again. Payment methods, free estimates, languages: use what is known.
- `yours.py` now draws sharper and with bigger words.
- Many garages in Salem and Lynn are coming: look at ~/fronts/out and pick a color and style that no other garage or body shop in that town has.
