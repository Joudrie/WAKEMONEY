// node tools/shop/cards.mjs   writes work/fronts/cards.json: what the Leads card of each new page needs. The first chat puts it into private/calls.json.
import fs from 'node:fs'; import path from 'node:path'; import places from '../fronts/places.mjs';
const R = path.join(import.meta.dirname, '../..'), F = path.join(R, 'work/fronts'), rd = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '', out = [];
for (const p of places) { const d = path.join(F, p.slug); if (!fs.existsSync(path.join(d, 'preview.jpg'))) continue; const note = JSON.parse(rd(path.join(d, 'note.json')) || '{}'), src = rd(path.join(R, 'tools/fronts/src', p.kind + '.js')).split('\n')[0].replace(/^\/\/ /, '');
  out.push({ id: p.id, slug: p.slug, n: p.full || p.name, town: p.town.split(',')[0], p: p.phone, ...(p.at ? { a: p.at } : {}), fp: `https://joudrie.github.io/${p.slug}/`, cl: fs.existsSync(path.join(d, 'clip.mp4')) ? 1 : 0, photo: `work/fronts/${p.slug}/preview.jpg`, piece: src, ...note }); }
fs.writeFileSync(path.join(F, 'cards.json'), '[\n' + out.map(o => JSON.stringify(o)).join(',\n') + '\n]\n'); console.log(out.length, 'cards,', out.filter(o => !o.cl).length, 'without a clip');
