// Puts every new town and every lookup into private/, chat 2's first and then chat 6's, so no ID moves.
//   node tools/team/gather.mjs [repo folder with work/leads, work/towns and .claude] [private folder]
// It uses chat 2's own apply.mjs. This only lines up chat 6's files the way it wants them. Safe to run again.
import { readFileSync as rd, writeFileSync as wr, existsSync as has, mkdtempSync, mkdirSync, cpSync, rmSync, readdirSync as ls } from 'node:fs';
import { join, resolve } from 'node:path'; import { tmpdir } from 'node:os'; import { execFileSync } from 'node:child_process';
const R = resolve(process.argv[2] || join(import.meta.dirname, '../..')), P = resolve(process.argv[3] || join(R, 'private')), js = f => has(f) ? JSON.parse(rd(f, 'utf8')) : [];
const T = mkdtempSync(join(tmpdir(), 'gather-')), L = join(T, 'work/leads'), N = join(R, 'work/towns'), A = join(R, '.claude/skills/add-town/apply.mjs');
if (!has(A)) throw new Error('Chat 2’s branch isn’t merged: ' + A);
mkdirSync(join(T, 'tools'), { recursive: true }); mkdirSync(join(T, '.claude/skills/add-town'), { recursive: true }); cpSync(join(R, 'work/leads'), L, { recursive: true }); cpSync(P, join(T, 'private'), { recursive: true, filter: f => !/private\/(site|team|photos|files|docs|app)(\/|$)/.test(f) });
cpSync(join(R, 'tools/columns.mjs'), join(T, 'tools/columns.mjs')); cpSync(A, join(T, '.claude/skills/add-town/apply.mjs'));
const towns = js(join(L, 'towns.json')), fixes = js(join(L, 'fixes.json'));
for (const t of js(join(N, 'towns.json'))) { if (!has(join(N, t.dir, 'town.json'))) { console.log(t.n + ' has no list yet'); continue; } cpSync(join(N, t.dir), join(L, t.dir), { recursive: true }); towns.push(t); for (const { website_state, ...x } of js(join(N, t.dir, 'fixes.json'))) fixes.push({ ...x, site: x.site || website_state }); }
wr(join(L, 'towns.json'), JSON.stringify(towns)); wr(join(L, 'fixes.json'), JSON.stringify(fixes));
console.log(execFileSync('node', [join(T, '.claude/skills/add-town/apply.mjs')], { maxBuffer: 1e8 }).toString().split('\n').filter(x => /updated|has no|by hand|:/.test(x)).slice(-30).join('\n'));
for (const f of ls(join(T, 'private'))) if (f.endsWith('.json')) cpSync(join(T, 'private', f), join(P, f)); rmSync(T, { recursive: true, force: true });
// docs/data.json is public, so the parts where.json cuts come out of the working pages too, and so do the files it leaves out.
const where = JSON.parse(rd(join(import.meta.dirname, 'where.json'), 'utf8')); for (const g of ['documents', 'scripts', 'instructions']) for (const [f, X] of Object.entries(where.cut)) { const p = join(P, 'docs', g, f); if (!has(p)) continue; let md = rd(p, 'utf8'); for (const x of X) md = x.startsWith('## ') ? md.split(/^(?=## )/m).filter(q => !q.startsWith(x)).join('') : md.split('\n').filter(l => !l.startsWith(x)).join('\n'); wr(p, md); }
for (const f of where.leaveOut) rmSync(join(P, 'files', f), { force: true });
