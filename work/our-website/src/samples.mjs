// node samples.mjs <folder made by chat 5's all.mjs>   copies the samples into ../site/samples, without the biggest photos and the moving versions
import fs from 'fs'; import path from 'path'; const from = path.resolve(process.argv[2]), to = new URL('../site/samples', import.meta.url).pathname, STY = ['bold', 'classic', 'clean', 'warm', 'photo'];
fs.rmSync(to, { recursive: true, force: true }); const used = new Set(), text = /\.(html|css|js|svg)$/;
for (const k of fs.readdirSync(from)) for (const s of STY) { const d = `${from}/${k}/${s}`; if (!fs.existsSync(d + '/index.html')) continue; fs.mkdirSync(`${to}/${k}/${s}`, { recursive: true });
  for (const f of fs.readdirSync(d)) { if (!fs.statSync(`${d}/${f}`).isFile()) continue; if (!text.test(f)) { fs.copyFileSync(`${d}/${f}`, `${to}/${k}/${s}/${f}`); continue; }
    let t = fs.readFileSync(`${d}/${f}`, 'utf8').replace(/srcset="([^"]*)"/g, (_, v) => `srcset="${v.split(', ').filter(x => !/-1600\.webp/.test(x) || !v.includes(x.split(' ')[0].replace('-1600', '-1000'))).join(', ')}"`).replace(/([\w./-]+)-1600\.webp/g, (m, b) => fs.existsSync(path.resolve(d, b + '-1000.webp')) ? b + '-1000.webp' : m);
    for (const m of t.matchAll(/_\/([\w./-]+\.(?:webp|woff2|js|jpg|png))/g)) used.add(m[1]); fs.writeFileSync(`${to}/${k}/${s}/${f}`, t); } }
for (const u of used) { const a = `${from}/_/${u}`; if (!fs.existsSync(a)) { console.log('missing', u); continue; } fs.mkdirSync(path.dirname(`${to}/_/${u}`), { recursive: true }); fs.copyFileSync(a, `${to}/_/${u}`); }
console.log(used.size, 'shared files');
