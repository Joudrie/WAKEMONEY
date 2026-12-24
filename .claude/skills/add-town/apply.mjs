// Puts what's in work/leads/ into private/: the new towns, then everything the one by one lookups found. Then scores it all again.
//   node tools/site.mjs open && node .claude/skills/add-town/apply.mjs && python3 tools/sheet.py && node tools/site.mjs build
// Safe to run again. work/leads/towns.json has the new towns, work/leads/<town>/town.json their businesses, work/leads/fixes.json the lookups.
import { readFileSync as rd, writeFileSync as wr, existsSync as has } from 'node:fs';
import { join } from 'node:path';
import { execFileSync as run } from 'node:child_process';
const R = join(import.meta.dirname, '..', '..', '..'), P = f => join(R, 'private', f), W = f => join(R, 'work', 'leads', f), J = f => JSON.parse(rd(f, 'utf8')), put = (f, x) => wr(P(f), JSON.stringify(x, null, 1)), cols = (...a) => run('node', [join(R, 'tools', 'columns.mjs'), ...a], { stdio: ['ignore', 'pipe', 'inherit'] });
const code = t => t.code || t.n.replace(/ /g, '').slice(0, 3); // a town whose first three letters are taken gets its own "code" in towns.json

// 1. New towns go on the end, so nobody's ID changes.
for (const t of has(W('towns.json')) ? J(W('towns.json')) : []) {
  const f = W(t.dir + '/town.json'); if (!has(f)) { console.log(t.n, 'has no town.json yet, skipped'); continue; }
  const T = J(P('towns.json')), i = T.findIndex(x => x.n == t.n), row = { n: t.n, busy: t.busy, ...(t.park ? { park: t.park } : {}), ...(t.code ? { code: t.code } : {}) };
  if (i < 0 && t.code && code(t) != t.n.replace(/ /g, '').slice(0, 3) && has(join(R, 'tools/sheet.py')) && !/\bcode\b['"]/.test(rd(join(R, 'tools/sheet.py'), 'utf8')) && !process.argv.includes('--anyway')) { console.log(t.n, 'left out: tools/sheet.py has to read the towns\' own "code" first, or it stops. The one line is in work/2-status.md.'); continue; }
  if (i < 0) T.push(row); else T[i] = row; wr(P('towns.json'), JSON.stringify(T, null, 1));
  if (new Set(T.map(code)).size < T.length) throw new Error(t.n + ' starts with the same three letters as another town, so their IDs would clash. Give it its own "code" in towns.json, three letters nobody uses. CODE in tools/sheet.py has to read it too.');
  if (i < 0) cols('add', f); // a town that's already in keeps its rows
}

// 2. The lookups.
const A = J(P('all.json')), F = J(P('facts.json')), T = J(P('towns.json')), C = J(P('calls.json')), X = has(W('fixes.json')) ? J(W('fixes.json')) : [];
const id = new Map(), n = T.map(() => 0); A.forEach((a, i) => { const t = a.tn || 0; id.set(`${code(T[t])}-${++n[t]}`, i); });
const card = new Map(C.days.flatMap(d => d.l.map(b => [b.i, b]))), look = [], gone = new Set(); let done = 0;
const day = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const twice = new Map(); for (const x of X) twice.set(x.id, Math.max(twice.get(x.id) || 1, x.looks || 1)); // two chats can have the same name in the list: the one with the second look wins
for (const x of X.filter(x => (x.looks || 1) >= twice.get(x.id))) {
  const i = id.get(x.id); if (i === undefined) { console.log('No business has the ID', x.id); continue; } if (x.name && x.name != A[i].n) throw new Error(`${x.id} is ${A[i].n} here but ${x.name} in fixes.json. The list moved, so nothing was changed.`);
  const a = A[i], b = card.get(i), skip = x.skip || '';
  if (b) { // It has a card in Leads. The card's own words win there, so only drop a card when there is no front page behind it.
    const bad = ['no', 'moved'].includes(x.open) || x.site == 'fine' || skip; if (bad && !b.fp) gone.add(i); else { if (bad) look.push(`${b.n}: ${x.note}`); if (x.phone && x.phone_ok != 'no' && x.phone.replace(/\D/g, '') != (b.p || '').replace(/\D/g, '')) look.push(`${b.n}: we have ${b.p || 'no phone'}, the lookup says ${x.phone}`); if (!bad) continue; }
  }
  a.vo = x.open; a.k = x.open == 'no' ? 'Yes, closed' : x.open == 'moved' ? 'Yes, moved' : `Yes, looked up ${day(x.date)}`; a.p = x.phone_ok == 'no' && !x.phone ? a.p : x.phone; a.ph = { site: 0, listed: 1, no: 2 }[x.phone_ok] ?? 2; a.q = x.site; if (x.website || ['none', 'page'].includes(x.site)) a.u = x.website || '';
  if (x.site == 'fine') a.c = 'RED'; else if (a.c == 'RED' && !skip) a.c = 'GREEN';
  a.w = [x.note, x.stars && !/stars/i.test(x.note) ? x.stars.replace(/^(\d(?:\.\d)?) \((\d+)\)$/, (m, s, c) => `${(+s).toFixed(1)} stars, ${c} reviews.`) : ''].filter(Boolean).join(' ') + (/^chain/.test(skip) ? '; chain' : /^part of/.test(skip) ? '; part of a larger company' : /^(not a business|sells only)/.test(skip) ? '; not a website buyer' : '');
  if (/^same as/.test(skip)) F[i].d = 1; if (x.page) F[i].s = x.page; done++;
}
// 3. Email addresses that look like somebody's own come off (mail.py made the list). Phones stay.
let off = 0; const NM = has(W('no-mail.json')) ? J(W('no-mail.json')) : {};
for (const [k, name] of Object.entries(NM)) { const i = id.get(k); if (i === undefined) continue; if (A[i].n != name) throw new Error(`${k} is ${A[i].n} here but ${name} in no-mail.json. The list moved, so nothing was changed.`); for (const b of [A[i], card.get(i)]) if (b?.e) { b.e = ''; off++; } }
for (const [k, name] of Object.entries(has(W('no-address.json')) ? J(W('no-address.json')) : {})) { const i = id.get(k); if (i !== undefined && A[i].n == name) for (const b of [A[i], card.get(i)]) if (b?.a) b.a = ''; } // street addresses we don't print
if (off) console.log(off, 'email addresses that looked like somebody\'s own taken off.');
for (const d of C.days) d.l = d.l.filter(b => !gone.has(b.i));
put('all.json', A); put('calls.json', C); wr(P('facts.json'), JSON.stringify(F)); console.log(String(cols()).trim());
console.log(done, 'businesses updated from', X.length, 'lookups.', gone.size, 'cards without a front page taken out of Leads.'); if (look.length) console.log('These have a front page, so look at their card by hand:\n  ' + look.join('\n  '));
