// Builds the new team site.
//   node tools/site.mjs open                      first, so private/ has the working files
//   node tools/team/build.mjs [out] [private]     out is private/site unless you say another folder
// It writes index.html and a folder called team/ into out. files/, photos/, demo/ and questions/ stay where they are, next to it.
import { readFileSync as rd, writeFileSync as wr, readdirSync as ls, mkdirSync, copyFileSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path'; import { execFileSync } from 'node:child_process'; import { gzipSync } from 'node:zlib'; import { createHash } from 'node:crypto';
import { slug } from './pack.mjs'; import { hook } from './engine.mjs'; import { load, check } from './guides.mjs';
const here = import.meta.dirname, P = process.argv[3] || join(here, '../../private'), O = process.argv[2] || join(P, 'site'), T = join(O, 'team'), txt = f => rd(f, 'utf8'), js = f => JSON.parse(txt(f)), site = f => join(here, 'site', f);
rmSync(T, { recursive: true, force: true }); mkdirSync(T, { recursive: true });
try { console.log(execFileSync('node', [join(here, 'split.mjs'), T, P], { stdio: 'pipe' }).toString().split('\n').filter(l => /^Front pages/.test(l)).join('\n')); } catch (e) { console.error(String(e.stderr).match(/Error: [\s\S]*?(?=\n    at )/)?.[0] || String(e.stderr)); process.exit(1); }

// Some parts of old pages don't belong here anymore. where.json lists them: a heading takes its whole part out, anything else takes out that one line.
const where = js(join(here, 'where.json')), cut = (f, md) => { for (const x of where.cut[f] || []) md = x.startsWith('## ') ? md.split(/^(?=## )/m).filter(p => !p.startsWith(x)).join('') : md.split('\n').filter(l => !l.startsWith(x)).join('\n'); return md; };
const docs = ['documents', 'scripts', 'instructions'].flatMap(g => ls(join(P, 'docs', g)).filter(f => f.endsWith('.md')).sort().map(f => ({ g, f, md: cut(f, txt(join(P, 'docs', g, f))) })));
const guides = load(), bad = check(guides, join(P, 'docs')); if (bad.length) throw new Error('Guides: ' + bad.join('; '));

// The lines the new screens borrow from chat 4's pages. If one gets a new name, the build says so.
for (const [f, L] of Object.entries({ '0-book-it.md': ['they have no website', 'their website is down', 'They ask again', 'They only want the link', 'Two days later', 'Text the owner', "The owner's not in", 'Nobody picks up'], '0a-close-it.md': ['One place', 'More than one', "3. If it's too much"] })) { const md = docs.find(d => d.f === f)?.md || ''; for (const x of L) if (!md.split('\n').some(l => /^(\*\*|#)/.test(l) && l.replace(/’/g, "'").toLowerCase().includes(x.toLowerCase()))) throw new Error(`${f} has no part called "${x}" anymore. The new screens use it: fix it in tools/team/site/shell.js.`); }
const files = ls(join(P, 'files')).filter(f => !where.leaveOut.includes(f)).sort(), photos = ls(join(P, 'photos')).sort(); const lost = [...docs.map(d => d.f).filter(f => !where.pages[f]), ...files.filter(f => !where.files[f])]; if (lost.length) { console.error('These have no home. Give each one a line in tools/team/where.json: ' + lost.join(', ')); process.exit(1); }
const cols = js(join(T, 'cols.json')); rmSync(join(T, 'cols.json'));
const M = js(join(T, 'map.json')), stat = cols.towns.map(n => { const t = M.towns.find(t => t.n === n) || M.towns.find(t => t.f === slug(n)); return { n, f: t.f, c: t.c, g: t.g, l: t.l, r: t.r, w: t.w, ...(t.by ? { by: t.by } : {}) }; });
const core = { styles: existsSync(join(O, 'templates/index.html')) ? 1 : 0, binder: existsSync(join(O, 'binder/index.html')) ? existsSync(join(O, 'binder/Binder.pdf')) ? 2 : 1 : 0, stat, camStarted: M.cam, docs, guides, where, files, photos, cols, prices: js(join(P, 'prices.json')), script: js(join(P, 'script.json')), batch: js(join(P, 'batch.json')).map(({ x, m, s, l, j, ...b }) => ({ ...b, ...(typeof j == 'number' ? { j } : {}) })), money: js(join(here, 'prices.json')) };
// Nothing private goes out. These are checked in every file that's written.
delete core.where.how; delete core.money.how; const all = JSON.stringify(core), never = [/\bcommissions?\b/i, /\byour pay\b/i, /what to pay\b/i, /paying cam/i];
for (const r of never) for (const [n, t] of [...docs.map(d => [d.f, d.md]), ...guides.map(g => [g.id, JSON.stringify(g)]), ['shell.js', txt(site('shell.js'))]]) if (r.test(t)) throw new Error(`${n} talks about what callers get paid (${r}). Take it out, or add it to cut in tools/team/where.json.`);
for (const g of guides) if (/first month free/i.test(JSON.stringify(g))) throw new Error(g.id + ' says first month free');
const hide = existsSync(join(P, 'keep-out.txt')) ? txt(join(P, 'keep-out.txt')).split('\n').map(x => x.trim()).filter(Boolean) : [];
wr(join(T, 'core.json'), all);
const mod = f => txt(join(here, f)).replace(/^export /gm, '').replace(/^import .+$/gm, '');
const engine = hook(txt(join(P, 'app/maker.js')), txt(join(P, 'app/app.js')));
const code = `(()=>{\n${mod('pack.mjs')}\n${mod('map.js')}\n${txt(site('boot.js'))}\nconst startEngine=()=>{\n${engine}\n{\n${txt(site('pics.js'))}\n${txt(site('shell.js'))}\n}}}\n})();\n`;
wr(join(T, 'app.js'), code); try { execFileSync('node', ['--check', join(T, 'app.js')], { stdio: 'pipe' }); } catch (e) { console.error(String(e.stderr).slice(0, 700)); process.exit(1); }
wr(join(T, 'app.css'), txt(join(P, 'app/app.css')) + '\n' + txt(join(here, 'map.css')) + '\n' + txt(site('shell.css')));
copyFileSync(site('font.woff2'), join(T, 'font.woff2')); copyFileSync(site('font-license.txt'), join(T, 'font-license.txt'));
// A new version of a file gets a new address, so a phone never mixes old and new.
const v = f => createHash('sha1').update(rd(join(T, f))).digest('hex').slice(0, 8), V = Object.fromEntries(['app.js', 'app.css', 'core.json', 'leads.json', 'names.json', 'map.json', ...ls(join(T, 'towns')).map(f => 'towns/' + f)].map(f => [f, v(f)]));
wr(join(O, 'index.html'), txt(site('index.html')).replace('/*HOME*/', () => txt(site('home.css'))).replace('__V__', () => JSON.stringify(V)).replaceAll('__CSS__', V['app.css']).replaceAll('__JS__', V['app.js']).replaceAll('__CORE__', V['core.json']).replaceAll('__LEADS__', V['leads.json']));
const every = ls(T, { recursive: true }).filter(f => /\.(json|js|css)$/.test(f)); for (const f of every) { const s = txt(join(T, f)).toLowerCase(); for (const x of hide) if (s.includes(x.toLowerCase())) throw new Error('Something in private/keep-out.txt is in ' + f); }
const kb = f => Math.round(gzipSync(rd(join(f == 'index.html' ? O : T, f))).length / 1024), first = ['index.html', 'app.css', 'app.js', 'core.json', 'leads.json'].map(f => [f, kb(f)]); first.push(['font.woff2', Math.round(rd(join(T, 'font.woff2')).length / 1024)]);
console.log('First open: ' + first.map(([f, k]) => `${f} ${k}`).join(', ') + ' KB sent, ' + first.reduce((n, x) => n + x[1], 0) + ' KB in all.');
