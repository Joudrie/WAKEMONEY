// Makes the front pages.   node tools/fronts/build.mjs <folder of Sean's site> [slug ...]
// Each place gets its own page at /<slug>/. They share /front/ (look, 3D) and /demo/fonts/.
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process'; import places from './places.mjs';
const here = path.dirname(new URL(import.meta.url).pathname), out = process.argv[2], only = process.argv.slice(3); if (!out) throw Error('Give the folder of the site.');
const ESB = process.env.ESBUILD || 'esbuild', NM = process.env.NODE_PATH_3D; fs.mkdirSync(out + '/front', { recursive: true });
execFileSync(ESB, [here + '/src/main.js', '--bundle', '--minify', '--format=esm', '--outfile=' + out + '/front/front.js', '--log-level=warning'], { stdio: 'inherit', env: { ...process.env, ...(NM ? { NODE_PATH: NM } : {}) } });
fs.copyFileSync(here + '/front.css', out + '/front/front.css');
const FACE = Object.fromEntries([...fs.readFileSync(here + '/../../docs/demo/fonts/fonts.css', 'utf8').matchAll(/@font-face \{ font-family: '([^']+)';[^}]*url\(([^)]+)\)[^}]*\}/g)].reduce((m, x) => { const e = m.find(y => y[0] == x[1]); const css = x[0].replace(/url\(/, 'url(/demo/fonts/'); e ? (e[1].push(css), e[2].push(x[2])) : m.push([x[1], [css], [x[2]]]); return m; }, []).map(([n, c, f]) => [n, { css: c.join(''), files: f }]));
const esc = s => String(s).replace(/&(?!\w+;)/g, '&amp;').replace(/"/g, '&quot;'), plain = s => s.replace(/<[^>]+>/g, ''), ME = { t: '7812819615', p: '(781) 281-9615', e: 'sitesbyseanj@gmail.com' };
const head = (L, c, t) => `<${t} class="fit${c}">${L.map(l => `<span>${l.replace(/&(?!\w+;)/g, '&amp;')}</span>`).join('')}</${t}>`;
for (const p of places) {
  if (only.length && !only.includes(p.slug)) continue; const fonts = [...new Set([...p.fonts])], tel = 'tel:+1' + p.phone.replace(/\D/g, ''), U = `https://joudrie.github.io/${p.slug}/`, all = [...new Set([...fonts, 'Karla'])]; for (const f of all) if (!FACE[f]) throw Error('No lettering called ' + f);
  const map = p.at && `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${p.full || p.name}, ${p.at}, ${p.town}`)}`, msg = `Hi Sean, I saw the front page you made for ${(p.full || p.name).replace(/\.$/, '')}.`;
  const data = { kind: p.kind, bg: p.bg, fonts, lh: p.lh, pop: p.pop || p.ink, short: p.short || p.name.toUpperCase(), dial: p.dial, paints: p.paints, paintBg: p.paintBg, slug: p.slug, ink: p.ink };
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(p.full || p.name)}, a sample front page by Sean Joudrie</title>
<meta name="description" content="A sample front page Sean Joudrie made for ${esc(p.name)}. Not their official website.">
<meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="${p.bg[0]}">
<meta property="og:title" content="A front page for ${esc(p.full || p.name)}">
<meta property="og:description" content="A sample made by Sean Joudrie in Wakefield.">
<meta property="og:type" content="website"><meta property="og:url" content="${U}">
<meta property="og:image" content="${U}preview.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='7' fill='${p.ink}'/><circle cx='16' cy='16' r='8' fill='${p.bg[0]}'/></svg>`)}">
<link rel="preload" as="font" type="font/woff2" crossorigin href="/demo/fonts/${FACE[p.fonts[0]].files[0]}">
<style>${all.map(f => FACE[f].css).join('')}:root{--look:url(/${p.slug}/look.webp);--bg:${p.bg[0]};--ink:${p.ink};--on:${p.on};--face:'${p.fonts[0]}';--text:'${p.fonts[1] || p.fonts[0]}';--w:${p.w};--st:${p.st || '100%'};--ls:${p.ls};--lh:${p.lh || .86}${p.ink == '#ffffff' ? `;--fb:${p.on};--fc:#fff` : ''}}</style>
<link rel="stylesheet" href="/front/front.css">
<script>document.documentElement.className='js'</script>
<script type="application/json" id="d">${JSON.stringify(data)}</script>
<script src="/front/front.js" type="module"></script>
</head>
<body class="k-${p.kind}${p.cls ? ' ' + p.cls : ''}">
<main id="show">
  <div class="back" aria-hidden="true">${p.back ? `<i class="${p.back}"></i>` : ''}</div>
  <div class="spin" aria-hidden="true"></div>
  <section class="scene hero">
    <a class="tag" href="#made">Sample front page by Sean Joudrie</a>
    ${head(p.lines, ' name', 'h1')}
    <div class="end"><i class="hint" aria-hidden="true" style="font-style:normal">${p.hint}</i><p class="say">${esc(p.say)}</p><div class="go">${p.book ? `<a href="${p.book[1]}">${p.book[0]}</a>` : ''}<a href="${tel}">Call ${p.phone}</a></div></div>
  </section>
${p.beats.map(([L, t], i) => `  <section class="scene beat">${head(L, '', 'h2')}<p>${esc(t)}</p>${p.paints && i == 1 ? `<div class="paints">${p.paints.map((c, j) => `<button style="--c:${c}" aria-label="Paint color ${j + 1}" aria-pressed="false"></button>`).join('')}</div>` : ''}</section>`).join('\n')}
</main>
<section class="facts">
  ${head(p.come || ['Come', 'see us'], '', 'h2')}
  <dl>
    <div><dt>Call</dt><dd><a href="${tel}">${p.phone}</a></dd></div>
    ${p.at ? `<div><dt>Find us</dt><dd><a href="${map}">${p.at}</a><small>${p.town}</small></dd></div>` : ''}
    ${p.hours ? `<div><dt>Hours</dt><dd>${p.hours.map(([d, n, h]) => `<span data-d="${d}"><i style="font-style:normal">${n}</i><i style="font-style:normal">${h}</i></span>`).join('')}</dd></div>` : ''}
  </dl>
</section>
<section class="made" id="made"><div>
  <h2>I’m Sean, and I made this for ${esc((p.full || p.name).replace(/\.$/, ''))}.</h2>
  <p>It’s a sample front page, not their real website. I’m a Wakefield resident and I design websites. If you own the place and you like it, I’ll finish it with your photos and your words.</p>
  <nav><a href="sms:+1${ME.t}?&body=${encodeURIComponent(msg)}">Text me</a><a href="tel:+1${ME.t}">Call me</a><a href="mailto:${ME.e}?subject=${encodeURIComponent('The front page you made')}&body=${encodeURIComponent(msg)}">Email me</a></nav>
  <p>Sean Joudrie, ${ME.p}</p>
  <small>The details came from public listings and a few are my best guess, so tell me what’s wrong and I’ll fix it. If you’d rather not have this up, tell me and I’ll take it down.</small>
</div></section>
</body>
</html>
`; fs.mkdirSync(`${out}/${p.slug}`, { recursive: true }); fs.writeFileSync(`${out}/${p.slug}/index.html`, html); }
console.log('Made', only.length || places.length, 'front pages.');
