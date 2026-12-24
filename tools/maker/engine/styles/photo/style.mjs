// Photo: a wall of pictures edge to edge, with the facts set into it as flat color tiles. Words never lie on a photo, they are cut out of it.
import about from '../../parts/about.mjs'; import hours from '../../parts/hours.mjs'; import book from '../../parts/book.mjs'; import quote from '../../parts/quote.mjs';
const low = s => (String(s || '').toLowerCase().match(/[a-z]{4,}/g) || []).map(w => w.replace(/s$/, '')), uniq = a => [...new Set(a.filter(Boolean))];
const pool = site => uniq([site.home.photo, ...(site.photos || []).filter(p => !p.hide).map(p => p.file)]);
const wall = (site, h) => { const [a, ...R] = pool(site), i = R.slice(0, 5).findIndex(f => h.shape(f) == 'tall'), tall = i >= 0 && R.length > 1 ? R.splice(i, 1)[0] : R.splice(1, 1)[0]; return [a, R[0], tall]; };   // big, middle, tall
// the photo whose words fit best, else the next one not used yet
const fit = (site, say, not = [], h, tall) => { const W = low(say), L = (site.photos || []).filter(p => !p.hide && !not.includes(p.file)), s = p => low(`${p.say} ${p.alt} ${p.file}`).filter(w => W.includes(w)).length * 3 + (tall && h.shape(p.file) == 'tall' ? 1 : 0); return L.sort((a, b) => s(b) - s(a))[0]?.file; };
const wide = s => [...s].reduce((a, c) => a + (/[ilj'’.,!]/.test(c) ? .27 : /[mwMW&@]/.test(c) ? .84 : /[A-Z]/.test(c) ? .62 : c == ' ' ? .23 : /[frt]/.test(c) ? .38 : .54), 0);   // about how many letter heights long
// breaks the name in lines and makes it as big as it goes: phone and computer
const cut = (name, max = 3) => { const w = name.split(' '); let best; const go = (i, L) => { if (i == w.length) { const m = Math.max(...L.map(wide)), p = Math.min(330 / m, 178 / L.length, 116), d = Math.min(690 / m, 290 / L.length, 200); if (!best || p > best.p * 1.04) best = { L, p, d }; return; } if (L.length < max) go(i + 1, [...L, w[i]]); if (L.length) go(i + 1, [...L.slice(0, -1), L.at(-1) + ' ' + w[i]]); }; go(0, []); return best; };
const cutHead = (L, h, small) => { const b = L.length > 1 ? { ...cut(L.reduce((a, l) => a.length > l.length ? a : l), 1), L } : cut(L[0]); if (L.length > 1) { b.p = Math.min(b.p, 178 / L.length); b.d = Math.min(b.d, 290 / L.length); } if (small) { b.p = Math.min(b.p, 78); b.d = Math.min(b.d, 140); } return `<h1 class="cut" style="--p:${(b.p / 3.9).toFixed(2)}vw;--d:${(b.d / 13.6).toFixed(2)}vw">${b.L.map(l => `<span><i>${h.esc(l)}</i></span>`).join(' ')}</h1>`; };
const strong = (hex, C) => { const a = C.rgb(hex), m = (a[0] + a[1] + a[2]) / 3; return C.hex(a.map(v => m + (v - m) * 1.45)); };
const big = (h, f, i, cls, sizes, x = {}) => `<button class="${cls}" type="button" data-big="${i}">${h.pic(f, { sizes, ...x })}</button>`;
const nice = p => Array.isArray(p) ? p.filter(Boolean).length > 1 ? p.find(Boolean) + '+' : p.find(Boolean) : p;
// how 1 to 5 photos fill a wall 12 wide and 6 high: column, width, row, height
const WALL = [, [[1, 12, 1, 6]], [[1, 8, 1, 6], [9, 4, 1, 6]], [[1, 7, 1, 6], [8, 5, 1, 4], [8, 5, 5, 2]], [[1, 6, 1, 6], [7, 4, 1, 4], [11, 2, 1, 4], [7, 6, 5, 2]], [[1, 5, 1, 6], [6, 4, 1, 3], [10, 3, 1, 4], [6, 4, 4, 3], [10, 3, 5, 2]]];
const shown = new WeakMap();   // photos the home page's list already used
const titled = new WeakMap();   // photos in the titles of the other pages, last one first
const ratio = { wide: 1.5, square: 1, tall: .67 }, order = (a, S, h) => { let best, low = 1e9; const go = (left, L, s) => { if (s >= low) return; if (!left.length) { low = s; best = L; return; } const [, w, , v] = S[L.length]; left.forEach((p, i) => go(left.filter((_, k) => k != i), [...L, p], s + Math.abs(Math.log(w * 1.05 / v / ratio[h.shape(p.file)])) * Math.sqrt(w * v) + (!L.length && a[0] != p ? 1 : 0))); }; go(a, [], 0); return best; };

// a form with a tall photo beside it
const side = (x, site, h) => { const f = fit(site, [...(site.book?.what || []).flat(), ...(site.quote?.what || [])].join(' '), titled.get(site) || [], h, 1); return x && `<div class="with">${x}${f ? `<figure>${h.pic(f, { sizes: '42vw' })}</figure>` : ''}</div>`; };

export default {
  says: 'Your photos fill the page, with hours, prices and directions set between them. For places with good pictures.',
  fonts: ['Familjen Grotesk'], colors: { main: '#d23c1e', second: '#f2bd3a' }, js: 1,
  use: { said: { tone: 'main' } },
  vars: (site, c, C) => ({ '--w': 700, '--ls': '-.035em', '--lh': .96, '--bg': '#ffffff', '--bar': '#ffffff' }),
  header(site, h) {
    const C = h.C, t = strong(h.tone(site.home.photo) || pool(site).map(h.tone).find(Boolean) || [site.colors?.main, site.colors?.second].filter(Boolean).sort((a, b) => C.lum(a) - C.lum(b))[0] || '#555c66', C), deep = C.read(t, '#ffffff', 12.5), light = C.mix(t, '#ffffff', .8), bg = C.mix(t, '#ffffff', .965), ink = C.mix(deep, '#000000', .62);
    return `<style>:root{--deep:${deep};--light:${light};--tint:${C.mix(t, '#ffffff', .89)};--bg:${bg};--ink:${ink};--focus:${ink}}</style><header class="top"><a class="name" href="./"${h.here() == 'home' ? ' aria-current="page"' : ''}>${h.name()}</a><nav class="nav" id="pages" aria-label="Pages"><a class="n-home" href="./">Home</a>${h.nav()}</nav>${h.act('call', { cls: 'tel t-tel', label: site.phone })}${h.act(site.first, { cls: 'btn main', icon: 0, short: 1 })}<button class="burger" type="button" aria-expanded="false" aria-controls="pages" aria-label="All pages"><i></i><i></i></button></header>`;
  },
  hero(site, h) {
    const { esc, act, href, icon } = h, H = site.home, piece = h.piece(), [a, b, c] = piece ? [, ...wall(site, h)] : wall(site, h), k = h.kind.list, L = site.list || []; let n = 0;
    const from = (H.parts.find(p => p[0] == 'list')?.[1].only || []), I = L.filter(g => !from.length || from.includes(g.name)).flatMap(g => g.items), T = I.map(i => ({ name: i.name, full: [].concat(i.price)[0], price: (nice(i.price) || '').replace(/^From (\S+)/, '$1+') })), row = T.filter(i => /\d/.test(i.price) && wide(i.name) + wide(i.price) < 9), three = row.length > 2, show = three ? row.slice(0, 3) : T.filter(i => wide(i.name) < 9.6 && wide(i.full || '') < 9.4).sort((a, b) => /\d/.test(b.full) - /\d/.test(a.full)).slice(0, 2);
    const acts = uniq([site.first, 'call', site.second, 'text', 'email']).filter(x => href(x) && ![k, 'directions', 'hours'].includes(x)).slice(0, 2), go = icon('arrow-right'), days = h.week();
    const say = x => x == 'call' ? site.phone : h.label(x), motif = '<span class="m-motif" aria-hidden="true"></span>';
    return `<section class="hero wall" data-part="hero" style="--rest:${Math.ceil(wide(H.say || '') / 20) * 23 + 254}px;--n:${(site.notice?.say || '').length > 44 ? 57 : 48}px"><div class="m-big${piece ? ' has-piece' : ''}">${piece || (a ? big(h, a, n++, 'm-pic', '(min-width: 900px) 58vw, 100vw', { eager: 1, focus: H.focus }) : motif)}${cutHead([site.name], h)}</div>
<p class="m-say">${esc(H.say)}</p>
${days.length ? `<a class="tile-f t-hours" href="${href('hours') || '#main'}" data-live><b><span data-open>Hours</span></b><span class="t-days">${days.map(d => `<span data-days="${d.days.join(' ')}">${d.say == 'Closed' ? 'Closed today' : `Today ${d.say}`}</span>`).join('')}</span>${go}</a>` : `<div class="tile-f t-hours"><b>${esc([site.what || h.kind.says?.split(',')[0], site.town].filter(Boolean).join(' in '))}</b></div>`}
${show.length ? `<a class="tile-f t-list${three ? '' : ' two'}" href="${href(k)}">${show.map(i => `<span class="t-row"><span>${esc(i.name)}</span>${i.full ? `<b data-fact="price">${esc(three ? i.price : i.full)}</b>` : ''}</span>`).join('')}<span class="t-all">${h.label(k) == 'Menu' ? 'Whole menu' : `All ${h.label(k).toLowerCase()}`}${go}</span></a>` : `<div class="tile-f t-list">${motif}</div>`}
${site.at ? `<a class="tile-f t-find" href="${esc(href('directions'))}" data-act="directions" target="_blank" rel="noopener"><b data-fact="address">${esc(site.at)},<br>${esc(site.town)}</b><span class="t-all">Directions${icon('map-pin')}</span></a>` : `<a class="tile-f t-find" href="${href('area') || href('contact') || href('call')}"><b>We come to you</b><span>${esc(h.and((site.area || [site.town]).slice(0, 3)))}</span></a>`}
<div class="acts n${acts.length}">${acts.map(x => act(x, { cls: 'tile-f t-act', label: say(x) })).join('')}</div>
<div class="m-b">${b ? big(h, b, n++, 'm-pic', '(min-width: 900px) 25vw, 60vw') : motif}</div><div class="m-c">${c ? big(h, c, n++, 'm-pic', '(min-width: 900px) 17vw, 40vw') : motif}</div>
<h2 class="m-head">${H.head.map(l => `<span>${esc(l)}</span>`).join(' ')}</h2></section>`;
  },
  title(site, p, h) {
    const T = titled.get(site) || [], no = [site.about?.photo, site.home.photo, ...p.parts.map(x => x[1].photo), ...(site.list || []).flatMap(g => [g.photo, ...g.items.map(i => i.photo)])], L = pool(site).filter(f => !no.includes(f)), f = p.photo || (p.parts.some(x => x[0] == 'photos') ? '' : L.find(f => !T.includes(f)) || L[0] || site.home.photo); titled.set(site, [f, ...T]);
    return `<section class="hero small${f ? '' : ' flat'}" data-part="title"><div class="m-big">${f ? `<div class="m-pic">${h.pic(f, { eager: 1 })}</div>` : '<span class="m-motif" aria-hidden="true"></span>'}${cutHead(p.head || [p.nav || p.id], h, 1)}</div>${p.say ? `<p class="m-say">${h.esc(p.say)}</p>` : ''}</section>`;
  },
  footer(site, h) {
    return `<footer class="foot"><div class="f-a"><p class="f-name">${h.esc(site.full || site.name)}</p>${site.at ? `<p data-fact="address">${h.esc(site.at)}<br>${h.esc(site.town)}, ${site.state || 'MA'} ${site.zip || ''}</p>` : ''}${h.act('call', { cls: 'tel', label: site.phone, icon: 0 })}${site.license ? `<p class="lic">${h.esc(site.license.join(', '))}</p>` : ''}</div>${site.hours ? `<table class="week" data-fact="hours"><caption class="sr">Opening hours</caption>${h.week().map(d => `<tr data-days="${d.days.join(' ')}"><th scope="row">${d.name}</th><td>${d.say}</td></tr>`).join('')}</table>` : ''}<nav class="f-nav" aria-label="All pages"><a href="./">Home</a>${h.nav()}${h.act('facebook', { cls: '', icon: 0 })}${h.act('instagram', { cls: '', icon: 0 })}</nav><span class="m-motif" aria-hidden="true"></span></footer>`;
  },
  parts: {
    do(site, o, h) { const A = (o.do || site.do || []).filter(a => h.here() != 'home' || !['menu', 'prices', 'services', 'directions', 'hours', 'call', site.first].includes(a)).map(a => h.act(a, { cls: 'tile' })).filter(Boolean); return A.length ? `<nav class="tiles n${A.length}" aria-label="Quick links">${A.join('')}</nav>` : ''; },
    // every group gets a tall photo: its dishes, or the photo that fits its words, or a color tile
    list(site, o, h) {
      let L = site.list || [], left = o.max || 1e9; const { esc } = h, all = L.flatMap(g => g.items).length, full = !o.max && !o.only, k = h.kind.list, slug = s => 'l-' + s.toLowerCase().replace(/\W+/g, '-'), used = h.here() == 'home' ? wall(site, h) : (titled.get(site) || []).slice(0, 1); if (o.only) L = L.filter(g => o.only.includes(g.name));
      const G = L.map(g => { const items = g.items.slice(0, left); left -= items.length; return { ...g, items }; }).filter(g => g.items.length); if (!G.length) return ''; const price = p => [].concat(p).filter(x => x != null && x !== '').map(x => `<b class="i-price" data-fact="price">${esc(x)}</b>`).join('');
      const say = i => i.photo && i.name; return `${full && G.length > 2 ? `<nav class="jump" aria-label="Jump to">${G.map(g => `<a href="#${slug(g.name)}">${esc(g.name)}</a>`).join('')}</nav>` : ''}<div class="groups">${G.map(g => {
        let F = g.photo ? [[g.photo]] : g.items.filter(say).slice(0, 3).map(i => [i.photo, i.name]); if (!F.length) { const f = fit(site, `${g.name} ${g.items.map(i => i.name)}`, used, h, 1); if (f) F = [[f]]; } F.forEach(f => used.push(f[0])); if (!full) shown.set(site, used);
        return `<div class="group p${F.length}" id="${full ? slug(g.name) : h.uid()}"><div class="g-pics">${F.map(([f, s]) => `<figure>${h.pic(f, { sizes: '(min-width: 900px) 42vw, 90vw', ...(s ? { alt: s } : {}) })}${F.length > 1 ? `<figcaption>${esc(s)}</figcaption>` : ''}</figure>`).join('') || '<span class="m-motif" aria-hidden="true"></span>'}</div><div class="g-top"><h3>${esc(g.name)}</h3></div><div class="g-in">${g.note || g.cols?.length ? `<div class="g-line">${g.note ? `<p class="g-note">${esc(g.note)}</p>` : ''}${g.cols?.length ? `<span class="g-cols">${g.cols.map(c => `<i>${esc(c)}</i>`).join('')}</span>` : ''}</div>` : ''}<ul class="items">${g.items.map(i => `<li class="item"${g.guess || i.guess ? ' data-guess' : ''}><span class="i-name">${esc(i.name)}</span><span class="i-prices">${price(i.price)}</span>${i.note ? `<span class="i-note">${esc(i.note)}</span>` : ''}</li>`).join('')}</ul></div></div>`;
      }).join('')}</div>${site.listAsOf && full ? `<p class="asof">${esc(site.listAsOf)}</p>` : ''}${G.flatMap(g => g.items).length < all ? `<p class="more">${h.act(k, { cls: 'btn', label: o.more || `The whole ${k == 'menu' ? 'menu' : 'list'}` })}</p>` : ''}`;
    },
    photos(site, o, h) {
      let P = (site.photos || []).filter(p => !p.hide); if (o.only) P = P.filter(p => o.only.includes(p.file) || p.in?.some(x => o.only.includes(x))); const all = P.length, home = h.here() == 'home'; if (home) for (const f of [...wall(site, h), ...(shown.get(site) || []), site.about?.photo]) if (P.length > 4) P = P.filter(p => p.file != f); if (o.max) P = P.slice(0, Math.min(o.max, home ? 5 : 99)); if (!P.length) return '';
      const cuts = []; for (let n = P.length; n > 0;) { const s = n > 5 ? n == 6 ? 3 : n == 7 ? 4 : 5 : n; cuts.push(s); n -= s; } let i = 0;
      return cuts.map((s, k) => { const S = WALL[s].map(([c, w, r, v]) => [k % 2 ? 14 - c - w : c, w, r, v]); return `<div class="shots n${s}">${order(P.splice(0, s), S, h).map((p, j) => { const [c, w, r, v] = S[j]; return `<figure class="shot s${j + 1}" style="--c:${c}/span ${w};--r:${r}/span ${v}"><button type="button" data-big="${i++}">${h.pic(p.file, { alt: p.alt, sizes: `(min-width: 900px) ${w * 9}vw, 90vw` })}</button>${p.say ? `<figcaption>${h.esc(p.say)}</figcaption>` : ''}</figure>`; }).join('')}</div>`; }).join('') + (all > i ? `<p class="more">${h.act('photos', { cls: 'btn', label: 'More photos' })}</p>` : '');
    },
    about: (site, o, h) => { const f = o.photo || site.about?.photo; return about.html(site, o, h).replace('class="who', `class="who${f ? ' ' + h.shape(f) : ''}`); },
    hours: (site, o, h) => { const f = o.photo || fit(site, 'shop place room front office building table', [...wall(site, h), site.about?.photo, h.here() != 'home' && titled.get(site)?.[0]], h, 1); return hours.html(site, { ...o, photo: f }, h).replace('class="visit', `class="visit${f ? '' : ' nopic'}`); },
    book: (site, o, h) => side(book.html(site, o, h), site, h), quote: (site, o, h) => side(quote.html(site, o, h), site, h),
  },
};
