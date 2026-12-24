// node shots.mjs <templates folder> <out folder> [name,name]   pictures of chat 5's sample websites for the binder
// The jobs are at the bottom. Needs ESBUILD (bash tools/shop/setup.sh, then . ~/shop/env.sh).
import fs from 'fs'; import path from 'path'; import http from 'http'; import { execFile } from 'child_process'; import { promisify } from 'util'; import { createRequire } from 'module';
import { COLORS, STYLES } from './sets.mjs';
const { chromium } = createRequire('/')('playwright'), run = promisify(execFile), [T, O, only] = process.argv.slice(2), W = O + '/sites'; fs.mkdirSync(W, { recursive: true }); fs.mkdirSync(O + '/raw', { recursive: true });
const J = {}; const add = (n, kind, style, o = {}) => J[n] = { kind, style, ...o };
for (const [s] of STYLES) for (const c of COLORS) add(`mix-${s}-${c.id}`, 'cafe', s, { colors: c, name: 'Your Place' });
const NAVY = COLORS[0]; for (const [s] of STYLES) add(`style-${s}`, 'cafe', s, { name: 'Your Place', colors: NAVY });
add('food', 'restaurant', 'bold', { name: 'Your Place', full: 1 }); add('hair', 'salon', 'photo', { name: 'Your Place', full: 1 }); add('nails', 'nails', 'clean', { name: 'Your Place', full: 1 });
add('trade', 'garage', 'bold', { name: 'Your Place', full: 1 }); add('build', 'builder', 'classic', { name: 'Your Place', full: 1 }); add('office', 'dentist', 'clean', { name: 'Your Place', full: 1 }); add('law', 'lawyer', 'classic', { name: 'Your Place', full: 1 });
add('food-warm', 'restaurant', 'warm', { name: 'Your Place', full: 1 });
// single sections and other pages, big enough to print: parts is [name, page, selector]
J.food.parts = [['food-menu', '', '#list'], ['food-order', 'order.html', 0], ['food-photos', '', '#photos'], ['food-hours', '', '#hours']];
J.hair.parts = [['hair-prices', '', '#list'], ['hair-photos', '', '#photos'], ['hair-people', '', '#people'], ['hair-hours', '', '#hours']];
J.nails.parts = [['nails-book', 'book.html', 0], ['nails-photos', '', '#photos'], ['nails-said', '', '#said']];
J.trade.parts = [['trade-list', '', '#list'], ['trade-book', 'book.html', 0], ['trade-said', '', '#said']];
J.build.parts = [['build-ba', '', '#beforeafter'], ['build-quote', 'quote.html', 0], ['build-area', '', '#area'], ['build-photos', '', '#photos']];
J.office.parts = [['office-book', 'book.html', 0], ['office-docs', '', '#docs'], ['office-people', '', '#people'], ['office-faq', '', '#faq'], ['office-list', '', '#list']];
J.law.parts = [['law-people', '', '#people'], ['law-list', '', '#list']];
add('plain', 'cafe', 'warm', { name: 'Your Place', colors: NAVY });
add('xmas', 'cafe', 'warm', { name: 'Your Place', colors: { main: '#17603a', second: '#d3202a' }, xmas: 1, notice: { say: 'Christmas pies: order by December 20' } });
add('moving', 'restaurant', 'bold', { name: 'Your Place', piece: 'pizza' });
const Q = Object.entries(J).filter(([n]) => !fs.existsSync(`${O}/raw/${n}.png`) || only).filter(([n]) => !only || only.split(',').some(o => n.startsWith(o)));
const mime = { html: 'text/html', css: 'text/css', js: 'text/javascript', webp: 'image/webp', svg: 'image/svg+xml', woff2: 'font/woff2' };
const srv = http.createServer((q, r) => { let f = path.join(W, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': mime[f.split('.').pop()] || 'text/plain' }); r.end(b); }); }).listen(0);
const b = await chromium.launch(), port = srv.address().port;
await Promise.all([0, 1, 2].map(async () => { while (Q.length) { const [n, j] = Q.shift(); try {
  if (!fs.existsSync(`${W}/${n}/index.html`)) { const s = JSON.parse(fs.readFileSync(`${T}/sites/${j.kind}.json`)); s.name = j.name || s.name; delete s.notice; delete s.short; if (j.colors) { s.colors = { main: j.colors.main, second: j.colors.second }; delete s.styles; } if (j.notice) s.notice = j.notice; if (j.piece) { s.wants.moving = 1; s.piece = { use: j.piece }; } fs.writeFileSync(`${W}/${n}.json`, JSON.stringify(s)); await run('node', [`${T}/engine/build.mjs`, `${W}/${n}.json`, `${W}/${n}`, '--style', j.style, '--photos', `${T}/photos/${j.kind}`]); }
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: j.full ? 3 : 2, reducedMotion: j.piece ? 'no-preference' : 'reduce' }), g = await c.newPage();
  await g.addInitScript(() => { const D = Date, off = new D('2027-01-13T14:00:00-05:00') - D.now(); window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(D.now() + off); } static now() { return D.now() + off; } }; });
  await g.goto(`http://localhost:${port}/${n}/`, { waitUntil: 'load', timeout: 20000 }); await g.evaluate(() => document.fonts.ready); await g.waitForTimeout(j.piece ? 3500 : 500);
  // Christmas: a string of lights along the awning, the same thing we would add to a real one
  if (j.xmas) await g.evaluate(() => { const c = ['#e5352b', '#ffc62a', '#2f9e57', '#fff']; let h = ''; for (let i = 0; i < 14; i++) { const x = 14 + i * 28, y = 9 + 9 * Math.abs(Math.sin(i * 1.05)); h += `<ellipse cx="${x}" cy="${y + 9}" rx="5" ry="7.500" fill="${c[i % 4]}" stroke="#0003"/><rect x="${x - 3}" y="${y - 1}" width="6" height="5" fill="#123"/>`; } const a = document.querySelector('.awn') || document.querySelector('.hero'), t = a.getBoundingClientRect().top + scrollY, d = document.createElement('div'); d.style.cssText = `position:absolute;left:0;top:${t - 4}px;width:390px;z-index:9`; d.innerHTML = `<svg viewBox="0 0 390 34" width="390"><path d="M0 8Q30 18 60 8T120 8T180 8T240 8T300 8T360 8T420 8" fill="none" stroke="#123" stroke-width="2"/>${h}</svg>`; document.body.append(d); });
  await g.screenshot({ path: `${O}/raw/${n}.png` });
  if (j.full) { for (let y = 0; y < 12000; y += 600) { await g.evaluate(y => scrollTo(0, y), y); await g.waitForTimeout(60); } await g.evaluate(() => scrollTo(0, 0)); await g.screenshot({ path: `${O}/raw/${n}-full.jpg`, type: 'jpeg', quality: 85, fullPage: true, scale: 'css' }); }
  for (const [m, page, sel] of j.parts || []) { await g.goto(`http://localhost:${port}/${n}/${page}`, { waitUntil: 'load', timeout: 20000 }); await g.evaluate(() => document.fonts.ready); for (let y = 0; y < 9000; y += 700) { await g.evaluate(y => scrollTo(0, y), y); await g.waitForTimeout(40); }
    if (!sel) { await g.evaluate(() => scrollTo(0, 0)); await g.waitForTimeout(400); await g.screenshot({ path: `${O}/raw/${m}.png` }); } else { await g.addStyleTag({ content: '[class*=dock],.bar,.tabs{visibility:hidden!important}' }); await g.locator(sel).first().screenshot({ path: `${O}/raw/${m}.png` }); } }
  await c.close(); console.log(n); } catch (e) { console.log(n, 'FAILED', (e.stderr || e.message).slice(-300)); } } }));
await b.close(); srv.close();
