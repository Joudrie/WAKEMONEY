// node sheet.js <out.jpg> <root> "Classic:barber/classic,restaurant/classic" …   one picture of many looks: for each, the phone and the computer side by side. PAGE=1 adds the next phone screen
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'); const [out, root, ...R] = process.argv.slice(2), T = { html: 'text/html', css: 'text/css', js: 'text/javascript', webp: 'image/webp', svg: 'image/svg+xml', woff2: 'font/woff2' };
const srv = http.createServer((q, r) => { let f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': T[f.split('.').pop()] || 'text/plain' }); r.end(b); }); }).listen(0, async () => { const b = await chromium.launch(), dir = fs.mkdtempSync('/tmp/sheet-'), L = []; try {
  for (const [i, r] of R.entries()) { const [name, ps] = r.split(':'); for (const [j, p] of ps.split(',').entries()) { const shots = []; await Promise.all(['p', 'd'].map(async m => { const c = await b.newContext(m == 'p' ? { viewport: { width: 390, height: 780 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1.5 } : { viewport: { width: 1360, height: 850 }, deviceScaleFactor: 1 }), g = await c.newPage(); await g.addInitScript(at => { const D = Date, off = new D(at) - D.now(); window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(D.now() + off); } static now() { return D.now() + off; } }; }, '2027-01-13T14:00:00-05:00'); await g.goto(`http://localhost:${srv.address().port}/${p}/`, { waitUntil: 'load' }); await g.evaluate(() => document.fonts.ready); await g.waitForTimeout(1300); const f = `${dir}/${i}-${j}-${m}.png`; await g.screenshot({ path: f }); shots.push([m + 0, f]); if (m == 'p') for (const k of [1, 2]) { await g.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), k * 700); await g.waitForTimeout(700); const f2 = `${dir}/${i}-${j}-p${k}.png`; await g.screenshot({ path: f2 }); shots.push(['p' + k, f2]); } await c.close(); })); L.push([j ? '' : name, shots.sort((a, b) => 'p0 p1 p2 d0'.indexOf(a[0]) - 'p0 p1 p2 d0'.indexOf(b[0])).map(s => s[1])]); } } } finally { await b.close(); srv.close(); }
  execFileSync('python3', ['-c', `
import json,sys; from PIL import Image,ImageDraw,ImageFont
L=json.loads(sys.argv[1]); H=800; G=18; rows=[]; F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',64)
for n,fs in L:
    a=[Image.open(f).convert('RGB') for f in fs]; a=[m.resize((round(m.width*H/m.height),H),Image.LANCZOS) for m in a]; w=sum(m.width+G for m in a)+G; top=112 if n else 0; S=Image.new('RGB',(w,H+G+top),'#d9dce1'); d=ImageDraw.Draw(S)
    if n: d.text((G+4,24),n,font=F,fill='#111')
    x=G
    for m in a: S.paste(m,(x,top)); x+=m.width+G
    rows.append(S)
S=Image.new('RGB',(max(r.width for r in rows),sum(r.height for r in rows)),'#d9dce1'); y=0
for r in rows: S.paste(r,(0,y)); y+=r.height
S.save(sys.argv[2],quality=86,optimize=True); print(S.size)`, JSON.stringify(L), out], { stdio: 'inherit' }); fs.rmSync(dir, { recursive: true }); });
