// node look.js <out.png> <root folder> <page> …   e.g. barber/bold  barber/bold/prices.html   Whole pages: phone in 3 strips, then the computer view. M=first shows only the first screens. AT="2026-12-23T14:00" sets the clock
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'); const [out, root, ...P] = process.argv.slice(2), first = process.env.M == 'first', S = +(process.env.S || 1);
const T = { html: 'text/html', css: 'text/css', js: 'text/javascript', webp: 'image/webp', svg: 'image/svg+xml', woff2: 'font/woff2', json: 'application/json' }, srv = http.createServer((q, r) => { let f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': T[f.split('.').pop()] || 'text/plain' }); r.end(b); }); }).listen(0, async () => {
  const b = await chromium.launch(), port = srv.address().port, dir = fs.mkdtempSync('/tmp/look-'); try { let i = 0; for (const p of P) { const u = `http://localhost:${port}/${p}${p.endsWith('.html') ? '' : '/'}`; for (const m of (process.env.V || 'p,d').split(',')) {
    const c = await b.newContext(m == 'p' ? { viewport: { width: 390, height: 780 }, isMobile: true, hasTouch: true, deviceScaleFactor: S } : { viewport: { width: 1360, height: 800 }, deviceScaleFactor: S }), g = await c.newPage(); await g.addInitScript(at => { const D = Date, off = new D(at) - D.now(); window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(D.now() + off); } static now() { return D.now() + off; } }; }, process.env.AT || '2026-12-23T14:00:00-05:00'); g.on('pageerror', e => console.log(p, m, 'error', e.message)); g.on('console', e => e.type() == 'error' && console.log(p, m, e.text())); g.on('response', r => r.status() >= 400 && console.log(p, 'missing', r.url())); await g.goto(u, { waitUntil: 'load', timeout: 20000 });
    if (!first) { await g.evaluate(async () => { document.querySelectorAll('img').forEach(i => i.loading = 'eager'); for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } scrollTo(0, 0); }); } await g.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map(i => i.decode().catch(() => { }))])); await g.waitForTimeout(+(process.env.WAIT || 700));
    const w = await g.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (w > 1) console.log(p, m, 'wider than the screen by', w); await g.screenshot({ path: `${dir}/${String(i++).padStart(3, '0')}_${m}.png`, fullPage: !first }); await c.close(); } } } finally { await b.close(); srv.close(); }
  execFileSync('python3', ['-c', `
import glob,sys; from PIL import Image
o=[]; H=${first ? 9999 : 2600}*${S}
for f in sorted(glob.glob(sys.argv[1]+'/*.png')):
    m=Image.open(f).convert('RGB')
    if f.endswith('_d.png') and not ${first ? 1 : 0}: m=m.resize((m.width*6//10,m.height*6//10))
    for y in range(0,m.height,H): o.append(m.crop((0,y,m.width,min(m.height,y+H))))
S=Image.new('RGB',(sum(m.width+12 for m in o),max(m.height for m in o)),'#888'); x=0
for m in o: S.paste(m,(x,0)); x+=m.width+12
S.save(sys.argv[2])`, dir, out]); fs.rmSync(dir, { recursive: true }); console.log('picture:', out); });
