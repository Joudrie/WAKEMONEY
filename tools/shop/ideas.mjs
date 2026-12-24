// node tools/shop/ideas.mjs            every moving piece used so far, with its lettering and colors, so a new page never repeats one
// node tools/shop/ideas.mjs <slug>     is there a page for it already?
import fs from 'node:fs'; import places from '../fronts/places.mjs'; const src = import.meta.dirname + '/../fronts/src/', q = process.argv[2];
if (q) { const p = places.find(p => p.slug == q); console.log(p ? `Yes: ${p.name}, piece "${p.kind}"` : 'No page called ' + q); process.exit(); }
for (const p of places) console.log(`${p.slug} | ${(p.town || 'Wakefield').split(',')[0]} | ${p.fonts[0]} | ${p.bg.join(' ')} | ${p.kind}: ${fs.readFileSync(src + p.kind + '.js', 'utf8').split('\n')[0].replace(/^\/\/ /, '').slice(0, 220)}`);
