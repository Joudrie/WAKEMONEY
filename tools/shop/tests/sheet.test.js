const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), W = '@R@', LIVE = process.argv[2] == 'live';
const C = JSON.parse(fs.readFileSync(W + '/private/cols.json')), LB = JSON.parse(fs.readFileSync(W + '/private/calls.json')).days.flatMap(d => d.l);
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const s = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]).replace('/WAKEMONEY/', '/'); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(W, 'docs', p); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : f.endsWith('.json') ? 'application/json' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
const sizes = [['m', 393, 744, 1, null], ['m', 393, 744, 1, 1], ['s', 360, 640, 1, 0], ['s', 360, 640, 1, 1], ['m', 393, 744, 1, 2], ['d', 1440, 900, 0, null], ['d', 1440, 900, 0, 0], ['d', 1440, 900, 0, 1], ['s', 360, 640, 1, 2], ['d', 1440, 900, 0, 2], ['m', 393, 744, 1, 3], ['s', 360, 640, 1, 3], ['d', 1440, 900, 0, 3], ['m', 393, 744, 1, 4], ['s', 360, 640, 1, 4], ['d', 1440, 900, 0, 4], ['m', 393, 744, 1, 5], ['s', 360, 640, 1, 5], ['d', 1440, 900, 0, 5], ['m', 393, 744, 1, 6], ['s', 360, 640, 1, 6], ['d', 1440, 900, 0, 6]].filter((_, i) => i % 3 == (+process.argv[3] || 0));
const ALL = JSON.parse(fs.readFileSync(W + '/private/all.json')), T = C.towns, num = x => +x.replace(',', '');
async function run(b, U, [n, w, h, mob, k]) {
  const A = k == null ? ALL : ALL.filter(a => (a.tn || 0) == k), rk = a => k == null ? a.S.m : a.S.o, green = A.filter(a => a.S.t >= 65).length, best = [...A].sort((x, y) => rk(x) - rk(y)), tot = A.length.toLocaleString('en-US') + (k == null ? '' : ' in ' + T[k]), P0 = { 1: 'Saugus Karate Kung-Fu', 2: 'Lund Dental Associates', 3: 'Robin Kramer Garden Design Llc', 6: 'Symmetry Sports LLC', 4: 'Pond View Barber Shop', 5: 'Torra Development LLC' }[k] || 'Unified Mechanical Inc.'; n += k ?? 'all';
  const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: !!mob, hasTouch: !!mob }), p = await c.newPage(); p.setDefaultTimeout(9000); p.on('pageerror', e => ok(0, n + ' ERR ' + e.message.slice(0, 200)));
  const names = () => p.$$eval('#sh tbody tr:not(.s-d) td:nth-child(2)', L => L.map(e => e.textContent)), cnt = () => p.textContent('#cnt');
  const wide = async m => ok(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, n + ' wide ' + m), pick = (l, v) => p.selectOption(`#tools select[aria-label="${l}"]`, v), clear = async () => { if (await p.$('#tools button:text-is("Clear")')) await p.click('#tools button:text-is("Clear")'); };
  const scores = () => p.$$eval('#sh tbody td.s-s', L => L.map(e => parseInt(e.textContent))), groups = () => p.$$eval('#sh tbody tr', L => L.map(r => [...r.cells].map(c => c.textContent)));
  await p.goto(U); await p.click(k == null ? '.go:has-text("Every town, one list")' : `.go:has-text("${T[k]} list")`); await p.waitForSelector('#sh tbody tr'); await wide('start');
  let N = await names(); ok(N.length == 200 && N.every((x, i) => x == best[i].n), n + ' order'); ok((await cnt()).startsWith(`${A.length.toLocaleString('en-US')} of ${tot}. ${green} are green`), n + ' count ' + await cnt());
  const seen = await p.evaluate(() => { const z = document.getElementById('sh').getBoundingClientRect(); return [...document.querySelectorAll('#sh tbody tr')].filter(r => r.getBoundingClientRect().bottom <= Math.min(z.bottom, innerHeight)).length; }); console.log(n, 'rows showing', seen); ok(seen >= 10, n + ' rows ' + seen);
  await p.evaluate(() => { const x = document.getElementById('sh'); x.scrollTop = x.scrollHeight; }); await p.waitForFunction(() => document.querySelectorAll('#sh tbody tr').length == 400);
  // the name and the headings stay put while it scrolls
  await p.evaluate(() => { const x = document.getElementById('sh'); x.scrollTop = 500; x.scrollLeft = 500; }); await p.waitForTimeout(80);
  const st = await p.evaluate(() => { const z = document.getElementById('sh').getBoundingClientRect(), a = document.querySelector('#sh td.s-n').getBoundingClientRect(), h = document.querySelector('#sh th.s-n').getBoundingClientRect(); return [a.left - z.left, h.top - z.top]; }); ok(Math.abs(st[0]) < 2 && Math.abs(st[1]) < 3, n + ' sticky ' + st);
  // sort by a heading, both ways
  await p.evaluate(() => { document.getElementById('sh').scrollLeft = 0; }); await p.click('#sh th button:has-text("Score")'); let S = await scores(); ok(S[0] == Math.round(Math.max(...A.map(a => a.S.t)) / 10) * 10 && S.every((x, i) => !i || S[i - 1] >= x), n + ' score high first');
  await p.click('#sh th button:has-text("Score")'); S = await scores(); ok(S[0] == 0 && S.every((x, i) => !i || S[i - 1] <= x), n + ' score low first');
  // three filters together
  await clear(); const TY = A.some(a => a.S.v[0] == 2 && a.S.v[1] == 1 && a.S.t >= 65) ? 2 : A.find(a => a.S.v[1] == 1 && a.S.t >= 65).S.v[0], want = A.filter(a => a.S.v[0] == TY && a.S.v[1] == 1 && a.S.t >= 65); await pick('Type', String(TY)); await pick('Website', '1'); await pick('Score', '0'); N = await names(); ok(N.length == want.length && want.every(a => N.includes(a.n)), n + ' filter ' + N.length + ' ' + want.length); ok((await cnt()).startsWith(`${want.length} of ${tot}`), n + ' filter count');
  // search, open a row, make a script, come back
  await clear(); await p.fill('#q', P0.slice(0, 13).toLowerCase()); await p.waitForFunction(() => document.querySelectorAll('#sh tbody tr').length < 5); ok((await names())[0] == P0, n + ' search');
  await p.click('#sh tbody tr td:nth-child(2)'); const d = await p.innerText('.sd'); ok(/They need a website\s*\d+ of 25/.test(d) && (k > 0 ? /Not looked up by hand yet/ : /Front page: Open it/).test(d) && !/undefined|null|NaN/.test(d), n + ' row ' + d.slice(0, 300)); await wide('row');
  await p.click('.sd .mk'); await p.waitForFunction(() => /Unified|Saugus Karate|Lund Dental|Robin Kramer|Pond View|Torra|Symmetry/.test(document.getElementById('doc').innerHTML)); { const x = await p.innerText('#doc'); ok(k > 0 ? /over in Wakefield/.test(x) && !/here in Wakefield/.test(x) : /here in Wakefield/.test(x), n + ' script town'); const h = await p.getAttribute('#doc a:has-text("Look them up")', 'href'); ok(h.includes('%20' + T[k || 0] + '%20MA'), n + ' look up ' + h); } await p.goBack(); await p.waitForSelector('#sh tbody tr'); ok((await cnt()).includes(tot), n + ' back to the same town');
  // patterns add up, and tapping one filters
  for (const [k, i] of [['kind', 0], ['web', 1], ['size', 3], ['open', 9]]) {
    await pick('Show patterns by', k); const G = await groups(); ok(G.reduce((t, r) => t + num(r[1]), 0) == A.length && G.reduce((t, r) => t + num(r[2]), 0) == green, n + ' adds up ' + k);
    for (const r of G) ok(A.filter(a => C.cols[i].o[a.S.v[i]] == r[0]).length == num(r[1]), n + ' group ' + r[0]);
  }
  await pick('Show patterns by', 'kind'); await wide('patterns'); await p.click('#sh tbody tr:has-text("Garage, body shop")'); ok((await cnt()).startsWith(A.filter(a => a.S.v[0] == 2).length + ' of'), n + ' tap a pattern'); await clear();
  // an answer marked on this phone shows up here
  if (!k) { const l = LB.find(x => x.n == 'Foundry Street Garage'); await p.evaluate(id => localStorage.setItem('wm-calls', JSON.stringify({ [id]: 'no' })), l.id); await p.reload(); await p.waitForSelector('#sh tbody tr'); await pick('Their answer', '8'); ok((await names()).join() == l.n, n + ' answer filter ' + await names());
  await clear(); await pick('Show patterns by', 'kind'); const g = (await groups()).find(r => /^Garage/.test(r[0])); ok(g[6] == '1' && g[5] == '', n + ' answer counts ' + g); }
  // switch towns without going back
  await clear().catch(() => 0); for (const z of [3, 2, 1, 0, null]) { await pick('Which town', z == null ? '' : String(z)); const Z = z == null ? ALL : ALL.filter(a => (a.tn || 0) == z); ok((await cnt()).startsWith(Z.length.toLocaleString('en-US') + ' of '), n + ' town ' + z); const hs = await p.$$eval('#sh th', L => L.map(x => x.textContent)); ok(hs.includes('Town') == (z == null), n + ' town column ' + z); const top = [...Z].sort((x, y) => z == null ? x.S.m - y.S.m : x.S.o - y.S.o)[0].n; ok((await names())[0] == top, n + ' first in town ' + z); }
  await pick('Show patterns by', 'tn'); ok((await groups()).length == T.length, n + ' by town'); await clear(); await pick('Which town', k == null ? '' : String(k));
  if (w == 1440) {
    await clear(); const t = await p.evaluate(async () => { const x = document.getElementById('sh'); for (let i = 0; i < 160; i++) { x.scrollTop = x.scrollHeight; await new Promise(r => setTimeout(r, 60)); } return [document.querySelectorAll('#sh tbody tr').length, (x.innerText.match(/\b(undefined|null|NaN)\b|\[object/) || [])[0]]; });
    ok(t[0] == A.length && !t[1], 'all rows ' + t);
  }
  // the other lists still work
  await p.click('#back'); await p.click('.go:has-text("in detail")'); await p.waitForSelector('#tb tr'); ok(await p.isHidden('#sh') && await p.isHidden('#tools') && (await p.$$('#tb tr')).length > 10, n + ' best list'); await p.click('#tb tr'); await p.waitForSelector('tr.det'); await wide('best');
  await p.click('#back'); await p.click('.go:has-text("What to charge")'); ok((await p.$$('#tb tr')).length == 12, n + ' prices'); await c.close();
}
s.listen(0, async () => {
  const b = await chromium.launch(LIVE && process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY } } : {}), U = LIVE ? 'https://joudrie.github.io/WAKEMONEY/' : `http://localhost:${s.address().port}/WAKEMONEY/`;
  await Promise.all(sizes.map(z => run(b, U, z).catch(e => ok(0, z[0] + ' stopped ' + e.message.slice(0, 300))))); await b.close(); s.close(); console.log('sheet', bad, 'bad');
});
