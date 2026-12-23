// Builds the open team site in docs/ from the working files in private/. No password.
//   node tools/site.mjs build   private/ -> docs/
//   node tools/site.mjs open    docs/ -> private/, to start work on a new computer
import { readFileSync as rd, writeFileSync as wr, readdirSync as ls, mkdirSync, existsSync, rmSync, copyFileSync } from 'node:fs';
import { join, basename } from 'node:path';
const root = join(import.meta.dirname, '..'), P = join(root, 'private'), O = join(root, 'docs');
const LISTS = ['batch', 'all', 'prices', 'script', 'calls', 'facts', 'cols', 'towns'], APP = ['app.css', 'app.html', 'maker.js', 'app.js'], CUT = '\n//--- app.js\n', TABS = ['documents', 'scripts', 'instructions'];
const here = d => existsSync(d) ? ls(d).sort() : [];
const same = (a, b) => existsSync(b) && Buffer.compare(rd(a), rd(b)) === 0;
const mirror = (from, to) => { mkdirSync(to, { recursive: true }); const L = here(from); for (const f of here(to)) if (!L.includes(f)) rmSync(join(to, f)); for (const f of L) if (!same(join(from, f), join(to, f))) copyFileSync(join(from, f), join(to, f)); return L; };
const cmd = process.argv[2];
if (cmd === 'build') {
  const D = { app: (([c, h, m, a]) => [c, h, m + CUT + a])(APP.map(f => rd(join(P, 'app', f), 'utf8'))), files: mirror(join(P, 'files'), join(O, 'files')), photos: mirror(join(P, 'photos'), join(O, 'photos')), docs: TABS.flatMap(g => here(join(P, 'docs', g)).filter(f => f.endsWith('.md')).map(f => ({ g, f, md: rd(join(P, 'docs', g, f), 'utf8') }))) };
  for (const n of LISTS) D[n] = JSON.parse(rd(join(P, n + '.json'), 'utf8'));
  const text = JSON.stringify(D), hide = here(P).includes('keep-out.txt') ? rd(join(P, 'keep-out.txt'), 'utf8').split('\n').map(x => x.trim()).filter(Boolean) : [];
  for (const x of hide) if (text.toLowerCase().includes(x.toLowerCase())) throw new Error('Something listed in private/keep-out.txt is still in the site. Take it out first.');
  wr(join(O, 'data.json'), text); console.log('Built. https://joudrie.github.io/WAKEMONEY/');
} else if (cmd === 'open') {
  const D = JSON.parse(rd(join(O, 'data.json'), 'utf8')); for (const d of ['app', ...TABS.map(g => join('docs', g))]) mkdirSync(join(P, d), { recursive: true });
  const parts = [D.app[0], D.app[1], ...D.app[2].split(CUT)]; APP.forEach((f, i) => wr(join(P, 'app', f), parts[i]));
  for (const d of D.docs) if (TABS.includes(d.g)) wr(join(P, 'docs', d.g, basename(d.f)), d.md);
  for (const n of LISTS) wr(join(P, n + '.json'), JSON.stringify(D[n], null, 1));
  mirror(join(O, 'files'), join(P, 'files')); mirror(join(O, 'photos'), join(P, 'photos')); console.log('Ready in private/');
} else { console.log('Use: build, or open'); process.exit(1); }
