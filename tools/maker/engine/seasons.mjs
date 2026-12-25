// Seasonal looks: Christmas, spring, a sale. Colors, a line across the top and small drawings that come and go by date in the visitor's browser. The build calls this once with the finished files.
// quote#Plowing: the form with that one picked. The same line as in help.mjs, because an older site gets this file without that one
const aim = (u, q) => !u || /^[a-z]+:/i.test(u) ? u : u.replace(/(#.*)?$/, `?for=${encodeURIComponent(q)}$1`);
import fs from 'fs'; import crypto from 'crypto'; import { spawnSync } from 'child_process'; import * as C from './color.mjs'; import motifs from './motifs.mjs'; import art, { uri } from './seasons/art.mjs';
// name for the sheet · usual dates, every year · the line at the top when the owner has no words of their own. A sale has none of these: it all comes from the owner
export const LOOKS = {
  christmas: { name: 'Christmas', from: '12-01', until: '12-27', say: 'Merry Christmas and happy holidays' },
  newyear: { name: 'New Year', from: '12-28', until: '01-03', say: 'Happy New Year' },
  valentines: { name: 'Valentine’s Day', from: '02-01', until: '02-14', say: 'Happy Valentine’s Day' },
  spring: { name: 'Spring', from: '03-20', until: '05-15', say: 'Hello, spring' },
  july4: { name: 'Fourth of July', from: '06-27', until: '07-05', say: 'Happy Fourth of July' },
  summer: { name: 'Summer', from: '06-15', until: '08-31', say: 'Have a good summer' },
  fall: { name: 'Fall', from: '09-22', until: '11-28', say: 'Hello, fall' },
  halloween: { name: 'Halloween', from: '10-15', until: '10-31', say: 'Happy Halloween' },
  sale: { name: 'A sale', from: '', until: '', say: '' },
};
// second: what may take the place of their second color, best first · band: the strip at the top · pale: where the light band leans to
const PAINT = {
  christmas: { second: ['#edc566', '#f3f7f4', '#1d5a43', '#a3222f'], band: ['#15402f', '#7d1a29', '#17233f'], pale: '#e6f1f1' },
  newyear: { second: ['#ecca78', '#e9edf6', '#1a2342'], band: ['#141b36', '#3a1f45'], pale: '#e9ebf4' },
  valentines: { second: ['#f7b3c2', '#fdeef0', '#8f1f3d'], band: ['#8a1f3c', '#4d1836'], pale: '#fce6ea' },
  spring: { second: ['#f8bccb', '#fbe08f', '#2f6b45'], band: ['#2c5e43', '#6a2f58'], pale: '#ecf5e6' },
  july4: { second: ['#f4f6fa', '#c62b3a', '#1c3263'], band: ['#1b2f5e', '#a02230'], pale: '#e6ecf6' },
  summer: { second: ['#ffd25a', '#a5e0ec', '#0e4f70'], band: ['#0f5273', '#bf4326'], pale: '#e2f3f4' },
  fall: { second: ['#f0a640', '#f6dfb0', '#7a3215'], band: ['#6b2c17', '#2f4a33'], pale: '#f6e9d6' },
  halloween: { second: ['#f68c2e', '#f7e6c8', '#3a2348'], band: ['#38204c', '#5a240e'], pale: '#f5e5d2' },
  sale: { second: ['#ffd633', '#fff3c2', '#b91f2b'], band: ['#b81d2a', '#1c2a55', '#ffd633'], pale: '' },
};
const QUIET = ['lawyer', 'dentist', 'clinic', 'accountant'], lab = c => { const [r, g, b] = C.rgb(c).map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4), f = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116, x = f((.4124 * r + .3576 * g + .1805 * b) / .9505), y = f(.2126 * r + .7152 * g + .0722 * b), z = f((.0193 * r + .1192 * g + .9505 * b) / 1.089); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; }, far = (a, b) => { const x = lab(a), y = lab(b); return Math.hypot(...x.map((v, i) => v - y[i])); },   // how different two colors look, about 2 = barely
  isHex = x => /^#[0-9a-f]{6}$/i.test(x || ''), hash = b => crypto.createHash('sha1').update(b).digest('hex').slice(0, 8), esc = s => String(s).replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const DAY = /^(\d{4}-)?(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, num = d => Date.parse((d.length > 5 ? d : '2027-' + d) + 'T12:00Z') / 864e5;
// what stands in site.json → [{ look, from, until, say, to, quiet, days }], shortest first: Halloween goes before fall, a weekend sale before Christmas
export const read = (season, { kind = '', warn = [] } = {}) => [].concat(season || []).flatMap(s => {
  if (typeof s == 'string') s = { look: s }; const L = LOOKS[s?.look], no = m => (warn.push(`season: ${m}`), []); if (!L) return no(`there’s no look called “${s?.look ?? ''}”. There is: ${Object.keys(LOOKS).join(', ')}.`);
  const say = String(s.say || L.say).trim(); if (!say) return no('the sale look needs the owner’s own words in “say” (what’s on sale, how much, until when), so it was left out.');
  let { from = '', until = '' } = s; if (s.look == 'sale' && !(from && until)) return no('the sale look needs “from” and “until”, so it was left out.');
  for (const d of [from, until]) if (d && (!DAY.test(d) || new Date(num(d) * 864e5).getUTCDate() != d.slice(-2))) return no(`${s.look}: “${d}” isn’t a date. Write it like 2026-12-01.`);
  if (!from != !until || from.length != until.length) { const y = +(from || until).slice(0, 4), full = (from || until).length > 5; if (!from) from = (full ? `${L.from > until.slice(5) ? y - 1 : y}-` : '') + L.from; else if (!until) until = (full ? `${L.until < from.slice(5) ? y + 1 : y}-` : '') + L.until; else return no(`${s.look}: write both dates with the year, or both without.`); }
  if (!from) ({ from, until } = L); if (from.length > 5 && from > until) return no(`${s.look}: it ends (${until}) before it starts (${from}), so it was left out.`);
  return [{ look: s.look, from, until, say, to: s.to || '', quiet: s.quiet ?? (QUIET.includes(kind) ? 1 : 0), days: (num(until) - num(from) + 365) % 365 }];
}).sort((a, b) => a.days - b.days);

// runs in the head, before anything is painted: is a look on today (in Massachusetts), or asked for with ?look=
const HEAD = L => `(function(D,L){try{var e=D.documentElement,r=D.currentScript.dataset.r,q=(/[?&]look=(\\w+)/.exec(location.search)||[])[1],d=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/New_York'}).format(new Date()),x=0,i,a,b,t;for(i=0;i<L.length&&q!='none';i++){a=L[i][1];b=L[i][2];t=a.length>5?d:d.slice(5);if(q==L[i][0]){x=L[i];break}if(!x&&(a<=b?t>=a&&t<=b:t>=a||t<=b))x=L[i]}if(!x)return;e.dataset.season=x[0];e.season=x[3];D.write('<link rel="stylesheet" href="'+r+x[4]+'"><script defer src="'+r+x[5]+'"><\\/script>')}catch(_){}})(document,${JSON.stringify(L)})`;
// runs where the strip belongs. A notice that is showing moves into the same strip
const BAND = `(function(D){var k=D.documentElement.season,s=D.currentScript,t=s.previousElementSibling,n=t.previousElementSibling,p,b;if(k==null)return;p=t.content.children[k];b=D.createElement('div');b.className='s-band';b.append(p);if(n&&n.matches('.notice:not([hidden])')){b.classList.add('two');b.append(n)}s.after(b)})(document)`;

export default ({ site, kind = {}, files, S, c, vars, warn, notes }) => {
  const L = read(site.season, { kind: kind.kind || site.kind, warn }); if (!L.length) return;
  // the whole set of colors the style makes from two, the same steps as in build.mjs
  const set = c => { const v = { '--main': c.main, '--second': c.second, '--motif': `url("data:image/svg+xml,${encodeURIComponent((motifs[site.motif || kind.motif] || motifs.plain)(c, C))}")`, ...S.vars?.(site, { ...c }, C) }; v['--on'] ??= C.on(v['--main']); v['--on2'] ??= C.on(v['--second']); const all = { '--bg': '#ffffff', '--ink': '#16181d', '--tint': '#f1f3f5', ...v }; C.mend(all); return all; }, was = set(c), made = {};
  const own = `${site.css || ''}${fs.existsSync('extra.css') ? fs.readFileSync('extra.css', 'utf8') : ''}`;   // what this site sets by hand stays
  const paint = ({ look, quiet }) => {
    const P = PAINT[look], m = c.main, two = quiet || P.second.some(x => far(x, c.second) < 40) ? c.second : P.second.find(x => C.contrast(x, m) >= 2.4) || P.second.find(x => C.contrast(x, m) >= 1.7) || c.second; let v; try { v = set({ ...c, main: m, second: two }); } catch { v = { ...was }; }
    // the light band leans toward the season as far as every color that could be read on it still can
    const t0 = vars['--tint'] && v['--tint']; if (P.pale && isHex(t0) && C.lum(t0) > .5) for (let k = quiet ? .35 : .75; k > .05; k -= .1) { const t1 = C.mix(t0, P.pale, k); if (Object.values(v).every(x => !isHex(x) || x == t0 || [4.5, 3].every(n => C.contrast(x, t0) < n || C.contrast(x, t1) >= n))) { for (const n in v) if (v[n] == t0) v[n] = t1; break; } }
    const deep = C.lum(m) < .2 ? C.mix(m, '#0b1020', C.lum(m) < .05 ? .15 : .42) : C.mix(m, '#10131c', .74), band = quiet && look != 'sale' ? deep : P.band.find(b => far(b, m) > 22 && far(b, isHex(v['--deep']) ? v['--deep'] : m) > 16) || P.band[0], on = C.on(band), acc = (quiet ? [...P.second, two] : [two, ...P.second]).find(x => C.contrast(x, band) >= 3) || on;
    return { v, band, on, acc, two, main: m };
  };
  const [CSS, JS] = ['seasons/season.css', 'client/season.js'].map(f => { const t = fs.readFileSync(`${import.meta.dirname}/${f}`, 'utf8'), r = spawnSync('node_modules/.bin/esbuild', ['--loader=' + f.split('.').at(-1), '--minify', '--target=chrome111,safari16.4', '--log-level=error'], { input: t, encoding: 'utf8' }); return (r.status === 0 ? r.stdout : t).trim(); });
  for (const s of L) { const id = `${s.look}${s.quiet ? '-quiet' : ''}`; made[id] ??= (() => {
    const p = paint(s), A = art[s.look](p, C, s.quiet), diff = Object.entries(p.v).filter(([k, x]) => x != was[k] && k in vars && !own.includes(k + ':')).map(([k, x]) => `${k}:${String(x).replace(/url\("data:image\/svg\+xml,([^"]+)"\)/g, (m, u) => { try { return `url("${uri(decodeURIComponent(u))}")`; } catch { return m; } })}`), img = n => A[n] && !(s.quiet && n != 'trim' && n != 'glow') ? [`--s-${n}:url("${uri(A[n].svg)}")`, `--s-${n}-w:${A[n].w}px`, `--s-${n}-h:${A[n].h}px`, ...A[n].one ? [`--s-${n}-one:1`] : []] : [];
    const css = `:root[data-season]{${[...diff, `--s-band:${p.band}`, `--s-on:${p.on}`, `--s-acc:${C.read(p.acc, p.band)}`, ...['trim', 'glow', 'hero', 'foot'].flatMap(img)].join(';')}}\n` + CSS;
    const js = JS, put = (n, b) => { const f = `a/${n.replace('.', `-${hash(b)}.`)}`; files.set(f, b); return f; };
    if ((Buffer.byteLength(css) + Buffer.byteLength(js)) > 12288) warn.push(`season: the ${id} look is ${Math.ceil((css.length + js.length) / 1024)} KB, that’s over 12.`);
    return [put(`season-${id}.css`, css), put('season.js', js)];
  })(); s.files = made[id]; }
  const head = HEAD(L.map((s, i) => [s.look, s.from, s.until, i, ...s.files])), sum = t => `'sha256-${crypto.createHash('sha256').update(t).digest('base64')}'`;
  for (const [f, html] of files) if (f.endsWith('.html')) {
    const r = f == '404.html' ? '/' : '../'.repeat(f.split('/').length - 1), text = String(html), go = to => !to ? '' : /^https?:/.test(to) ? to : /.#./.test(to) ? aim(go(to.split('#')[0]), to.slice(to.indexOf('#') + 1)) : files.has(`${to}/index.html`) ? `${r}${to}/` : text.match(new RegExp(`href="([^"]+)" data-act="${to}"`))?.[1]?.replace(/&amp;/g, '&') || '';
    const lines = L.map(s => { const u = go(s.to); if (s.to && !u && f == 'index.html') warn.push(`season: the line for ${s.look} should go to “${s.to}”, and there’s no page or button like that, so it isn’t a link.`); return u ? `<a class="s-say" href="${esc(u)}">${esc(s.say)}</a>` : `<p class="s-say">${esc(s.say)}</p>`; }).join('');
    files.set(f, text.replace(/<\/style>(?=\s*<script type="module")/, m => `${m}<script data-r="${r}">${head}</script>`).replace(/(<a class="skip"[^>]*>[^<]*<\/a>\s*(?:<aside class="notice"[\s\S]*?<\/aside>)?)/, (m) => `${m}<template>${lines}</template><script>${BAND}</script>`));
  }
  if (files.has('_headers')) files.set('_headers', String(files.get('_headers')).replace("script-src 'self'", `script-src 'self' ${sum(head)} ${sum(BAND)}`));
  notes.push(`Seasonal looks: ${L.map(s => `${s.look}${s.quiet ? ' (quiet)' : ''} ${s.from} to ${s.until}`).join(', ')}. To see one any day: ?look=${L[0].look}`);
};
