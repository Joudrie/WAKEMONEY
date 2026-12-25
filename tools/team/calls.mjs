// Turns chat 2's call plan (work/leads/call-plan.json) into the days the cards and "Day by day" show.
// A place that already had a card keeps its photo, front page and email. What to say about their website, who to ask for, the phone and the offer come from the plan, because it's newer.
// Cards that aren't in the plan stay, on a day of their own at the end, so a mark made on one is never lost.
import { checked } from './pack.mjs';
const LATER = '2099-01-01', ST = { down: 'lost', page: 'page', uc: 'uc', none: 'none', old: 'old' };
const phone = p => { const d = p.replace(/\D/g, '').slice(-10); return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`; }, end = s => s && !/[.!?]$/.test(s) ? s + '.' : s || '', up = s => s ? s[0].toUpperCase() + s.slice(1) : '';
const stars = s => { const m = (s || '').match(/^(\d(?:\.\d)?) \((\d+)\)$/); return m ? `${(+m[1]).toFixed(1)} stars, ${m[2]} reviews. ` : ''; }, start = t => (m => `${m[1]}:${m[2] || '00'}`)(t.match(/^(\d+)(?::(\d+))?/));
// A place can go by a new name. Chat 2 writes it down in plan.json, under "name". It only counts when fixes.json looked up that same ID under the name our list has, so a list that moved still stops the build.
export const newNames = ({ settings = {}, fixes = [], all, towns }) => {
  const id = ids(all, towns), seen = new Map(fixes.map(x => [x.id, x.name])), out = new Map();
  for (const [k, n] of Object.entries(settings.name || {})) { const i = id.get(k); if (i == null || (seen.get(k) || '').trim() !== all[i].n.trim()) throw new Error(`plan.json calls ${k} "${n}", but the list has ${all[i]?.n || 'nobody'} there and the lookup was for ${seen.get(k) || 'nobody'}. The list moved.`); out.set(i, n); }
  return out;
};
export const ids = (all, towns) => { const id = new Map(), n = towns.map(() => 0); all.forEach((a, i) => { const t = a.tn || 0; id.set(`${towns[t].code || towns[t].n.replace(/ /g, '').slice(0, 3)}-${++n[t]}`, i); }); return id; };
const was = n => { const m = n.match(/^(.+?) \(was (.+)\)$/); return m ? [m[1], m[2]] : [n, '']; };
export const planDays = ({ plan, names = new Map(), demos = new Map(), online = () => true, all, full, towns, kinds, calls, keys }) => {
  // A place with a new demo and no card yet gets one from the demo's card: what we found, who to ask for, their pages. Not its short name, and not its email or address, because ours are cleaned.
  const from = i => { const c = demos.get(i); if (!c) return {}; const { id, ID, i: _, j, e, a, ph, town, sw, sc, ...rest } = c; return Object.fromEntries(Object.entries(rest).filter(([, v]) => v != null)); };
  const id = ids(all, towns);
  const had = new Map(calls.days.flatMap(d => d.l).map(b => [b.i, b])), used = new Set(), days = new Map(); let j = 0;
  for (const p of plan.filter(p => p.day)) {
    const i = id.get(p.id), a = full[i]; if (i == null || all[i].n.trim() !== p.name && names.get(i) !== p.name) throw new Error(`The call plan says ${p.id} is ${p.name}, and the list says ${a?.n}. Run plan.py again, or put the towns in with gather.mjs first.`);
    const [now, before] = was(names.get(i) || ''), old = had.get(i) || from(i), sure = p.open == 'yes', who = p.ask || ''; used.add(i);
    const b = { cl: 0, lk: 1, ig: '', r: '', lp: '', ...old, id: old.id || keys[i], i, j: ++j, h: start(p.time), n: now || old.n || a.n, t: old.t || p.kind, p: phone(p.phone), ask: who || 'the owner', o: who, w: ((before ? `Used to be ${before}. ` : '') + end(p.wrong) + ' ' + stars(p.stars)).trim(), k: end(p.wrong), c: sure ? 1 : 0,
      f: sure ? `✓ Proof they’re open: ${end(p.why)}` : `${end(up(p.why))} Start with “Are you open today?”`, hr: end(p.time) + (p.hours ? ` Their hours: ${end(p.hours)}` : ''), of: up(end(p.offer)), a: a.a, e: old.e || a.e || '', fb: old.fb || (/facebook/.test(a.S.fb || '') ? a.S.fb : ''), ig: old.ig || (/instagram/.test(a.S.fb || '') ? a.S.fb : ''), st: ST[p.site], sc: p.score, d: p.day, ...(p.fp || demos.get(i)?.fp ? { fp: p.fp || demos.get(i).fp, cl: old.fp ? old.cl : demos.get(i)?.cl || 0 } : {}) };
    if (!days.has(p.date)) days.set(p.date, { d: p.date, day: p.day, n: new Date(p.date + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }).replace(',', ''), l: [], g: new Map() }); const D = days.get(p.date); D.l.push(b);
    if (!D.g.has(p.group)) D.g.set(p.group, [p.time, p.line]);
  }
  const out = [...days.values()].map(({ g, ...d }) => ({ ...d, what: [...g.keys()], x: [...g].map(([k, [t, l]]) => `${k}. Call ${t}. Say: “${l}”`).join(' ') }));
  const more = [...demos.keys()].filter(i => !used.has(i) && !had.has(i)).map(i => { const c = from(i), a = full[i]; return { cl: 0, lk: 1, ig: '', fb: '', r: '', hr: '', lp: '', w: a.w, k: a.wr || a.w, f: '', c: 0, ask: 'the owner', o: '', ...c, id: keys[i], i, h: '', n: c.n || a.n, t: c.t || a.t, p: c.p || a.p, a: a.a, e: a.e || '', sc: a.S.t }; });
  for (const [i, b] of had) if (!used.has(i) && !b.fp && demos.has(i)) had.set(i, { ...b, fp: demos.get(i).fp, cl: demos.get(i).cl || 0 });
  const rest = [...[...had.values()].filter(b => !used.has(b.i)).sort((a, b) => a.j - b.j), ...more], good = b => checked(full[b.i]) == 2 || more.includes(b), ok = rest.filter(good), no = rest.filter(b => !good(b));
  for (const [name, x, L, off] of [['Extra', 'Not on a day yet. They passed the lookup, so use them if you finish early.', ok, 0], ['Look first', 'These had a card before, but the lookup found a good website, a move, or no proof they’re open. Look at them yourself before you call.', no, 1]]) if (L.length) out.push({ d: off ? '2099-01-02' : LATER, day: 0, n: name, x, l: L.map(b => ({ ...b, j: ++j, ...(off ? { off: 1 } : {}) })) });
  for (const d of out) for (const b of d.l) { if (b.fp && !online(b.fp)) delete b.fp; if (b.cl && !(b.fp && online(b.fp + 'clip.mp4'))) b.cl = 0; }
  return out;
};
