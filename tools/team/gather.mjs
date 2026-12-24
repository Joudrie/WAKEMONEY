// Puts every new town and every lookup into private/, then takes out what shouldn't be public.
//   node tools/team/gather.mjs <folder with chat 2's, 6's and 10's files> [private folder]
// The folder holds work/leads, work/towns, work/towns2 and .claude/skills/add-town. PUT-ONLINE.md says how to fill it without merging anything.
// It runs chat 2's own apply.mjs. Chat 2's towns go in first and chat 6's after. A town that's in both comes from chat 6, because those lists were cleaned. Safe to run again.
import { readFileSync as rd, writeFileSync as wr, existsSync as has, mkdtempSync, mkdirSync, cpSync, rmSync, readdirSync as ls } from 'node:fs';
import { join, resolve } from 'node:path'; import { tmpdir } from 'node:os'; import { execFileSync } from 'node:child_process';
import { slug, tail, keysFor } from './pack.mjs'; import { ids } from './calls.mjs';
const here = import.meta.dirname, R = resolve(process.argv[2] || join(here, '../..')), P = resolve(process.argv[3] || join(here, '../../private')), js = f => has(f) ? JSON.parse(rd(f, 'utf8')) : [];
// What every business that's on the site now has its marks saved under. Checked again at the end.
const leads = () => new Map(js(join(P, 'calls.json')).days.flatMap(d => d.l).map(b => [b.i, b.id])), before = keysFor(js(join(P, 'all.json')), leads());
const T = mkdtempSync(join(tmpdir(), 'gather-')), L = join(T, 'work/leads'), FROM = ['work/towns', 'work/towns2'].map(d => join(R, d)), A = join(R, '.claude/skills/add-town/apply.mjs');
if (!has(A)) throw new Error('No chat 2 files in ' + R + '. See step 2 in work/team-site/PUT-ONLINE.md.');
mkdirSync(join(T, 'tools'), { recursive: true }); mkdirSync(join(T, '.claude/skills/add-town'), { recursive: true }); mkdirSync(join(T, 'private')); cpSync(join(R, 'work/leads'), L, { recursive: true }); for (const f of ls(P)) if (f.endsWith('.json')) cpSync(join(P, f), join(T, 'private', f));
for (const f of ['columns.mjs', 'sheet.py']) cpSync(join(here, '..', f), join(T, 'tools', f)); cpSync(A, join(T, '.claude/skills/add-town/apply.mjs'));
const six = FROM.flatMap(N => js(join(N, 'towns.json')).map(t => ({ ...t, N }))).filter(t => has(join(t.N, t.dir, 'town.json')) || console.log(t.n + ' has no list yet')), names = new Set(six.map(t => t.n)), towns = js(join(L, 'towns.json')).filter(t => !names.has(t.n)), fixes = js(join(L, 'fixes.json'));
// Two chats can look up the same place. apply.mjs takes the one that looked twice.
for (const { N, ...t } of six) { rmSync(join(L, t.dir), { recursive: true, force: true }); cpSync(join(N, t.dir), join(L, t.dir), { recursive: true }); towns.push(t); for (const { website_state, ...x } of js(join(N, t.dir, 'fixes.json'))) fixes.push({ ...x, site: x.site || website_state }); }
wr(join(L, 'towns.json'), JSON.stringify(towns)); wr(join(L, 'fixes.json'), JSON.stringify(fixes));
console.log(execFileSync('node', [join(T, '.claude/skills/add-town/apply.mjs'), '--anyway'], { maxBuffer: 1e8 }).toString().split('\n').filter(x => /updated|No business|by hand|^ +\S.*: \D/.test(x)).slice(-30).join('\n'));
for (const f of ls(join(T, 'private'))) cpSync(join(T, 'private', f), join(P, f)); rmSync(T, { recursive: true, force: true });

// Everything here ends up public. Chat 6's rules, for every town:
// an address that only comes from a loan or nonprofit record is often somebody's house, and a free mail address with no trade in it could be somebody's own.
const FREE = /@(.*\.)?(gmail|gmal|googlemail|yahoo|hotmail|aol|comcast|verizon|outlook|icloud|msn|live|att|me|rcn|sbcglobal|ymail|rocketmail|mac|earthlink|proton|protonmail|pm|charter|myfairpoint|fairpoint|tds|metrocast|rr|roadrunner|netzero|juno|gmx|mail|optonline|cox|bellsouth|prodigy|mindspring|netscape|worldnet|excite|email|usa|zoho|inbox|conversent|galaxyinternet|shore|gis|tiac|attbi|mediaone|netway|worldpath|ttlc|adelphia|spectrum|frontier|frontiernet|windstream|q|centurylink|suddenlink)\.[a-z.]+$/i;
const TRADE = /auto(?!n)|motors?(?![a-z]*ola)|tires?$|towing|garage|collision|plumbing|heating|hvac|electric|roofing|construct|contract(or|ing)|builders?|building|remodel|painting|landscap|lawncare|treeservice|treecare|masonry|fence|flooring|tileand|cleaning|cleaners|salon|hair|nails|barbershop|beauty|dayspa|medspa|lashes|skincare|tattoo|pizza|restaurant|cafe|coffee|bakery|cakes|catering|grill|kitchen|market|liquor|store|(?<!bi)shop|boutique|jewel|florist|flowers|dental|dentist|orthodon|chiro|massage|wellness|therapy|yoga|pilates|fitness|dance|karate|martialarts|studio|photo|printing|designs?$|lawoffice|lawfirm|lawgroup|legal|accounting|taxservice|insurance|realty|realtor|realestate|properties|daycare|childcare|preschool|learning|school|academy|petcare|grooming|veterin|marine$|movers|transport|limo|taxi|travel|clinic|optical|glass|cabinets?|woodwork|carpentry|repair|services?$|office|info$|^info|company|llc/i;
const MAIL = /[\w.+-]+(?:@|%40)[\w-]+\.[\w.]+/g, fine = e => !FREE.test(e) || TRADE.test(e.split('@')[0]);
const all = js(join(P, 'all.json')), facts = js(join(P, 'facts.json')), cards = new Set(js(join(P, 'calls.json')).days.flatMap(d => d.l).map(b => b.i)), same = new Map(), n = { a: 0, e: 0 };
for (const b of all) { const k = slug(b.n) + '-' + (b.tn || 0); same.set(k, (same.get(k) || 0) + 1); }
all.forEach((b, i) => {
  // Places with the same name are told apart by their address. That part of the name is written down first, so no mark gets lost.
  if (!b.hk && same.get(slug(b.n) + '-' + (b.tn || 0)) > 1) b.hk = tail(b);
  if (cards.has(i)) return; const f = facts[i] || {};                 // somebody looked these up by hand
  if (b.a && (f.l || !f.o && b.t == 'Civic organization') && !/^Yes/.test(b.k)) { b.a = ''; n.a++; }
  if (b.e && !fine(b.e)) { b.e = ''; n.e++; }
  for (const k of ['n', 'w', 'u']) if (/@|%40/.test(b[k] || '')) b[k] = b[k].replace(MAIL, m => fine(m.replace('%40', '@')) ? m : '');
  if (f.s && /@|%40/.test(f.s) && f.s.match(MAIL)) { delete f.s; delete b.S.fb; }
});
{ const now = keysFor(all, leads()); let held = 0; before.forEach((k, i) => { if (now[i] !== k) { all[i].ky = k; held++; } }); if (held) console.log(held + ' places kept the name their marks are saved under.'); }
// What to say first about their website, and what to offer. Only for a place that passed its last look.
{ const at = ids(all, js(join(P, 'towns.json'))), best = new Map(); for (const x of fixes) if ((x.looks || 1) >= (best.get(x.id)?.looks || 1)) best.set(x.id, x); let said = 0;
  for (const x of best.values()) { const b = all[at.get(x.id)]; if (!b) continue; delete b.wr; delete b.of; if (/^(yes|probably)$/.test(x.open) && !/^(fine|ask)$/.test(x.site) && !x.skip && x.wrong) { b.wr = x.wrong; if (x.offer) b.of = x.offer; said++; } } console.log(said.toLocaleString('en-US') + ' places have what to say and what to offer.'); }
wr(join(P, 'all.json'), JSON.stringify(all)); wr(join(P, 'facts.json'), JSON.stringify(facts)); console.log(`Taken out: ${n.a.toLocaleString('en-US')} addresses and ${n.e.toLocaleString('en-US')} emails that could be somebody's own.`);
// The parts where.json cuts come out of the working pages too, and so do the files it leaves out.
const where = js(join(here, 'where.json')); for (const g of ['documents', 'scripts', 'instructions']) for (const [f, X] of Object.entries(where.cut)) { const p = join(P, 'docs', g, f); if (!has(p)) continue; let md = rd(p, 'utf8'); for (const x of X) md = x.startsWith('## ') ? md.split(/^(?=## )/m).filter(q => !q.startsWith(x)).join('') : md.split('\n').filter(l => !l.startsWith(x)).join('\n'); wr(p, md); }
for (const f of where.leaveOut) { rmSync(join(P, 'files', f), { force: true }); const a = join(P, 'app/app.js'); if (has(a)) wr(a, rd(a, 'utf8').replace(new RegExp(`'${f.replace(/\./g, '\\.')}':\\[[^\\]]*\\],?`), '')); }
