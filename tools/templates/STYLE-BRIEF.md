# Making a style
Sean Joudrie sells websites (about $700) to local owners in Massachusetts: barbers, pizza places, garages, plumbers, lawyers, dentists, gyms, daycares. He sits with the owner, they pick a style, he drops in their answers. **Practical and premium first:** hours, prices and phone number found in five seconds on a phone, and the owner thinks it looks expensive. If you could swap the name and nobody would notice it's a different business, it isn't good enough. If it looks like a free template, it isn't good enough.

## How it works
`site.json` (facts, words) + `engine/parts` (working sections, same HTML in every style) + `engine/styles/<name>/` (the look). You make ONE style folder and touch nothing else. Read first: `engine/build.mjs` (the `h` helpers and the standard `std` header, hero, title, footer), `engine/base.css` (what you start from), `engine/parts/*.mjs` (the HTML you style), `sites/barber.json`, `sites/restaurant.json`, `engine/motifs.mjs`.
Your folder: `style.mjs` and `style.css` (and `client.js`, with `js: 1` in style.mjs, only if the style really needs it; it exports `t => {}`).
```js
export default {
  says: 'one plain line for the picker: who it suits',
  fonts: ['Headline', 'Text'],              // get them: node engine/font.mjs "Family" "wght@400..800"  (Google Fonts, open license; it lands in engine/fonts)
  colors: { main: '#…', second: '#…' },     // when site.json has none
  use: { list: { tone: 'tint' }, … },       // usual options for a section in this style: tone plain|tint|main|ink, form 'x' (adds class as-x)
  vars(site, c, C) { return { '--bg': … } },// work out ALL colors from the owner's two (c.main, c.second) with C.mix, C.read, C.on, C.contrast so ANY owner color stays readable (4.5:1). Try it with a dark navy, a bright yellow and a hot pink
  header(site, h), hero(site, h), footer(site, h), title(site, page, h),   // own HTML. A style needs its own hero and header; that's where it becomes a different design
  parts: { list(site, o, h) { … } },        // own HTML for one section, if CSS can't get there. Return '' for nothing. Keep the data-fact, data-open, data-days, data-big, data-live marks
};
```
`site.json` can hold `"styles": { "bold": { "colors": {…}, "home": {…} } }`: small changes for one style. You may only ask for those in your final message, with the exact JSON for barber and restaurant. While working, pass them by putting them in your own copy: `cp sites/barber.json /root/tshots/<style>-barber.json`.
A style has to work for ANY kind of business (18 kinds are coming: law office, dentist, plumber with no shop address, daycare…), with a name of 6 to 34 letters, with or without a hero photo, with 1 to 6 list groups, without hours. Don't hardcode anything for barbers. What makes each business look like itself: its photos, its colors, `--motif` (the pattern of its trade, a repeating tile as background-image: barber stripes, tablecloth checks), its real prices and words on the first screen. Use those strongly.

## First screen, phone 390x780 (most important picture of all)
In plain sight without scrolling: the business name (big, it IS the brand), what they do, open or closed right now with today's hours, the main button, and call. Something real of this business too: a photo, prices, or both. On a computer all of that, plus address and phone in plain text.
Moving piece: `h.piece()` returns '' unless the owner wants it. Give it a place in the hero (instead of or beside the photo, about 40% of the phone's height), and look finished without one.

## Rules
- Phone first (390 wide), then 1360 wide. Switch at `min-width: 900px`. Nothing wider than the screen. Smallest text 16px. Everything you tap at least 48px high. Works with motion off. One special moment of motion at most, never on hours, prices or phone.
- Every section must be designed, not left at base: list (short and long, with and without photos, two price columns), photos, about, said, hours (`.visit`), faq, note, do, book, order, people, title of inner pages, footer, the bottom bar `.dock`, phone menu `.nav.open`, notice.
- Not these: small uppercase spaced labels over headings, pill buttons in pairs, three equal cards with shadows, beige paper with thin serif, purple gradients, frosted glass, emoji, numbered steps, hairlines between everything, one italic word in a headline, giant pale wordmark in the footer, fade-up on every section, near-black with one neon color.
- Rhythm: more space above a heading than below, three different amounts of section space, at least one section in full color or full width. Biggest text at least 6x the smallest. Two or three strong left edges. No two sections in a row with the same layout.
- Words shown come from site.json. In your own HTML only plain labels ("Hours", "Call"). No fake facts.
- Code: compact, few comments, one line at the top of each file saying what it is. No packages. Style css under 14 kB.

## Looking
Build into your own place and look:
`node engine/build.mjs sites/barber.json /root/tout/<style>/barber/x --style <style> --shared ../../_ --photos photos/barber` (and restaurant), then
`bash slot.sh node look.js /root/tshots/<style>.png /root/tout/<style> barber/x restaurant/x` (phone in strips, then computer; `M=first` only first screens, `V=p` only phone, `S=2` sharp, pages like `barber/x/prices.html` work too). It waits for one of 3 browser places shared by everyone, so use it well: give the Bash call timeout 300000, put barber and restaurant in one picture, and think before you look. Look with the Read tool. At least 5 rounds. Be your own worst critic: what looks cheap, empty, crooked, default? Fix the worst three things each round.
Run no git commands. Don't touch other files; if the base has a bug, tell me in the final message (or work around it in your style).
Final message, 10 lines at most: what the style is, what's still weak, base bugs, wanted "styles" JSON.
