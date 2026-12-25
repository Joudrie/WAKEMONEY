// Brings a place's front page over into a customer's folder: facts, words, colors, lettering, logo, photos and the moving piece.   node front.mjs <slug> <folder>   (new.sh --front runs it)
import fs from 'fs'; import P from '../fronts/places.mjs'; import ART from '../fronts/art.mjs'; import NEED from '../fronts/needs.mjs'; import { LOGO } from '../fronts/icons.mjs'; import { size } from './engine/help.mjs';
const [slug, out] = process.argv.slice(2), F = import.meta.dirname + '/../fronts', p = P.find(x => x.slug == slug); if (!p) { console.error(`There’s no front page called “${slug}”. The names are the slugs in tools/fronts/places.mjs.`); process.exit(1); }
const A = ART[slug] || {}, Q = NEED[slug] || { do: [], on: [] }, say = s => String(s).replace(/<br>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&'), ask = [], hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), far = (a, b) => Math.hypot(...hex(a).map((v, i) => v - hex(b)[i])), sat = c => { const h = hex(c); return Math.max(...h) - Math.min(...h); }, light = c => { const h = hex(c); return (h[0] * .3 + h[1] * .59 + h[2] * .11) / 255; };

// '9 to 5:30' → ['9:00-17:30'], 'Closed' → [], anything else stays words
const clock = s => { if (/^closed$/i.test(s)) return []; if (/^24 hours$/i.test(s)) return ['0:00-24:00']; const m = /^(\d+)(?::(\d\d))? to (\d+)(?::(\d\d))?$/.exec(s); if (!m) return null; let a = +m[1] * 60 + +(m[2] || 0), b = +m[3] * 60 + +(m[4] || 0); if (a < 360) a += 720; while (b < a + 150) b += 720; const t = x => `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`; return [`${t(a)}-${t(b)}`]; };
const hours = {}, extra = []; for (const [days, name, h] of p.hours || []) { const c = clock(h); if (!c || !days) { extra.push(`${name}: ${h[0].toLowerCase() + h.slice(1)}`); continue; } for (const d of days.split(' ')) hours[d.toLowerCase()] = c; }

const [town, rest = ''] = p.town.split(/,| and /), zip = p.town.match(/\d{5}/)?.[0], more = p.town.match(/ and (.*)$/)?.[1];
const KM = await import('./engine/kinds.mjs'), about = [p.name, p.full, p.list, p.say].filter(Boolean).map(say), BODY = /body|dent|paintless|collision/i.test(p.name + (p.full || '')); let kind = '', type = '';
for (const w of [about.slice(0, 2).join('. '), about.join('. '), p.kind]) if (!kind) { kind = KM.kindOf(w); type = kind ? KM.flavor(w, kind) : ''; } kind ||= 'shop'; if (kind == 'garage' && BODY) type = 'body'; const FIX = { 'taylor-moving': ['yard', 'mover'], 'camelot-tents': ['shop', ''], 'unified-mechanical': ['trade', 'heating'] }[slug]; if (FIX) [kind, type] = FIX;

// what a button on the front page really does on a finished site
const act = ([, t, n]) => ({ '=tel': 'call', '=sms': 'text', '=map': 'directions', '=book': 'book', '=#pics': 'photos', '=#menu': /menu/i.test(p.list || t) ? 'menu' : /price|rate/i.test(p.list || '') ? 'prices' : 'services' })[n] || [[/order|shop online|^menu/i, 'order'], [/quote|estimate|price$|send (a|your) (photo|plan|design)|fix this|project|tell us|reach it|show me/i, 'quote'], [/schedule|lesson|tuition|class/i, 'classes'], [/photo|our work|before & after|our cars|our food|haircuts|fences|gallery|see the work/i, 'photos'], [/book|date|time$|visit|fitting|meeting|spot|sign up|chair|groom/i, 'book'], [/team|stylist|barber|teacher|dentist|who you|meet/i, 'people'], [/question|hurt|before (you|i)|first|how to|which|what to|need a|how it/i, 'faq'], [/where (we|i)|find the/i, 'area'], [/open|hours/i, 'hours'], [/review/i, 'reviews'], [/form|papers|id card/i, 'docs']].find(([r]) => r.test(t))?.[1];
const main = Q.main == 'real' ? 'book' : act(Q.main || ['', 'Call', '=tel']) || 'call', label = Q.main == 'real' ? p.book?.[0] : Q.main?.[1], first = ['reviews', 'faq', 'docs', 'people'].includes(main) ? 'call' : main, does = [];
for (const d of Q.do) { const a = act(d); if (a && !['reviews', 'docs', 'order'].includes(a) && !does.includes(a) && a != first && !(a == 'people')) does.push(a); else if (!['reviews'].includes(a) && a != first && !does.includes(a)) ask.push(`The first version had a button that says “${d[1]}”. Do you want that, and what should it do?`); }
{ const r = Q.do.find(d => act(d) == 'reviews'); ask.push(`${r ? `The first version had a button that says “${r[1]}”. ` : ''}Which reviews are you happy to have on your website? Send the words and the first name.`); }
if (Q.on?.length) { const L = Q.on.map(o => LOGO[o]?.[0] || o); ask.push(`The first version had buttons for ${L.length > 1 ? `${L.slice(0, -1).join(', ')} and ${L.at(-1)}` : L[0]}. Which of those do you have, and what’s the address?`); }
const lst = A.sections ? A.sections.map(([name, note, items, cols]) => ({ name: say(name), ...(note && { note: say(note) }), ...(cols && { cols }), items: items.map(([n, d, c]) => ({ name: say(n), ...(d && { note: say(d) }), ...(c && { price: c }) })) })) : A.menu ? [{ name: '', items: A.menu.map(([n, d, c]) => ({ name: say(n), ...(d && { note: say(d) }), ...(c && { price: c }), ...(A.mine && { guess: 1 }) })) }] : [];

// pictures
const pics = [...A.ring || [], ...A.stills || [], ...(A.front ? [A.front] : [])].filter(([f], i, L) => L.findIndex(x => x[0] == f) == i), copy = f => fs.copyFileSync(`${F}/art/${slug}/${f}.webp`, `${out}/photos/${f}.webp`); pics.forEach(([f]) => copy(f)); if (A.logo) copy('logo');
const big = pics.map(([f]) => [f, size(`${F}/art/${slug}/${f}.webp`)]).filter(([, [w, h]]) => w >= 900 && w > h).sort((a, b) => b[1][0] - a[1][0])[0]?.[0] || '';   // wide enough to be the big picture
const color = p.bg.find(c => light(c) < .93) || p.ink, second = [p.ink, p.on, ...p.bg].filter(c => sat(c) > 60 && far(c, color) > 90)[0] || p.bg.find(c => far(c, color) > 60) || p.ink, back = p.bg.find(c => far(c, color) > 60 && light(c) > .25) || p.bg[1];

// the piece, with its imports pointed at this folder and the few that reach into the old page mended
let js = fs.readFileSync(`${F}/src/${p.kind}.js`, 'utf8').replace(/from '\.\/(kit|hair)\.js'/g, "from './engine/$1.js'").replace('`/${D.slug}/own/logo.webp`', 'D.logo');
if (p.kind == 'bulb') js = js.replaceAll("document.querySelector('.back')", "document.createElement('i')").replaceAll("document.querySelector('.hero')", "document.createElement('i')").replace(/nb = document\.querySelector\('\.name'\)\.getBoundingClientRect\(\)\.bottom - y0; top = .*?; ray\.style\.left/, 'nb = 0; top = 5; ray.style.left');
fs.writeFileSync(out + '/piece.js', js); const opt = { kind: p.kind, short: p.short || say(p.name).toUpperCase(), ...Object.fromEntries(['dial', 'paints', 'paintBg', 'lh'].filter(k => p[k]).map(k => [k, p[k]])), ...p.opt };

const slim = s => say(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const site = {
  kind, ...(type && { type }), style: '', wants: { [first]: 1, gallery: pics.length ? 1 : 0, moving: 1 },
  name: say(p.name), ...(p.full && { full: say(p.full) }), ...(p.at && { at: p.at }), town: town.trim(), state: 'MA', ...(zip && { zip }), ...(p.spot && { spot: say(p.spot) }), ...(more && { area: [town.trim(), more] }), phone: p.phone, ...(p.text && { text: p.text }),
  ...(Object.keys(hours).length && { hours }), ...(extra.length && { hoursNote: extra.join('. ') + '.' }),
  colors: { main: color, second }, fonts: p.fonts, letters: { w: p.w, ...(p.st && { st: p.st }) }, ...(A.logo && { logo: { file: 'logo', plate: A.logo == 'plate' ? 1 : 0 } }),
  piece: { file: 'piece.js', what: '', hint: say(p.hint), back, ink: p.ink, bg: p.bg, opt },
  home: { ...(slim(p.lines.join(' ')) != slim(p.name) && { head: p.lines.map(say) }), say: say(p.say), ...(big && { photo: big }) }, words: p.beats.map(([h, t]) => ({ head: h.map(say), say: say(t) })),
  first, second: first == 'call' ? 'services' : 'call', do: does, actions: { ...(label && first != 'call' && { [first]: { label, ...(Q.bar && { short: Q.bar }) } }) },
  ...(lst.length && { list: lst }), ...(A.asof && { listAsOf: say(A.asof) }), ...(pics.length && { photos: pics.map(([file, alt]) => ({ file, alt: say(alt) })) }), ...(p.book && { book: { with: '', url: p.book[1] } }),
  ask, credit: 1,
};
if (!site.piece.what) site.piece.what = say((js.match(/^\/\/ (.*)/)?.[1] || '').split('. ')[0]) || p.name;
fs.writeFileSync(out + '/site.json', JSON.stringify(site, null, 2).replace(/\[\s+((?:"[^"]*"|\d+),?\s+)+\]/g, m => m.replace(/\s+/g, ' ')) + '\n');
console.log(`Brought over the front page of ${p.name}: the piece, ${pics.length} photos${A.logo ? ', the logo' : ''}, ${lst.reduce((a, g) => a + g.items.length, 0)} things on the list${A.mine ? ' (a guess, the owner has to OK it)' : ''}. “words” in site.json has the three old headlines, use them where they fit.`);
