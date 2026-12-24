// node --test tools/team/split.test.mjs     (after split.mjs) Nothing got lost or changed on the way into the small files.
import test from 'node:test'; import assert from 'node:assert/strict';
import { readFileSync as rd } from 'node:fs'; import { join } from 'node:path'; import { unpack, slug } from './pack.mjs';
const P = join(import.meta.dirname, '../../private'), O = process.env.OUT || join(P, 'team'), js = (d, f) => JSON.parse(rd(join(d, f), 'utf8'));
const all = js(P, 'all.json'), batch = js(P, 'batch.json'), cols = js(P, 'cols.json'), calls = js(P, 'calls.json'), T = cols.towns.map(n => unpack(js(O, `towns/${slug(n)}.json`)));
// The old site's own way of naming each business, copied from its app.js, so this isn't checking our copy against itself.
const oldKeys = () => { const sl = n => n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 44).replace(/-$/, '') || 'x', leadAt = new Map(calls.days.flatMap(x => x.l).map(b => [b.i, b])), G = new Map(), K = []; all.forEach((a, i) => { const s = sl(a.n) + '-' + (a.tn || 0); G.has(s) ? G.get(s).push(i) : G.set(s, [i]) }); for (const [s, L] of G) for (const i of L) { let k = s; if (L.length > 1) { let h = 7; for (const c of (all[i].a || '') + all[i].n) h = h * 31 + c.charCodeAt(0) >>> 0; k += '-' + h.toString(36).slice(-4) } K[i] = leadAt.get(i)?.id || k } return K };
test('every business is there, the same as before', () => {
  const K = oldKeys(); assert.equal(T.reduce((n, t) => n + t.length, 0), all.length);
  cols.towns.forEach((n, t) => { const want = all.map((a, i) => [a, i]).filter(([a]) => (a.tn || 0) === t).sort((x, y) => x[0].S.o - y[0].S.o);
    want.forEach(([a, i], j) => { const g = T[t][j], { b, ...rest } = a; assert.equal(g.key, K[i], a.n); assert.deepEqual(g.S, a.S, a.n); if (b == null) { const { key, ...h } = g; assert.deepEqual(h, rest, a.n) } else for (const k of ['n', 'p', 'a', 'w', 't', 'c']) assert.equal(g[k], batch[b][k] ?? a[k], a.n + ' ' + k) }) });
});
test('the names for the search box line up with the lists', () => js(O, 'names.json').forEach((L, t) => assert.deepEqual(L, T[t].map(b => b.n))));
test('every lead carries its own business', () => { for (const d of js(O, 'leads.json').days) for (const b of d.l) { assert.equal(b.z.key, b.id); assert.equal(b.z.a, (all[b.i].b == null ? all[b.i].a : batch[all[b.i].b].a)); } });
test('no old prices, no loan facts', () => { for (const d of js(O, 'leads.json').days) for (const b of d.l) for (const k of ['x', 'm', 's']) assert.ok(!(k in b), b.n + ' ' + k); for (const t of T) for (const b of t) for (const k of ['x', 'm', 'l', 'h', 'd', 'v']) assert.ok(!(k in b), b.n + ' ' + k) });
test('the map counts match', () => { const M = js(O, 'map.json'); cols.towns.forEach((n, t) => { const m = M.towns.find(x => x.n === n); assert.equal(m.c, T[t].length); assert.equal(m.g, T[t].filter(b => b.S.t >= 65).length); assert.equal(m.f, slug(n)) }) });
