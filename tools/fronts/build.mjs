// Makes the front pages.   node tools/fronts/build.mjs <folder of Sean's site> [slug ...]
// Each place gets its own page at /<slug>/. They share /front/ (look, scripts, 3D) and /demo/fonts/.
// A front page is a real home page first: top bar, what they do, the main buttons, the list, photos, about, hours. The moving piece is a small extra on the first screen.
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process'; import places from './places.mjs'; import ART from './art.mjs'; import NEED from './needs.mjs'; import { LINE, LOGO } from './icons.mjs';
const here = path.dirname(new URL(import.meta.url).pathname), out = process.argv[2], only = process.argv.slice(3); if (!out) throw Error('Give the folder of the site.');
const ESB = process.env.ESBUILD || 'esbuild', NM = process.env.NODE_PATH_3D; fs.rmSync(out + '/front', { recursive: true, force: true }); fs.mkdirSync(out + '/front', { recursive: true });
execFileSync(ESB, [here + '/src/main.js', '--bundle', '--minify', '--format=esm', '--splitting', '--entry-names=front', '--chunk-names=[name]-[hash]', '--outdir=' + out + '/front', '--log-level=warning'], { stdio: 'inherit', env: { ...process.env, ...(NM ? { NODE_PATH: NM } : {}) } });
fs.copyFileSync(here + '/front.css', out + '/front/front.css');
const JS = fs.readdirSync(out + '/front').filter(f => f.endsWith('.js')), IMP = f => [...fs.readFileSync(`${out}/front/${f}`, 'utf8').matchAll(/from"\.\/([^"]+\.js)"/g)].map(m => m[1]), need = kind => { const f = JS.find(x => x.startsWith(kind + '-')), L = new Set(); const add = x => { if (!L.has(x)) { L.add(x); IMP(x).forEach(add); } }; if (!f) throw Error('No piece called ' + kind); add('front.js'); add(f); return [...L]; };
const FACE = Object.fromEntries([...fs.readFileSync(here + '/../../docs/demo/fonts/fonts.css', 'utf8').matchAll(/@font-face \{ font-family: '([^']+)';[^}]*url\(([^)]+)\)[^}]*\}/g)].reduce((m, x) => { const e = m.find(y => y[0] == x[1]); const css = x[0].replace(/url\(/, 'url(/demo/fonts/'); e ? (e[1].push(css), e[2].push(x[2])) : m.push([x[1], [css], [x[2]]]); return m; }, []).map(([n, c, f]) => [n, { css: c.join(''), files: f }]));
const amp = s => String(s).replace(/&(?!\w+;)/g, '&amp;'), esc = s => amp(s).replace(/"/g, '&quot;'), ME = { t: '7812819615', p: '(781) 281-9615', e: 'sitesbyseanj@gmail.com' };
const size = f => { const b = fs.readFileSync(f), k = b.toString('latin1', 12, 16); if (k == 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1]; if (k == 'VP8L') { const v = b.readUInt32LE(21); return [(v & 16383) + 1, (v >> 14 & 16383) + 1]; } return [b.readUInt16LE(26) & 16383, b.readUInt16LE(28) & 16383]; };

// Colors. Each place gives four bright ones and its lettering color; the quiet ones for reading come from those.
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), hex = a => '#' + a.map(v => Math.round(v).toString(16).padStart(2, '0')).join(''), blend = (a, b, t) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t));
const lum = c => { const [r, g, b] = rgb(c).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; }, con = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); }, far = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]));
const tone = p => {
  const [a, b] = [p.ink, p.on].sort((x, y) => lum(x) - lum(y)); let dark = a; for (let i = 0; i < 20 && con(dark, '#ffffff') < 10; i++) dark = blend(dark, '#000000', .1);
  const night = lum(p.ink) > .4 && lum(p.bg[0]) < .03, paper = night ? blend(p.bg[0], '#ffffff', .05) : '#ffffff', text = night ? p.ink : dark, color = p.bg.find(c => far(c, '#ffffff') > 60) || p.bg[0];
  const tint = night ? blend(p.bg[0], '#ffffff', .1) : lum(color) > .32 ? blend(color, '#ffffff', .74) : blend(color, '#ffffff', .88), deep = night ? blend(p.bg[0], '#000000', .35) : dark, pick = c => con(c, p.bg[0]) >= 4.5 ? c : 0;
  // the solid button on white and on the dark part
  const btn = night ? [p.ink, p.on] : [dark, '#ffffff'], pair = [p.bg[0], pick(p.ink) || dark], glow = con(p.bg[0], deep) >= 3 ? pair : ['#ffffff', dark];
  const soft = [.14, .11, .08].map(t => blend(p.bg[0], p.ink, t)).find(c => con(c, p.ink) >= 4.6) || [.25, .4, .6, .8].map(t => blend(p.bg[0], p.on, t)).find(c => con(c, p.ink) >= 4.6) || p.on, line = blend(paper, text, .16), tint2 = blend(tint, text, .08); return { paper, text, tint, tint2, deep, btn, glow, soft, line };
};
// Photos in rows that fill the width with nothing cut off. Gives each photo its share of its row, in percent.
const fitRows = (R, goal) => { const best = [[0, 0]]; for (let i = 1; i <= R.length; i++) { best[i] = [1e9, 0]; for (let j = 0; j < i; j++) { const sum = R.slice(j, i).reduce((a, b) => a + b, 0), c = best[j][0] + Math.log(sum / goal) ** 2; if (c < best[i][0]) best[i] = [c, j]; } } const w = []; let low = 9; for (let i = R.length; i; i = best[i][1]) { const j = best[i][1], sum = R.slice(j, i).reduce((a, b) => a + b, 0); low = Math.min(low, sum); for (let q = j; q < i; q++) w[q] = R[q] / sum * 100; } return [w, low]; };

for (const q of places) {
  if (only.length && !only.includes(q.slug)) continue; const p = q.inks?.[0] ? { ...q, ink: q.inks[0][0], on: q.inks[0][1], ink0: q.ink, on0: q.on } : q; const full = p.full || p.name, who = esc(full.replace(/\.$/, '')), fonts = [...new Set(p.fonts)], tel = 'tel:+1' + p.phone.replace(/\D/g, ''), U = `https://joudrie.github.io/${p.slug}/`, all = [...new Set([...fonts, 'Karla'])]; for (const f of all) if (!FACE[f]) throw Error('No lettering called ' + f);
  const T = tone(p), map = p.at && `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${full}, ${p.at}, ${p.town}`)}`, msg = `Hi Sean, I saw the front page you made for ${full.replace(/\.$/, '')}.`, city = p.town.split(',')[0];
  const A = ART[p.slug] || {}, dir = `${here}/art/${p.slug}`, used = new Set(), dim = n => size(`${dir}/${n}.webp`), pic = (n, alt, c = '', lazy = 1) => { const [w, h] = dim(n); used.add(n); return `<img${c ? ` class="${c}"` : ''} src="/${p.slug}/own/${n}.webp" width="${w}" height="${h}" alt="${esc(alt)}"${lazy ? ' loading="lazy"' : ''} decoding="async">`; };
  const Q = NEED[p.slug]; if (!Q) throw Error('No buttons for ' + p.slug); const icons = new Set(), ico = n => { if (!LINE[n]) throw Error('No icon ' + n); icons.add(n); return `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`; };
  const h2 = L => `<h2 class="head">${amp((Array.isArray(L) ? L : [L]).join(' '))}</h2>`;

  // What they sell: a full menu in parts, or one short list. Rows can show their own photo.
  const cost = c => (Array.isArray(c) ? c : c ? [c] : []).map(x => `<b class="cost">${x}</b>`).join(''), listName = p.list || 'Prices';
  const parts = A.sections?.map(([t, note, items, cols], i) => `<details class="part" id="m${i}" style="--c:${cols ? cols.length : 1}"${i ? '' : ' open'}><summary><h3>${esc(t)}</h3><small>${items.length}</small></summary>${cols || note ? `<p class="cols">${note ? `<span>${esc(note)}</span>` : '<span></span>'}${cols ? cols.map(c => `<i>${esc(c)}</i>`).join('') : ''}</p>` : ''}<ul>${items.map(([a, d, c]) => `<li><b>${esc(a)}</b>${cost(c)}${d ? `<small>${esc(d)}</small>` : ''}</li>`).join('')}</ul></details>`).join('');
  const priced = A.menu?.some(m => m[2]), shown = A.menu?.filter(m => m[3] != null && A.ring?.[m[3]]) || [], plates = shown.length > 2 && !p.noplates ? shown : [], rest = A.menu?.filter(m => !plates.includes(m)) || [];
  const words = ([a, d]) => `<b>${esc(a)}</b>${d ? `<small>${esc(d)}</small>` : ''}`, rows = (plates.length ? `<ul class="plates">${plates.map(m => `<li>${pic(A.ring[m[3]][0], A.ring[m[3]][1])}${words(m)}${cost(m[2])}</li>`).join('')}</ul>` : '') + (rest.length ? `<ul class="rows">${rest.map(m => `<li><div>${words(m)}</div>${cost(m[2])}</li>`).join('')}</ul>` : '');
  const list = parts || rows ? `<section class="list" id="menu">\n  ${h2(A.mhead || listName)}${A.asof ? `\n  <p class="asof">${esc(A.asof)}</p>` : ''}\n  ${parts ? `<div class="parts">${parts}</div>` : rows}\n</section>\n` : '';

  // Photos. The first screen can show one of their own; the rest are a gallery that opens big.
  const shot = A.hero ? pic(A.hero[0], A.hero[1], 'shot', 0) : '', taken = new Set([A.hero?.[0], ...plates.map(m => A.ring[m[3]][0])]), G = [...(A.stills || []), ...(A.ring || [])].filter((g, i, L) => !taken.has(g[0]) && L.findIndex(x => x[0] == g[0]) == i);
  const R = G.map(g => { const [w, h] = dim(g[0]); return w / h; }), [ph] = fitRows(R, 2.2), [dk, low] = fitRows(R, 3.7), pics = G.length ? `<section class="pics" id="pics">\n  ${h2(A.phead || 'Photos')}\n  <div class="grid"${low < 2 ? ` style="--max:${Math.round(low * 620)}px"` : ''}>${G.map(([n, alt], i) => `<button type="button" data-p="${i}" style="--p:${ph[i].toFixed(3)};--d:${dk[i].toFixed(3)}" aria-label="Open the photo: ${esc(alt)}">${pic(n, alt)}</button>`).join('')}</div>\n</section>\n` : '';

  // Places without photos get the three things they are known for, each with a still of the piece doing it
  const inks = i => p.inks?.[i] || [p.ink0 || p.ink, p.on0 || p.on], known = !(p.known ?? G.length + plates.length < 3) ? '' : `<section class="known" aria-label="What ${esc(p.name)} does">${p.beats.map(([L, t], i) => `\n  <article style="--b:${p.bg[i + 1]};--i:${inks(i + 1)[0]}"><div><h3>${amp(L.join(' '))}</h3><p>${esc(t)}</p></div><img src="/${p.slug}/b${i + 1}.webp" alt="" loading="lazy" decoding="async"></article>`).join('')}\n</section>\n`;

  // About, with their logo big or a photo of the place
  const face = A.art || 'logo', mark = A.logo || A.art ? face : 0, aboutPic = mark ? pic(mark, A.says || `${who} logo`, A.logo == 'plate' || A.art ? 'plate' : 'cut') : '';
  const about = p.about ? `<section class="about${aboutPic ? ' has' : ''}" id="about">\n  <div>${h2(p.ahead || `About ${p.short2 || p.name}`)}${p.about.map(t => `<p>${esc(t)}</p>`).join('')}</div>${aboutPic ? `\n  <figure>${aboutPic}</figure>` : ''}\n</section>\n` : '';

  // Buttons. The ones that aren't built say what they will do (see needs.mjs).
  const to = { '=tel': tel, '=sms': 'sms:' + tel.slice(4), '=map': map, '=book': p.book?.[1], '=#menu': list && '#menu', '=#pics': pics ? '#pics' : plates.length && '#menu' }, press = ([i, t, note], words, icon, c = '', style = '') => { const real = note[0] == '='; if (real && !to[note]) throw Error(`${p.slug}: ${t} goes nowhere`); const k = (c ? ` class="${c}"` : '') + (style ? ` style="${style}"` : ''), inner = (icon ? ico(i) : '') + `<span>${esc(words)}</span>`; return real ? `<a href="${to[note]}"${k}>${inner}</a>` : `<button type="button"${k} data-t="${esc(t)}" data-n="${esc(note)}">${inner}</button>`; };
  const main = Q.main == 'real' ? ['calendar-days', p.book[0], '=book'] : Q.main, isCall = main[2] == '=tel', second = Q.call ? press(main, main[1]) : list ? `<a href="#menu"><span>${esc(Q.see || (listName == 'Menu' ? 'See the menu' : listName))}</span></a>` : isCall && Q.also ? press(Q.also, Q.also[1]) : `<a href="${tel}"><span>Call us</span></a>`;
  const go = Q.call ? `<a href="${tel}" class="first">${ico('phone')}<span>Call now</span></a>${second}` : press(main, main[1], 0, 'first') + second;
  const acts = `<section class="do" id="do">\n  ${h2(Q.h)}\n  <div class="acts">${Q.do.map(d => press(d, d[1], 1)).join('')}</div>\n</section>\n`;
  const nav = [list && ['#menu', listName], pics && ['#pics', 'Photos'], about && ['#about', 'About'], p.hours ? ['#find', 'Hours'] : p.at && ['#find', 'Find us'], ['#contact', 'Contact']].filter(Boolean), links = nav.map(([h, t]) => `<a href="${h}">${esc(t)}</a>`).join('');
  const social = Q.on.map(o => `<button type="button" aria-label="${LOGO[o][0]}" data-t="${LOGO[o][0]}" data-n="One tap to your ${LOGO[o][0]} page."><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${LOGO[o][1]}</svg></button>`).join('');
  const brand = A.logo ? (r => `<span class="logo${A.logo == 'plate' ? ' plate' : ''}" style="--r:${r.toFixed(3)}${A.edge ? `;--edge:${A.edge}` : ''}">${pic('logo', '', '', 0)}</span>`)((([w, h]) => w / h)(dim('logo'))) : `<span class="word">${amp(p.short2 || p.name)}</span>`;
  const where = p.at ? `<a href="#find">${esc(p.at)}, ${esc(city)}</a>` : '';
  const facts = p.hours || where ? `<p class="now">${p.hours ? `<a class="today" href="#find">${ico('clock')}<span></span></a>` : ''}${where && !p.hours ? where.replace('<a ', '<a class="where" ').replace('>', '>' + ico('map-pin') + '<span>').replace('</a>', '</span></a>') : ''}</p>` : '';

  // Hours, address, phone
  const frontPic = A.front ? pic(A.front[0], A.front[1], 'front') : '';
  const visit = `<section class="visit${frontPic ? ' has' : ''}" id="find">\n  ${h2(p.come || ['Come', 'see us'])}\n  <div class="cards">
    ${p.hours ? `<div class="hours"><h3>Hours</h3><dl>${p.hours.map(([d, n, h]) => `<div data-d="${d}"><dt>${n}</dt><dd>${h}</dd></div>`).join('')}</dl></div>` : ''}
    ${p.at ? `<div class="place"><h3>Address</h3><address>${p.at}<br>${p.town}${p.spot ? `<small>${p.spot}</small>` : ''}</address><a class="btn" href="${map}">${ico('map-pin')}<span>Get directions</span></a></div>` : ''}
    <div class="ring" id="contact"><h3>Phone</h3><a class="big" href="${tel}">${p.phone}</a>${p.at ? '' : `<small>${amp(p.area || `We’re in ${city}.`)}</small>`}<a class="btn" href="${tel}">${ico('phone')}<span>Call us</span></a></div>
  </div>${frontPic ? '\n  ' + frontPic : ''}\n</section>\n`;
  const from = [A.logo && 'logo', (G.length || plates.length || A.front || A.hero) && 'photos', parts ? listName.toLowerCase() : A.menu && !A.mine && (priced ? 'prices' : listName == 'Menu' ? 'menu' : 'services')].filter(Boolean), src = from.length > 1 ? from.slice(0, -1).join(', ') + ' and ' + from.at(-1) : from[0];
  const sprite = () => `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${[...icons].map(i => `<symbol id="i-${i}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${LINE[i]}</symbol>`).join('')}</svg>\n`;
  const data = { kind: p.kind, bg: p.bg, fonts, pop: p.pop || p.ink, short: p.short || p.name.toUpperCase(), dial: p.dial, paints: p.paints, paintBg: p.paintBg, slug: p.slug, ink: p.ink, on: p.on, back: p.back == 'cuts' ? undefined : p.back, opt: p.opt, lh: p.lh };
  const body = `<main id="top">
<section class="hero${shot ? ' photo' : ''}">
  <div class="back" aria-hidden="true">${p.back && p.back != 'cuts' ? `<i class="${p.back}"></i>` : ''}</div>
  <div class="spin" aria-hidden="true"></div>
  <h1 class="name">${p.lines.map(l => `<span>${amp(l)}</span>`).join(' ')}</h1>
  <div class="intro"><p class="say">${esc(p.say)}</p>${facts}<div class="go">${go}</div></div>
  <div class="piece" aria-hidden="true"><i class="hint">${p.hint}</i>${p.paints ? `<div class="paints">${p.paints.map((c, j) => `<button type="button" style="--c:${c}" tabindex="-1"></button>`).join('')}</div>` : ''}</div>${shot ? '\n  ' + shot.replace('<img ', `<img style="--at:${A.hero[2] || '50% 50%'}" `) : ''}
</section>
${acts}${list}${known}${pics}${about}${visit}</main>`;
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(full)}, a sample front page by Sean Joudrie</title>
<meta name="description" content="A sample front page Sean Joudrie made for ${esc(p.name)}. Not their official website.">
<meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="${p.bg[0]}">
<meta property="og:title" content="A front page for ${esc(full)}">
<meta property="og:description" content="A sample made by Sean Joudrie in Wakefield.">
<meta property="og:type" content="website"><meta property="og:url" content="${U}">
<meta property="og:image" content="${U}preview.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='7' fill='${p.ink}'/><circle cx='16' cy='16' r='8' fill='${p.bg[0]}'/></svg>`)}">
<link rel="preload" as="font" type="font/woff2" crossorigin href="/demo/fonts/${FACE[p.fonts[0]].files[0]}">
<style>${all.map(f => FACE[f].css).join('')}:root{--look:url(/${p.slug}/look.webp);--bg:${p.bg[0]};--ink:${p.ink};--on:${p.on};--paper:${T.paper};--text:${T.text};--tint:${T.tint};--tint2:${T.tint2};--soft:${T.soft};--line:${T.line};--deep:${T.deep};--btn:${T.btn[0]};--btnt:${T.btn[1]};--glow:${T.glow[0]};--glowt:${T.glow[1]};--face:'${p.fonts[0]}';--body:'${p.fonts[1] || p.fonts[0]}';--w:${p.w};--st:${p.st || '100%'};--ls:${p.ls};--lh:${Math.max(p.lh || .86, .84)};--rad:${p.rad ?? 10}px}</style>
<link rel="stylesheet" href="/front/front.css">
<script>document.documentElement.className='js'</script>
<script type="application/json" id="d">${JSON.stringify(data)}</script>
${need(p.kind).map(f => `<link rel="modulepreload" href="/front/${f}">`).join('')}<script src="/front/front.js" type="module"></script>
</head>
<body class="k-${p.kind}${p.cls ? ' ' + p.cls : ''}">
@SPRITE<a class="sample" href="#made">Sample front page by Sean Joudrie</a>
<header class="bar">
  <a class="brand" href="#top" aria-label="${who}, top of the page">${brand}</a>
  <nav class="links" aria-label="Main">${links}</nav>
  <div class="tools">${press(main, isCall && Q.also ? Q.also[1] : Q.bar, 0, 'act')}<a class="call" href="${tel}" aria-label="Call ${p.phone}">${ico('phone')}<span class="c1">Call</span><span class="c2">${p.phone}</span></a><button class="more" type="button" aria-expanded="false" aria-controls="sheet" aria-label="Menu"><i></i><i></i></button></div>
  <nav class="sheet" id="sheet" aria-label="All pages" hidden>${links}</nav>
</header>
${body}
<footer>
  <div class="sig"><b>${amp(p.name)}</b><a href="${tel}">${p.phone}</a></div>
  <nav aria-label="Bottom">${links.replace(/<a href="#contact">Contact<\/a>/, '')}</nav>
  <div class="social">${social}</div>
</footer>
<div class="soon" role="status" aria-live="polite"></div>
<dialog class="big" aria-label="Photo"><img alt=""><p></p><button type="button" data-go="-1" aria-label="Previous photo">${ico('chevron-left')}</button><button type="button" data-go="1" aria-label="Next photo">${ico('chevron-right')}</button><button type="button" data-go="0" aria-label="Close">${ico('x')}</button></dialog>
<section class="made" id="made"><div>
  <h2>I’m Sean, and I made this for ${who}.</h2>
  <p>It’s a sample front page, not their real website. I’m a Wakefield resident and I design websites. If you own the place and you like it, I’ll hook up all the buttons and finish it with your ${G.length || plates.length || A.front || A.hero ? 'newest photos' : 'photos'} and your words.</p>
  <nav><a href="sms:+1${ME.t}?&body=${encodeURIComponent(msg)}">Text me</a><a href="tel:+1${ME.t}">Call me</a><a href="mailto:${ME.e}?subject=${encodeURIComponent('The front page you made')}&body=${encodeURIComponent(msg)}">Email me</a></nav>
  <p>Sean Joudrie, ${ME.p}</p>
  <small>${A.src ? A.src + ' ' : from.length ? `The ${src} came from your own pages online, just to show you how it could look. ` : ''}The ${from.length ? 'other ' : ''}details came from public listings and a few are my best guess, so tell me what’s wrong and I’ll fix it. If you’d rather not have this up, tell me and I’ll take it down.</small>
</div></section>
</body>
</html>
`.replace('@SPRITE', sprite); fs.mkdirSync(`${out}/${p.slug}`, { recursive: true }); fs.writeFileSync(`${out}/${p.slug}/index.html`, html); fs.rmSync(`${out}/${p.slug}/own`, { recursive: true, force: true }); if (used.size) { fs.mkdirSync(`${out}/${p.slug}/own`); for (const n of used) fs.copyFileSync(`${dir}/${n}.webp`, `${out}/${p.slug}/own/${n}.webp`); } }
console.log('Made', only.length || places.length, 'front pages.');
