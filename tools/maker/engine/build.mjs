// Makes the website: site.json → site/.   node engine/build.mjs [--done]     Run it inside the customer's folder.
import fs from 'fs'; import path from 'path'; import crypto from 'crypto'; import { spawnSync } from 'child_process'; import { pathToFileURL } from 'url';
import helpers, { esc, plain, size, draw, digits } from './help.mjs'; import * as F from './frame.mjs'; import * as C from './color.mjs'; import { wide } from './parts/widths.mjs'; import { DAY, NAME } from './client/when.js';
const T0 = Date.now(), root = process.cwd(), here = import.meta.dirname, out = root + '/site', cache = root + '/.cache', warn = [], notes = [], hash = b => crypto.createHash('sha1').update(b).digest('hex').slice(0, 8), has = f => fs.existsSync(f), read = f => fs.readFileSync(f, 'utf8'), arr = x => x == null || x === '' ? [] : [].concat(x), load = async f => has(f) ? import(pathToFileURL(f).href) : null;
const stamp = s => fs.appendFileSync(root + '/times.txt', `${new Date().toISOString()} ${s}\n`), stop = L => { console.error('\nNot built. Fix this:\n' + arr(L).map(l => '- ' + l).join('\n')); stamp('build stopped'); process.exit(1); }, oops = m => Object.assign(Error(m), { known: 1 });
process.on('uncaughtException', e => stop(e.known ? e.message : `${e.message}${(e.stack?.match(/(parts|client|styles)\/[\w/-]+\.m?js:\d+/) || [''])[0] && `  (in ${e.stack.match(/(parts|client|styles)\/[\w/-]+\.m?js:\d+/)[0]})`}${process.env.DEBUG ? '\n' + e.stack : ''}`));

// ---------- the facts ----------
if (!has(root + '/site.json')) stop(`There’s no site.json in ${root}. Run this inside the customer’s folder, or make one with new.sh.`);
let site; try { site = JSON.parse(read(root + '/site.json')); } catch (e) { const at = +(e.message.match(/position (\d+)/)?.[1] ?? -1), t = read(root + '/site.json'); stop(`site.json isn’t plain JSON${at >= 0 ? `, look at line ${t.slice(0, at).split('\n').length}: ${t.slice(Math.max(0, at - 40), at + 20).replace(/\s+/g, ' ')}` : ''} (${e.message})`); }
for (const k of ['name', 'town']) if (!site[k]) stop(`site.json has no “${k}”.`);
const raw = structuredClone(site); if (Array.isArray(site.wants) || typeof site.wants == 'string') { site.wants = Object.fromEntries(arr(site.wants).flatMap(w => typeof w == 'string' ? w.split(/[\s,]+/) : []).map(w => [w, 1])); notes.push('wants was a list, it was read as yes to each of them. Write it as { "book": 1, "order": 0 }.'); } else if (typeof site.wants != 'object') site.wants = {};
const W = site.wants ||= {}, off = k => W[k] === 0 || W[k] === false, KM = await load(here + '/kinds.mjs'); if (KM && !KM.default[site.kind]) notes.push(`kind: ${site.kind ? `“${site.kind}” isn’t in engine/kinds.mjs` : 'it’s empty'}, so the pages are the plain ones. It can be ${Object.keys(KM.default).join(', ')}.`); if (!KM) warn.push('engine/kinds.mjs isn’t there, so nothing was filled in from it.');
const kind = (KM?.default?.[site.kind] && (KM.plan ? KM.plan(site) : KM.default[site.kind])) || {}, SECT = { gallery: 'photos', moving: 'piece', ...KM?.WANTS }, dropped = new Set(Object.keys(W).filter(off).flatMap(k => arr(SECT[k] || k).concat(k == 'gallery' ? 'beforeafter' : [])));
if (off('prices')) site.list = arr(site.list).map(g => ({ ...g, cols: undefined, items: arr(g.items).map(i => typeof i == 'string' ? i : { ...i, price: undefined }) })); for (const d of dropped) delete site[{ beforeafter: 'beforeAfter' }[d] || d];
if (site.piece && !W.moving) delete site.piece; if (site.piece && !has(root + '/' + (site.piece.file || 'piece.js'))) { warn.push('There’s no piece.js yet, so a turning sign with their name stands in for it.'); site.piece.standin = 1; }
for (const k of ['book', 'quote', 'order']) if (W[k] && !site[k] && !off(k)) site[k] = {};
// what comes after the first price goes in the small line under the name
for (const g of arr(site.list)) for (const x of arr(g.items)) if (typeof x.price == 'string' && x.price.length > 14) { const m = x.price.match(/^((?:from|about|starts? at|starting at|up to)?\s*\$[\d,.]*\d(?:\s*(?:[–-]|to)\s*\$?[\d,.]*\d)?\+?(?:\s*(?:\/|per|an?|each)\b\s?\w*)?)\s*[,;(:]?\s+(.+?)\)?$/i); if (m) { x.price = m[1]; x.note = [x.note, m[2][0].toUpperCase() + m[2].slice(1)].filter(Boolean).join('. '); } }
site.state ||= 'MA'; site.social ||= {}; site.home ||= {}; if (!arr(site.home.head).length) site.home.head = arr(kind.h1).length ? kind.h1 : [plain(site.name), `in ${site.town}`];
if (!site.home.say) { const A = arr(site.area); site.home.say = site.at ? `${site.at} in ${site.town}${site.spot ? `, ${site.spot[0].toLowerCase()}${site.spot.slice(1)}` : ''}.` : A.length > 1 ? `We come to ${A.length > 4 ? `${A.slice(0, 3).join(', ')} and ${A.length - 3} more towns` : `${A.slice(0, -1).join(', ')} and ${A.at(-1)}`}.` : ''; } site.first ||= kind.first || 'call'; site.second ||= kind.second || (site.first == 'call' ? 'services' : 'call'); site.do ||= kind.do || ['services', 'directions', 'hours']; site.actions = Object.fromEntries([...new Set([...Object.keys(kind.actions || {}), ...Object.keys(site.actions || {})])].map(k => [k, { ...kind.actions?.[k], ...site.actions?.[k] }]));

// ---------- the style ----------
const dirOf = n => [root + '/styles/' + n, here + '/styles/' + n].find(d => has(d + '/style.css')), sn = site.style && dirOf(site.style) ? site.style : 'standard', sdir = dirOf(sn); if (site.style && site.style != sn) notes.push(`style: there’s no engine/styles/${site.style}, so it’s “standard”. There is: ${fs.readdirSync(here + '/styles').join(', ')}.`);
const style = (await load(sdir + '/style.mjs'))?.default || {}, pick = x => typeof x == 'function' ? x(site, kind) : x, type = { '--w': 700, '--ls': '-.02em', '--lh': 1, '--st': '100%', ...pick(style.type), ...(site.fonts?.length && { '--w': 700, '--st': '100%' }), ...Object.fromEntries(Object.entries(site.letters || {}).map(([k, v]) => ['--' + k, v])) }, fonts = site.fonts?.length ? [...site.fonts] : [...pick(style.fonts) || ['Archivo', 'Archivo']]; fonts[1] ||= fonts[0];
const colors = { ...pick(style.colors), ...Object.fromEntries(Object.entries(site.colors || {}).filter(([, v]) => v)) }; if (site.colors?.main && !site.colors.second) delete colors.second; colors.main ||= '#1d3f8f';
const T = C.tones(colors), extra = { ...style.vars?.(site, { ...C, ...colors, tones: T }) }; for (const [k, v] of Object.entries(extra)) if (v && typeof v == 'object') { Object.assign(T[k] ||= {}, v); delete extra[k]; } else if (k in T.plain) { T.plain[k] = v; delete extra[k]; }
notes.push(...C.mend(T));
const FACE = {}; for (const [css, n, f] of read(here + '/fonts/fonts.css').matchAll(/@font-face \{ font-family: '([^']+)';[^}]*url\(([^)]+)\)[^}]*\}/g)) (FACE[n] ||= []).push([css, f]); for (const f of fonts) if (!FACE[f]) stop(`fonts: there’s no lettering called “${f}”. There is: ${Object.keys(FACE).join(', ')}.`);
Object.assign(type, extra); const letters = { fonts, w: type['--w'], ls: type['--ls'], st: type['--st'] };

// ---------- the pages ----------
const SECTIONS = 'do list photos beforeafter book quote order classes hours find area about people faq said homes docs note piece html'.split(' '), PARTS = {}, part = async n => PARTS[n] ||= await (async () => { for (const d of [root + '/parts/', here + '/parts/']) if (has(d + n + '.mjs')) { const m = (await load(d + n + '.mjs')).default; if (m?.html) return { ...m, name: n, css: has(d + n + '.css') ? d + n + '.css' : '', js: m.js && [d + '../client/' + n + '.js', d + n + '.js'].find(has) }; } if (!SECTIONS.includes(n)) stop(`There’s no section called “${n}”. The sections: ${SECTIONS.join(', ')}.`); warn.push(`engine/parts/${n}.mjs isn’t there yet, so that section was left out.`); return { name: n, html: () => '' }; })();
const norm = L => arr(L).map(p => typeof p == 'string' ? [p, {}] : [p[0], p[1] || {}]).filter(([n]) => !dropped.has(n));
const DEF = [{ id: 'services', nav: 'Services', head: ['What we do'], parts: ['list', 'faq'] }, { id: 'photos', nav: 'Photos', head: ['Photos'], parts: ['beforeafter', 'photos'] }, { id: 'about', nav: 'About', head: ['About us'], parts: ['about', 'people', 'said'] }, { id: 'contact', nav: 'Contact', head: ['Call or come by'], parts: ['book', 'quote', 'find', 'hours'] }];
const PAGES = [{ ...site.home, id: 'home', nav: 'Home', parts: norm(site.home.parts || kind.home || ['do', ['list', { max: 6 }], 'about', ['photos', { max: 6 }], 'said', 'hours']) }, ...arr(site.pages || kind.pages || DEF).map(p => ({ ...p, nav: p.nav || p.id[0].toUpperCase() + p.id.slice(1), head: arr(p.head).length ? arr(p.head) : [p.nav || p.id], parts: norm(p.parts) }))];
for (const p of PAGES) { if (!/^[a-z0-9-]+$/.test(p.id)) stop(`pages: the id “${p.id}” can only have small letters, numbers and dashes.`); for (const [n] of p.parts) await part(n); } { const ids = PAGES.map(p => p.id), two = ids.find((x, i) => ids.indexOf(x) != i); if (two) stop(`pages: there are two pages called “${two}”.`); }
const every = await load(here + '/parts/every.mjs');

// ---------- pictures and files ----------
fs.mkdirSync(cache + '/pics', { recursive: true }); const files = new Map(), wantPics = new Map(), pics = new Map(), icons = new Map(), P_OK = /\.(webp|jpe?g|png)$/i;
const put = (name, body) => { const e = path.extname(name), f = `a/${path.basename(name, e)}-${hash(body)}${e}`; files.set(f, body); return f; }, find = n => ['.webp', '.jpg', '.jpeg', '.png'].map(e => `${root}/photos/${String(n).replace(P_OK, '')}${e}`).find(has), listOf = d => has(d) ? fs.readdirSync(d).filter(f => P_OK.test(f)).map(f => f.replace(P_OK, '')).join(', ') || 'nothing yet' : 'nothing yet';
const pic = name => { if (pics.has(name)) return pics.get(name); const src = find(name); if (!src) throw oops(`The picture “${name}” isn’t in photos/. There is: ${listOf(root + '/photos')}.`); const [w, h] = size(src), id = hash(fs.readFileSync(src)), small = [480, 900, 1400].filter(x => x < w * .85).map(x => [`${cache}/pics/${id}-${x}.webp`, x]); small.forEach(([f, x]) => { if (!has(f)) wantPics.set(f, [src, x]); }); const p = { w, h, src, set: () => [...small, [src, w]].filter(([f]) => has(f)) }; pics.set(name, p); return p; };
const shrink = () => { if (!wantPics.size) return; const r = spawnSync('python3', ['-I', '-c', 'import sys,json\nfrom PIL import Image, ImageOps\nfor o,(s,w) in json.load(sys.stdin).items():\n i=ImageOps.exif_transpose(Image.open(s)); i=i.convert("RGBA" if "A" in i.getbands() or "transparency" in i.info else "RGB"); i.resize((w,round(i.height*w/i.width)),Image.LANCZOS).save(o,"WEBP",quality=80,method=5)'], { input: JSON.stringify(Object.fromEntries(wantPics)) }); if (r.status) warn.push('The smaller copies of the pictures couldn’t be made (that needs python3 with Pillow), so phones load the big ones.'); wantPics.clear(); };
const doc = f => { const s = [root + '/docs/' + f, root + '/photos/' + f, root + '/' + f].find(has); if (!s) throw oops(`The file “${f}” isn’t there. Put it in docs/ in this folder.`); return s; };

// ---------- the sections: once to see what there is, once for real ----------
let ON = null; const K = { kind, style: { ...style, name: sn, use: { ...pick(style.use) } }, pages: PAGES, letters, wide: s => Math.max(.3, wide(s, letters)), icon: n => { if (!icons.has(n)) icons.set(n, draw(n)); }, pic: n => { const p = pic(n); return { w: p.w, h: p.h, set: ON ? p.set().map(([f, w]) => [put(String(n).replace(P_OK, '').replace(/[^\w-]/g, '') + (w == p.w ? '' : '-' + w) + path.extname(f), fs.readFileSync(f)), w]) : [['', p.w]] }; }, file: f => put(path.basename(f).replace(/[^\w.-]/g, '-'), fs.readFileSync(doc(f))), bytes: f => fs.statSync(doc(f)).size, on: id => ON ? ON[id] || [] : PAGES.find(p => p.id == id)?.parts.map(x => x[0]) || [] };
K.where = (n, cur) => { const L = PAGES.filter(p => K.on(p.id).includes(n)).map(p => p.id); return L.find(x => x == n) || L.find(x => x == cur && x != 'home') || L.find(x => x != 'home') || L[0] || ''; };
const toneOf = (n, o, prev) => { if (o.tone && !T[o.tone]) stop(`tone: “${o.tone}” isn’t one of ${Object.keys(T).join(', ')}.`); const t = o.tone || { note: 'main', ...pick(style.tones) }[n]; return t && (o.tone || t != prev) ? t : prev == 'plain' ? 'tint' : 'plain'; };
const FOODY = /restaurant|food|pizza|bak|cafe|coffee|deli|cater|diner/.test(site.kind || ''), priced = arr(site.list).some(g => arr(g.items).some(i => i.price)), HEAD = { list: FOODY ? 'Menu' : priced ? 'Prices' : 'What we do', photos: 'Photos', beforeafter: 'Before and after', book: 'Pick a time', quote: 'Get a quote', order: 'Order', classes: 'The week', hours: 'Hours', find: site.at ? 'Find us' : 'Get in touch', area: 'Where we go', about: 'About us', people: 'Who you’ll meet', faq: 'Good to know', said: 'What people say', homes: 'Homes', docs: 'Forms', ...kind.heads };
const PAIRS = style.pairs || [['hours', 'find'], ['find', 'hours']];
const render = p => {
  const h = helpers(site, K, p), seen = {}, used = []; let prev = p.id == 'home' ? 'plain' : 'main', L = [];
  // hours never stand alone when there's an address to put next to them
  const want = [...p.parts], hi = want.findIndex(([n]) => n == 'hours'); if (hi >= 0 && site.at && !want[hi][1].alone && !want.some(([n]) => n == 'find') && PARTS.find) want.splice(hi + 1, 0, ['find', {}]);
  want.forEach(([n, o0], i) => {
    const o = { ...o0 }; o.tone = toneOf(n, o, prev); o.as ||= K.style.use[n]; h.tone = o.tone; h.color = T[o.tone]; const inner = String(PARTS[n].html(site, o, h) || ''); if (!inner.trim()) return;
    used.push(n); seen[n] = (seen[n] || 0) + 1; prev = o.tone; const id = o.id || (seen[n] > 1 ? `${n}-${seen[n]}` : n), first = p.id != 'home' && used.length == 1, head = o.head ?? (HEAD[n] && !first ? arr(HEAD[n]) : ''), sub = !PARTS[n].say && o.say;
    L.push([n, `<section class="part p-${n} t-${o.tone}${head?.length || sub ? '' : ' bare'}" id="${id}" data-part="${n}">${head?.length || sub ? `<header>${h.head(head, 'h2')}${sub ? `<p class="sub">${esc(sub)}</p>` : ''}</header>` : ''}<div class="in">${inner}</div></section>`]);
  });
  let body = ''; for (let i = 0; i < L.length; i++) { const [n, x] = L[i], q = L[i + 1]; if (q && PAIRS.some(([a, b]) => a == n && b == q[0])) { body += `<div class="pair">${x}${q[1]}</div>\n`; i++; } else body += x + '\n'; }
  h.used = used; return { p, h, used, body };
};
const on = Object.fromEntries(PAGES.map(render).map(r => [r.p.id, r.used])); PAGES.filter(p => p.id != 'home' && !on[p.id].length).forEach(p => { PAGES.splice(PAGES.indexOf(p), 1); notes.push(`The page “${p.nav}” was left out, there’s nothing to put on it yet.`); });
if (site.logo?.file) pic(site.logo.file); for (const p of PAGES) if (p.photo) pic(p.photo); shrink(); ON = on; icons.clear();

// ---------- scripts and lettering ----------
const bin = root + '/node_modules/.bin/esbuild'; if (!has(bin)) stop('esbuild isn’t here. Run  bash engine/ready.sh  first.');
const esb = (args, input) => { const r = spawnSync(bin, args, { cwd: root, input, encoding: 'utf8', maxBuffer: 3e7, env: { ...process.env, NODE_PATH: root + '/node_modules' } }); if (r.status) stop('A script or style has a mistake in it:\n' + (r.stderr || r.error)); return r.stdout; };
const live = [...new Set(PAGES.flatMap(p => on[p.id]))].map(n => PARTS[n]), rel = f => './' + path.relative(cache, f), pieceFile = site.piece && (site.piece.standin ? here + '/standin.js' : root + '/' + (site.piece.file || 'piece.js')), one = (f, n) => has(f) ? `import ${n} from '${rel(f)}';\n` : `const ${n} = null;\n`;
fs.writeFileSync(cache + '/main.js', `import start from '${rel(here + '/site.js')}';\n${one(here + '/client/every.js', 'every')}${one(style.js ? sdir + '/client.js' : '-', 'look')}start({ every, look, parts: { ${live.filter(P => P.js).map(P => `'${P.name}': () => import('${rel(P.js)}')`).join(', ')} }, piece: ${pieceFile ? `() => Promise.all([import('${rel(here + '/stage.js')}'), import('${rel(pieceFile)}')])` : 'null'} });\n`);
fs.rmSync(cache + '/js', { recursive: true, force: true }); esb([cache + '/main.js', '--bundle', '--minify', '--format=esm', '--splitting', '--target=es2022', '--preserve-symlinks', '--entry-names=[name]-[hash]', '--chunk-names=[name]-[hash]', `--outdir=${cache}/js`, '--log-level=error']);
const JS = fs.readdirSync(cache + '/js').filter(f => f.endsWith('.js')); JS.forEach(f => files.set('a/' + f, fs.readFileSync(`${cache}/js/${f}`))); const main = 'a/' + JS.find(f => f.startsWith('main-'));
const fontFile = {}, faces = [...new Set(fonts)].flatMap(f => FACE[f]).map(([css, f]) => css.replace(/url\([^)]+\)/, `url(${path.basename(fontFile[f] = put(f, fs.readFileSync(`${here}/fonts/${f}`)))})`)), V = { '--face': `'${fonts[0]}'`, '--text': `'${fonts[1]}'`, ...type, ...T.plain };
const cssFile = put('site.css', esb(['--loader=css', '--minify', '--target=chrome111,safari16.4', '--log-level=error'], [faces.join('\n'), `:root{${C.block(V)}}`, ...Object.entries(T).map(([n, v]) => `.t-${n}{${C.block(v)}}`), read(here + '/base.css'), has(here + '/parts/every.css') ? read(here + '/parts/every.css') : '', ...live.filter(P => P.css).map(P => read(P.css)), read(sdir + '/style.css'), has(root + '/extra.css') ? read(root + '/extra.css') : ''].join('\n')));

// ---------- the still pictures of the piece, the picture for sharing, the icon ----------
const D = site.piece && { ink: T.plain['--ink'], on: T.ink['--ink'], pop: colors.main, bg: site.piece.bg || [colors.main, T.tint['--bg'], colors.second || T.plain['--main'], colors.main], face: `"${fonts[0]}"`, text: `"${fonts[1]}"`, name: plain(site.name), opt: site.piece.opt || {}, ...(site.logo?.file && { logo: put('logo' + path.extname(find(site.logo.file)), fs.readFileSync(find(site.logo.file))) }) };
const made = await (await import('./shoot.mjs')).default({ root, here, cache, site, colors, T, V, fonts, faces: [...new Set(fonts)].flatMap(f => FACE[f]), pieceFile, D, warn, hash, find, plain, esb, wide: K.wide }), og = made.share && put('share.jpg', fs.readFileSync(made.share)), ico = made.icon && put('icon.png', fs.readFileSync(made.icon)); K.still = k => { const S = made.stills, s = S?.s[Math.round(k)] || S?.s[0]; return s && { ...s, tall: S.tall, span: S.span, url: put('piece-' + s.k + '.webp', fs.readFileSync(s.file)) }; };

// ---------- the pages themselves ----------
const web = (site.web || '').replace(/\/$/, ''), full = plain(site.full || site.name), where = `${site.town}, ${site.state}`, hoursAll = Object.entries(site.hours || {}).flatMap(([d, L]) => arr(L).map(s => { const [a, b] = s.split(/\s*[-–]\s*/), t = x => (x = x.padStart(5, '0')) >= '24:00' ? '23:59' : x; return { '@type': 'OpeningHoursSpecification', dayOfWeek: NAME[DAY.indexOf(d)], opens: t(a), closes: t(b) }; })), soc = Object.values(site.social).filter(Boolean);
const facts = { '@context': 'https://schema.org', '@type': kind.ld || 'LocalBusiness', name: full, telephone: site.phone ? '+1' + digits(site.phone) : undefined, email: site.email, url: web || undefined, image: web && og ? `${web}/${og}` : undefined, address: { '@type': 'PostalAddress', streetAddress: site.at, addressLocality: site.town, addressRegion: site.state, postalCode: site.zip, addressCountry: 'US' }, areaServed: site.area?.length ? site.area : undefined, sameAs: soc.length ? soc : undefined, openingHoursSpecification: hoursAll.length ? hoursAll : undefined };
const bits = { name: plain(site.name), phone: site.phone, text: site.text, email: site.email, hours: site.hours, holidays: site.holidays, notice: site.notice, D: D && { ...D, logo: undefined } }, sums = new Set(), guesses = [], cut = (t, n) => t.length <= n ? t : t.slice(0, t.lastIndexOf(' ', n - 1)).replace(/[,.;:]$/, '') + '…';
const page = (R, o = {}) => {
  const { h, p } = R, home = p.id == 'home', title = o.title || (home ? `${full} in ${where}` : `${plain(arr(p.head).join(' '))} | ${full}, ${site.town}`), desc = cut(home ? [plain(site.home.say || `${full} in ${where}.`), site.phone && `Call ${site.phone}.`].filter(Boolean).join(' ') : plain(p.say || `${arr(p.head).join(' ')} at ${full} in ${where}.`), 158), addr = web && !o.body ? `${web}/${home ? '' : p.id + '/'}` : '';
  h.tone = 'plain'; h.color = T.plain; const top = every?.strip?.(site, h) || '', use = n => style[n] || F[n], B = [top, use('header')(site, h), `<main id="main">${o.body || (home ? use('hero')(site, h) : use('title')(site, p, h)) + R.body}</main>`, use('footer')(site, h), use('dock')(site, h)].join('\n').replaceAll('%every%', h.every || ''), names = new Set([...B.matchAll(/href="#i-([\w-]+)"/g)].map(m => m[1]));
  let html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="${T[style.bar || 'plain']['--bg']}">
${addr ? `<link rel="canonical" href="${addr}">\n` : ''}<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">${addr ? `<meta property="og:url" content="${addr}">` : ''}${og ? `<meta property="og:image" content="${web ? web + '/' : h.root}${og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">` : ''}
${ico ? `<link rel="icon" type="image/png" href="${h.root}${ico}"><link rel="apple-touch-icon" href="${h.root}${ico}">\n` : ''}${[...new Set(fonts)].map(f => fontFile[(FACE[f].find(([c]) => f != fonts[0] || !/font-weight: \d+;/.test(c) || c.includes(`font-weight: ${letters.w};`)) || FACE[f][0])[1]]).map(f => `<link rel="preload" as="font" type="font/woff2" crossorigin href="${h.root}${f}">`).join('')}
<link rel="stylesheet" href="${h.root}${cssFile}">
<script type="module" src="${h.root}${main}"></script>
<script type="application/json" id="site">${JSON.stringify({ ...bits, root: h.root, ...(D?.logo && { logo: h.root + D.logo }) }).replace(/</g, '\\u003c')}</script>${home ? `\n<script type="application/ld+json">${JSON.stringify(facts).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body class="${home ? 'home' : 'inner'} s-${sn} pg-${p.id}">
<a class="skip" href="#main">Skip to the page</a>
<svg width="0" height="0" class="sprite" aria-hidden="true">${[...names].map(i => `<symbol id="i-${i}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons.get(i)}</symbol>`).join('')}</svg>
${B}
</body>
</html>
`;
  for (const m of html.matchAll(/<(\w+)[^>]*\sdata-guess(?:="([^"]*)")?[^>]*>([\s\S]{0,400}?)<\/\1>/g)) guesses.push(m[2] || plain(m[3]).replace(/\s+/g, ' ').trim()); html = html.replace(/\sdata-guess(="[^"]*")?/g, '');
  for (const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) sums.add(`'sha256-${crypto.createHash('sha256').update(m[1]).digest('base64')}'`);
  files.set(o.file || (home ? 'index.html' : `${p.id}/index.html`), html);
};
PAGES.map(render).forEach(r => page(r)); { const p = { id: '404', parts: [], head: ['Nothing here'] }, h = helpers(site, K, p); page({ p, h, body: '' }, { file: '404.html', title: `Nothing here | ${full}`, body: (style.lost || F.lost)(site, h) }); }
files.set('_headers', `/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Content-Security-Policy: default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self' ${[...sums].join(' ')}; connect-src 'self'; frame-ancestors 'self'; base-uri 'self'; form-action 'self' https:

/a/*
  Cache-Control: public, max-age=31536000, immutable

https://:project.pages.dev/*
  X-Robots-Tag: noindex

https://:version.:project.pages.dev/*
  X-Robots-Tag: noindex
`); files.set('robots.txt', `User-agent: *\nAllow: /\n${web ? `Sitemap: ${web}/sitemap.xml\n` : ''}`); if (web) files.set('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PAGES.map(p => `<url><loc>${web}/${p.id == 'home' ? '' : p.id + '/'}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.rmSync(out, { recursive: true, force: true }); for (const [f, b] of files) { fs.mkdirSync(path.dirname(`${out}/${f}`), { recursive: true }); fs.writeFileSync(`${out}/${f}`, b); }

// ---------- what to ask the owner ----------
const dig = (x, at = '') => x && typeof x == 'object' ? (x.guess ? [[x.name || x.say || x.label || x.at || at, x.price].filter(Boolean).join(', ')] : []).concat(...Object.entries(x).map(([k, v]) => dig(v, Array.isArray(x) ? at : k))) : [], G = [...new Set([...dig(raw), ...guesses].filter(Boolean))], hrs = Object.keys(site.hours || {}), days = [1, 2, 3, 4, 5, 6, 0].filter(d => !hrs.includes(DAY[d])).map(d => NAME[d]);
const Q = [...new Set([...arr(site.ask), ...[[!site.phone, 'What’s the phone number customers should call?'], [!hrs.length, 'What are your hours, day by day?'], [hrs.length && days.length, `Are you open on ${days.join(' or ')}?`], [!site.at && !site.area?.length, 'Where are you, or which towns do you go to?'], [!site.text, 'Is there a number that can get texts from customers? Which one?'], [!site.email, 'Which email should messages go to?'], [!site.photos?.length && !dropped.has('photos'), 'Can you send 5 to 10 photos of your work and the place?'], [!site.logo?.file, 'Do you have a logo? The bigger the file, the better.'], [!web, 'Do you have a web address already, and who set it up?'], [!site.list?.length, 'What do you do, and what does it cost?'], ...arr(kind.must).map(m => [m.need && (m.need == 'license' ? !site.license?.length : !site[m.need]), m.ask || m.rule]), ...arr(kind.ask).map(q => [1, typeof q == 'string' ? q : q.ask])].filter(([m, q]) => m && q).map(([, q]) => q)])];
fs.writeFileSync(root + '/ASK.md', `# Ask ${plain(site.name)}\n\n${Q.length ? Q.map(q => '- ' + q).join('\n') : 'Nothing left to ask.'}\n${G.length ? `\n## We guessed these. Are they right?\n${G.map(g => '- ' + g).join('\n')}\n` : ''}`);

const kb = [...files].reduce((a, [, b]) => a + b.length, 0) / 1024, took = ((Date.now() - T0) / 1000).toFixed(1); notes.forEach(n => console.log('Note: ' + n)); [...new Set(warn)].forEach(w => console.log('Look at: ' + w));
console.log(`Built ${PAGES.length} pages (${PAGES.map(p => p.id).join(', ')}), ${Math.round(kb)} KB, ${took} s. ${Q.length} questions and ${G.length} guesses for the owner in ASK.md.`); stamp(`build ${took} s`);
if (process.argv.includes('--done')) { const t = read(root + '/times.txt').match(/^\S+/)?.[0], m = Math.round((Date.now() - new Date(t)) / 6e4); stamp(`done, ${m} minutes in all`); console.log(`Done, ${m} minutes since the folder was made.`); }
