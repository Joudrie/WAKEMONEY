// Takes the old prices by type off the leads, now that every website is one price. (A number in j is the lead's place in line, so that stays.) Run once from the repo folder, then build:
//   cp work/after/lists/prices.json private/prices.json && node work/after/lists/one-price.mjs private && node tools/site.mjs build
import { readFileSync, writeFileSync } from 'node:fs';
const dir = process.argv[2] || 'private', OLD = ['x', 'm', 's', 'l', 'j'];
let n = 0;
const strip = b => { if ('x' in b && 'm' in b) { for (const k of OLD) if (k != 'j' || typeof b.j != 'number') delete b[k]; n++; } };
const batch = JSON.parse(readFileSync(dir + '/batch.json')); batch.forEach(strip); writeFileSync(dir + '/batch.json', JSON.stringify(batch));
const calls = JSON.parse(readFileSync(dir + '/calls.json')); for (const d of calls.days) for (const L of Object.values(d)) if (Array.isArray(L)) L.forEach(b => b && typeof b == 'object' && strip(b)); writeFileSync(dir + '/calls.json', JSON.stringify(calls));
console.log(n + ' places cleaned');
