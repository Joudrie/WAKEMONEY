// node preview.js <port> <slug ...>   makes each page's pictures: preview.jpg (for texted links), look.webp (for phones with no 3D) and b1, b2, b3.webp (the piece on its own, doing its three things)
const { chromium } = require('playwright'), { spawn, execFileSync } = require('child_process'), fs = require('fs'); const [port, ...G] = process.argv.slice(2), W = process.cwd() + '/front/', sv = spawn('python3', ['-m', 'http.server', port, '-d', W], { stdio: 'ignore' }), only = process.env.ONLY || 'preview look stills', Z = [];
const shoot = (p, k, wide) => p.evaluate(async ([k, wide]) => { const F = FRONT, S = F.S; F.k = k; S.v = 0; S.a = 0; await new Promise(r => setTimeout(r, k ? 3200 : 300)); const old = S.r.getPixelRatio(); S.r.setPixelRatio(1); S.r.setSize(900, 900, false); S.cam.aspect = 1; S.cam.clearViewOffset(); S.cam.position.z = S.size * wide / Math.tan(S.cam.fov * Math.PI / 360); S.cam.updateProjectionMatrix(); S.r.render(S.scene, S.cam); const d = S.r.domElement.toDataURL('image/png'); S.r.setPixelRatio(old); S.fit(); return d; }, [k, wide]);
setTimeout(async () => { const b = await chromium.launch(); for (let q = 0; q < G.length; q += 4) await Promise.all(G.slice(q, q + 4).map(async g => { const p = await b.newPage({ viewport: { width: 1200, height: 630 } }); await p.goto(`http://localhost:${port}/${g}/`); await p.waitForSelector('.up', { timeout: 40000 }); if (only.includes('preview')) { await p.waitForTimeout(+process.env.W || 5000); await p.addStyleTag({ content: '.hint{display:none}.sample{font-size:19px!important}' }); await p.waitForTimeout(400); await p.screenshot({ path: W + g + '/preview.jpg', type: 'jpeg', quality: 86 }); }
  const put = (d, n, big) => { const f = `${W}${g}/${n}.png`; fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); Z.push([f, big]); };
  if (only.includes('look')) put(await shoot(p, 0, 1.25), 'look', 700); if (only.includes('stills')) for (const k of [1, 2, 3]) put(await shoot(p, k, 1.3), 'b' + k, 560); await p.close(); })); await b.close(); sv.kill();
  execFileSync('python3', ['-I', '-c', `
import sys, os, json
from PIL import Image
for f, big in json.loads(sys.argv[1]):
    m = Image.open(f).convert('RGBA'); a = m.getchannel('A').point(lambda v: 255 if v > 3 else 0).getbbox()
    if a: m = m.crop((max(0, a[0] - 6), max(0, a[1] - 6), min(m.width, a[2] + 6), min(m.height, a[3] + 6)))
    m.thumbnail((big, big), Image.LANCZOS); m.save(f[:-3] + 'webp', quality=84); os.remove(f)
`, JSON.stringify(Z)]); }, 600);
