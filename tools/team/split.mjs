// Splits the one big list into small files, so the site opens fast and a town loads only when it's opened.
//   node tools/site.mjs open          first, so private/ has the working files
//   node tools/team/split.mjs [out] [private]   writes the files, private/team unless you say another folder
// Out: map.json (every border and who has it), leads.json (the day-by-day calls and what each card needs),
//      names.json (for the search box, loads on the first tap), towns/<town>.json (one list each)
import { existsSync as has, readFileSync as rd, writeFileSync as wr, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { planDays, newNames } from './calls.mjs'; import { demoCards, online } from './demos.mjs'; import { pack, slug, keysFor, checked } from './pack.mjs';
const here = import.meta.dirname, P = process.argv[3] || join(here, '../../private'), O = process.argv[2] || join(P, 'team'), js = f => JSON.parse(rd(f, 'utf8'));
const all = js(join(P, 'all.json')), batch = js(join(P, 'batch.json')), calls = js(join(P, 'calls.json')), cols = js(join(P, 'cols.json')), who = js(join(here, 'who.json')), B = js(join(here, 'borders.json'));
const OLD = ['x', 'm', 's', 'l', 'j'];                                    // the old prices by type

rmSync(join(O, 'towns'), { recursive: true, force: true }); mkdirSync(join(O, 'towns'), { recursive: true });
const sizes = [], put = (f, o) => { const s = JSON.stringify(o); wr(join(O, f), s); sizes.push([f, s.length, gzipSync(s).length]); };

// A place that was checked by hand has better words in batch.json. The app used to mix them in every time.
const full = all.map(({ b, hk, ky, ...a }) => { if (b == null) return a; const h = Object.fromEntries(Object.entries(batch[b]).filter(([k]) => !OLD.includes(k))); return { ...a, ...h, q: a.q, i: a.i }; });
// The names chat 2 brought up to date. Marks stay under the old short name, because that's what's saved on the phones.
const PLAN = process.env.PLAN || join(here, '../../work/leads/call-plan.json'), near = f => { const p = join(PLAN, '..', f); return has(p) ? js(p) : undefined; }, names2 = has(PLAN) ? newNames({ settings: near('plan.json'), fixes: near('fixes.json'), all, towns: js(join(P, 'towns.json')) }) : new Map(); for (const [i, n] of names2) full[i].n = n;
const lead = new Map(calls.days.flatMap(d => d.l).map(x => [x.i, x.id])), keys = keysFor(all, lead);
const names = [], count = [];
cols.towns.forEach((n, t) => {
  const ix = []; all.forEach((a, i) => { if ((a.tn || 0) === t) ix.push(i); });
  ix.sort((x, y) => all[x].S.o - all[y].S.o);
  put(`towns/${slug(n)}.json`, { town: n, t, ...pack(ix.map(i => ({ ...full[i], key: keys[i], gi: i }))) });
  names.push({ n: ix.map(i => full[i].n), g: ix, i: ix.map(i => full[i].i), c: ix.map(i => 'GYCR'.indexOf(full[i].c[0])).join(''), k: Object.fromEntries(ix.flatMap((i, j) => keys[i] === slug(full[i].n) + '-' + t ? [] : [[j, keys[i]]])) }); count.push({ n: ix.length, g: ix.filter(i => all[i].S.t >= 65).length, l: ix.filter(i => all[i].S.t >= 65 && checked(full[i])).length, r: ix.filter(i => checked(full[i]) == 2).length });
});
put('names.json', names);
const plan = has(PLAN) ? js(PLAN) : [], demos = demoCards(process.env.DEMOS, all, js(join(P, 'towns.json'))), live = online([...plan.map(p => p.fp), ...calls.days.flatMap(d => d.l.map(b => b.fp)), ...[...demos.values()].map(c => c.fp)].filter(Boolean).flatMap(u => [u, u + 'clip.mp4'])); console.log(`Front pages: ${[...live].filter(u => u.endsWith('/')).length} are online. ${[...demos.values()].filter(c => !live.has(c.fp)).length} more are made and not up yet.`);
const base = has(PLAN) ? planDays({ plan, names: names2, demos, online: u => live.has(u), all, full, towns: js(join(P, 'towns.json')), kinds: cols.cols[0].o, calls, keys }) : calls.days;
const days = base.map(d => ({ ...d, l: d.l.map(b => { const c = { ...b }; if ('x' in c && 'm' in c) for (const k of ['x', 'm', 's']) delete c[k]; return { ...c, z: { ...full[b.i], key: keys[b.i], gi: b.i } }; }) }));
put('leads.json', { days });

// One list can cover a few small towns. who.json says which, under lists.
const shared = new Map(Object.entries(who.lists || {}).flatMap(([l, L]) => L.map(n => [n, l]))), nice = t => t.n + (t.s && !t.n.endsWith(' NH') ? ' NH' : ''), seen = new Set(), at = new Map(cols.towns.map((n, i) => [n, i]));
// Any other word is a caller's first name, and the town is theirs.
const by = w => !w || /^(sean|cam|next|later)$/.test(w) ? { w: w || '' } : { w: 'call', by: w };
for (const [n, w] of Object.entries(who.towns)) if (!/^[A-Za-z][A-Za-z .'-]{0,20}$/.test(w)) throw new Error(`${n} says "${w}". Use sean, cam, next, later or a first name.`);
const towns = B.towns.map(t => { const n = nice(t), i = at.get(n) ?? at.get(shared.get(n)); seen.add(n); return { n, d: t.d, x: t.x, y: t.y, r: t.r, ...by(who.towns[n]), ...(i == null ? {} : { t: i, f: slug(cols.towns[i]), ...count[i].n ? { c: count[i].n, g: count[i].g, l: count[i].l, r: count[i].r } : {} }) }; });
for (const n of [...Object.keys(who.towns), ...cols.towns]) if (!seen.has(n) && !(who.lists || {})[n]) throw new Error(`${n} isn't on the map. Is it spelled like the Census does?`);
put('map.json', { w: B.w, h: B.h, cam: who.camStarted, towns });
const { towns: _, ...rest } = cols; put('cols.json', { towns: cols.towns, ...rest });
for (const [f, a, b] of sizes) console.log(f.padEnd(24), String(Math.round(a / 1024)).padStart(5) + ' KB', String(Math.round(b / 1024)).padStart(5) + ' KB sent');
