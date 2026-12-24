// node pics.mjs   retakes the pictures of the samples for the site. Needs the site running: cd ../site && python3 -m http.server 8124, and ImageMagick
import { createRequire } from 'module'; import { execFileSync } from 'child_process'; import fs from 'fs'; import os from 'os'; import { KINDS, HERO } from './words.mjs';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), out = new URL('../site/img/wall/', import.meta.url).pathname, tmp = fs.mkdtempSync(os.tmpdir() + '/pics-'), b = await chromium.launch();
const J = [...HERO.flatMap(([, n, k, s]) => ['p', 'c'].map(m => ['hero-' + n, k, s, m, 'Your Place'])), ...KINDS.map(([k, , s]) => [k, k, s, 'p', ''])];
const go = async () => { while (J.length) { const [f, k, s, m, name] = J.shift(), c = await b.newContext({ viewport: m == 'p' ? { width: 390, height: 844 } : { width: 1280, height: 800 }, deviceScaleFactor: m == 'p' ? 1.5 : 1.1 }), p = await c.newPage();
  await p.clock.install({ time: new Date('2026-05-13T14:00:00-04:00') }); // always a Wednesday afternoon, so everything is open
  await p.goto(`http://localhost:8124/samples/${k}/${s}/index.html`); await p.evaluate(async ([s, name]) => { document.querySelectorAll('.notice').forEach(n => n.remove()); await document.fonts.ready; if (name) (await import('/names.js')).rename({ contentWindow: window }, s, name); }, [s, name]); await p.waitForTimeout(1500);
  const t = `${tmp}/${f}-${m}.png`; await p.screenshot({ path: t }); execFileSync('convert', [t, '-resize', m == 'p' ? '520x' : '1400x', '-quality', '79', `${out}${f}-${m}.webp`]); await c.close(); } };
await Promise.all([go(), go(), go()]); await b.close(); console.log('pictures in', out);
