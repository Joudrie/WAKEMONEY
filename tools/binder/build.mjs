// node build.mjs <folder with img/> [logo]   writes binder.html there, a picture of every page, and Binder.pdf
import fs from 'fs'; import { createRequire } from 'module'; import pages from './pages.mjs';
const { chromium } = createRequire('/')('playwright'), D = new URL('.', import.meta.url).pathname, O = fs.realpathSync(process.argv[2]), P = pages({ logo: process.argv[3], face: fs.existsSync(O + '/img/sean.jpg') ? 'img/sean.jpg' : '' });
fs.mkdirSync(O + '/fonts', { recursive: true }); fs.mkdirSync(O + '/pages', { recursive: true }); fs.copyFileSync(D + 'fonts/MonaSans.woff2', O + '/fonts/MonaSans.woff2');
fs.writeFileSync(O + '/binder.html', `<!doctype html><html lang="en"><meta charset="utf-8"><title>Sites by Sean Joudrie</title><style>${fs.readFileSync(D + 'pages.css', 'utf8')}</style>${P.map(p => p.html).join('\n')}</html>`);
const b = await chromium.launch(), g = await b.newPage({ viewport: { width: 816, height: 1056 }, deviceScaleFactor: 2 }); await g.goto('file://' + O + '/binder.html'); await g.evaluate(() => document.fonts.ready);
// anything that runs past the safe area or out of its box
console.log((await g.evaluate(() => [...document.querySelectorAll('.pg')].flatMap(p => { const q = p.getBoundingClientRect(), r = p.querySelector('.in').getBoundingClientRect(); return [...p.querySelectorAll('h2,h3,p,b,.ph,.pack,.plan,.line,.crop')].filter(e => { const x = e.getBoundingClientRect(); return x.right > r.right + 2 || x.left < r.left - 2 || x.bottom > r.bottom + 2; }).map(e => p.id + ': ' + (e.className || e.tagName) + ' "' + e.textContent.slice(0, 30) + '" ' + Math.round(e.getBoundingClientRect().bottom - r.bottom) + ' too low, ' + Math.round(e.getBoundingClientRect().right - r.right) + ' too wide'); }))).join('\n') || 'everything fits');
for (const p of P) await g.locator(`[id="${p.id}"]`).screenshot({ path: `${O}/pages/${p.id}.png` });
await g.pdf({ path: O + '/Binder.pdf', width: '8.5in', height: '11in', printBackground: true, preferCSSPageSize: true }); 
// every page on its own, so one can be swapped
fs.rmSync(O + '/one', { recursive: true, force: true }); fs.mkdirSync(O + '/one'); for (const [i, p] of P.entries()) await g.pdf({ path: `${O}/one/${p.id}.pdf`, width: '8.5in', height: '11in', printBackground: true, preferCSSPageSize: true, pageRanges: '' + (i + 1) }); await b.close();
