// Opens the website of every name on the call plan again, phone size, and lists the ones where "what's wrong" may not be true anymore. No searches.
//   node .claude/skills/add-town/verify.js            run it from the repo, a day or two before the calls. About 5 minutes.
const { chromium } = require('playwright'), fs = require('fs'), { execFileSync: run } = require('child_process');
const X = new Map(JSON.parse(fs.readFileSync('work/leads/fixes.json')).map(x => [x.id, x])), L = JSON.parse(fs.readFileSync('work/leads/call-plan.json')).filter(p => X.get(p.id)?.website && ['down', 'old', 'uc'].includes(p.site)).map(p => ({ ...p, u: X.get(p.id).website }));
const GONE = /launching soon|default parallels|been shut down|parked|for sale|forsale|expired|suspended|coming soon|under construction|future home|not found|cannot be displayed|temporar|site offline|isn.t connected|no longer|404/i, WAIT = /verif|robot|human|one moment|checking your|access denied|attention required/i, look = [], ok = [];
const curl = u => { try { const o = run('curl', ['-sSL', '-m', '25', '-A', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', '-w', '\n@@%{http_code} %{url_effective}', u], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 3e7 }), k = o.lastIndexOf('\n@@'), b = o.slice(0, k), [s, e] = o.slice(k + 3).split(' '); return { s: +s, e, w: /name=["']?viewport/i.test(b) ? 390 : 980, x: b.replace(/<(script|style)[\s\S]*?<\/\1>|<[^>]+>/gi, ' ').replace(/\s+/g, ' ').trim() }; } catch { return { s: 0, x: '', w: 0 }; } };
(async () => {
  const b = await chromium.launch({ proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined }); let i = 0;
  const one = async p => {
    const h = p.u.replace(/^https?:\/\//, ''), c = await b.newContext({ viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true }), t = await c.newPage(); let r = { s: 0, x: '', w: 0 };
    for (const v of ['https://' + h, 'https://www.' + h.replace(/^www\./, '')]) try { const q = await t.goto(v, { timeout: 15000, waitUntil: 'domcontentloaded' }); await t.waitForTimeout(1500); r = await t.evaluate(() => ({ x: (document.title + ' ' + (document.body?.innerText || '')).replace(/\s+/g, ' ').trim(), w: Math.max(innerWidth, document.documentElement.scrollWidth) })); r.s = q ? q.status() : 0; r.e = t.url(); break; } catch { }
    if (!r.s || r.s == 405 || /upstream request failed|no healthy upstream/i.test(r.x)) r = curl('http://' + h); // some old sites only have the plain address, and the browser here can't open those
    await c.close().catch(() => 0);
    const gone = GONE.test(r.x.slice(0, 600)) || /forsale|expired|suspended/i.test(r.e || ''), stranger = /gambl|selling|somebody else|stranger|aren.t yours|another|different|empty|sends/i.test(p.wrong), loads = r.s > 0 && r.s < 400 && r.x.length > 300 && !gone, tiny = /tiny|pinch|fit a phone|side of my phone/i.test(p.wrong), none = !r.s || r.s >= 400;
    const odd = p.site == 'old' ? (gone && r.x.length < 600 ? 'gone now?' : WAIT.test(r.x.slice(0, 300)) ? 'a bot check, look on your phone' : none ? 'does not load now?' : tiny && r.w <= 430 ? 'fits a phone now?' : '') : gone || none || stranger ? '' : WAIT.test(r.x.slice(0, 300)) ? 'a bot check, look on your phone' : loads ? 'loads now?' : '';
    odd ? look.push(`${p.id}  ${p.name}  ${p.u}\n   we say: ${p.wrong}\n   now: ${odd}  ${r.x.slice(0, 110)}`) : ok.push(p.id); };
  await Promise.all([0, 1, 2].map(async () => { while (i < L.length) await one(L[i++]); })); await b.close();
  console.log(ok.length, 'of', L.length, 'websites are still the way we say.\n'); if (look.length) console.log('Look at these ' + look.length + ' by hand:\n' + look.join('\n'));
})();
