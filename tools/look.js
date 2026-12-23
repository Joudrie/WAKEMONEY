// Opens each website that looked broken, blocked or old in a real browser, phone size. node look.js <folder>; run again until it says done.
const { chromium } = require('playwright'), fs = require('fs'), R = process.argv[2] + '/', t0 = Date.now(), k = +process.argv[3] || 0, n = +process.argv[4] || 1;
const f = R + `looked.${n == 1 ? '' : k + '.'}json`, D = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)) : {}, all = [...new Set(JSON.parse(fs.readFileSync(R + 'look.json')).map(x => x.u))].filter((_, i) => i % n == k), redo = x => !x || x.c == 405, L = all.filter(u => redo(D[u]));
(async () => {
  const b = await chromium.launch({ proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined });
  const one = async u => {
    const c = await b.newContext({ viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' }), p = await c.newPage();
    await p.route('**/*', r => /image|media|font/.test(r.request().resourceType()) ? r.abort() : r.continue());
    try {
      const r = await p.goto('https://' + u.replace(/^https?:\/\//, ''), { timeout: 13000, waitUntil: 'domcontentloaded' }); await p.waitForTimeout(1100);
      const q = await p.evaluate(() => ({ t: document.title.slice(0, 90), x: (document.body?.innerText || '').replace(/\s+/g, ' ').slice(0, 3000), w: innerWidth, l: (document.body?.innerText || '').length, fr: document.querySelectorAll('iframe').length })), s = r ? r.status() : 0, z = q.t + ' ' + q.x.slice(0, 700);
      const wall = /just a moment|verify you are human|attention required|access denied|are you a robot|captcha|request blocked|pardon our interruption|security check/i.test(z);
      const park = /domain (is|may be|name is|has) (for sale|expired)|buy this domain|this domain|parked|hugedomains|godaddy\.com\/domain|account (has been )?suspended|website (is )?(expired|suspended|no longer)|site (can.t|not) (be )?found|isn.t (available|connected)|default web page|index of \/|coming soon|under construction|launching soon/i.test(z) && q.l < 2500;
      D[u] = { s: wall ? 'wall' : s >= 400 && s != 404 && s != 410 && q.l > 600 ? 'ok' : s >= 400 ? (s == 403 || s == 429 || s >= 500 && s != 500 ? 'wall' : 'down') : park ? 'down' : q.l < 60 && !q.fr ? 'down' : 'ok', m: q.w <= 480 ? 1 : 0, w: s >= 400 ? 'website shows an error (' + s + ')' : park ? (/coming soon|under construction|launching/i.test(z) ? 'under construction' : 'parked / placeholder page') : q.l < 60 ? 'website is blank' : '', t: q.t, e: p.url().slice(0, 120), c: s, l: q.l };
    } catch (e) { const m = String(e.message).split('\n')[0]; D[u] = { s: u.startsWith('https') ? 'down' : 'skip', m: 0, w: 'website does not load', t: '', e: m.slice(0, 120), c: 0, l: 0 }; }
    await c.close().catch(() => 0); };
  let i = 0; await Promise.all(Array.from({ length: 7 }, async () => { while (i < L.length && Date.now() - t0 < 42000) { const u = L[i++]; await one(u); } }));
  fs.writeFileSync(f, JSON.stringify(D)); await b.close(); const left = all.filter(u => redo(D[u])).length; console.log(k, left ? left + ' left' : 'done', Object.values(D).reduce((a, x) => (a[x.s] = (a[x.s] || 0) + 1, a), {}));
})();
