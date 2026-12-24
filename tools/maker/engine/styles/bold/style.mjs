// Bold: the side of a truck. Every big line fills the full width: short lines go wide, long lines go narrow.
import fs from 'fs'; import list from '../../parts/list.mjs'; import photos from '../../parts/photos.mjs';
// how wide each capital is at the narrowest (50) and widest (150) setting, in thousandths. In between it's a straight line, so lines are fitted here, before the page loads
const W = JSON.parse(fs.readFileSync(new URL('widths.json', import.meta.url))), at = {}; [...W.chars].forEach((c, i) => at[c] = [W.thin[i] / 1000, W.wide[i] / 1000]); const CAP = .6875, SIDE = .05;
const wide = s => [...s.toUpperCase()].reduce(([a, b], c) => { const [x, y] = at[c] || at.N; return [a + x, b + y]; }, [-SIDE, -SIDE]);
const line = (s, H) => { const [a, b] = wide(s), fs = Math.min(100 / a, Math.max(100 / b, H / CAP)), w = 50 + 100 * (100 / fs - a) / (b - a); return { s, fs, w, h: fs * CAP }; };
// every way to break the words into lines; the winner comes closest to the height we want (H, in % of the width) with lines about as tall as each other
const split = (text, H, gap, max = 4) => { const T = text.trim().split(/\s+/), n = T.length; let best; for (let m = 0; m < 1 << Math.min(n - 1, 12); m++) { const L = [[T[0]]]; for (let i = 1; i < n; i++) m >> (i - 1) & 1 ? L.push([T[i]]) : L.at(-1).push(T[i]); if (L.length > max) continue;
  const R = L.map(l => line(l.join(' '), (H - gap * (L.length - 1)) / L.length)), hs = R.map(r => r.h), sum = hs.reduce((a, b) => a + b, 0) + gap * (L.length - 1), bad = Math.abs(sum - H) * (sum > H ? 2 : 1) + (Math.max(...hs) - Math.min(...hs)) * .55 + R.reduce((a, r) => a + Math.max(0, 62 - r.w) * .12 + Math.max(0, r.w - 135) * .06, 0) + L.filter((l, i) => i < L.length - 1 && /^(&|and|of|the|a|to|for|in|your)$/i.test(l.at(-1))).length * 6;
  if (!best || bad < best.bad) best = { R, bad }; } return best.R; };
const set = (h, R) => R.map(r => `<span class="l" style="--s:${r.fs.toFixed(2)};--w:${r.w.toFixed(1)}">${h.esc(r.s)}</span>`).join(' ');
const fit = (h, text, tag, cls, P, D) => { text = [].concat(text).join(' '); return `<${tag} class="fit ${cls}">${D ? `<span class="ph">${set(h, split(text, ...P))}</span><span class="pc">${set(h, split(text, ...D))}</span>` : set(h, split(text, ...P))}</${tag}>`; };
const slab = (h, id, cls = '', right) => h.act(id, { cls: 'slab ' + cls, icon: right ? 0 : 1 }).replace('</a>', right ? `<b>${h.esc(right)}</b></a>` : '</a>');
const slabs = (site, h, first = site.first) => { const o = [...new Set([first, site.second, 'call'])].filter(a => h.href(a)), [a, ...r] = o; return `<div class="acts">${a ? slab(h, a, 'go', a == 'call' && site.phone) : ''}${r.length ? `<div class="pair">${r.map(x => slab(h, x, '', r.length == 1 && x == 'call' && site.phone)).join('')}</div>` : ''}</div>`; };
const some = site => { const o = site.home.parts?.find(p => p[0] == 'list')?.[1]?.only, L = (site.list || []).filter(g => !o || o.includes(g.name)); return L.flatMap(g => g.items.filter(i => i.price?.length).map(i => ({ n: i.name + (Array.isArray(i.price) && g.cols ? `, ${g.cols[0].toLowerCase()}` : ''), p: [].concat(i.price)[0] }))); };
const len = p => p.length < 5 ? '' : p.length < 8 ? ' mid' : ' long', tag = (h, x) => `<p class="tag"><span>${h.esc(x.n)}</span> <b class="${len(x.p)}" data-fact="price">${h.esc(x.p)}</b></p>`;

export default {
  js: 1, says: 'Big, loud and simple. For a business that wants to be seen from across the street',
  fonts: ['Anybody', 'Schibsted Grotesk'], colors: { main: '#1f3fd0', second: '#ffc71f' },
  use: { photos: { tone: 'ink' }, about: { tone: 'tint' }, said: { tone: 'main' }, hours: { tone: 'ink' }, note: { tone: 'tint' }, people: { tone: 'plain' } },
  vars(site, { main, second }, C) {
    const K = '#101010', on = C.on(main), on2 = C.on(second), far = (a, b, n) => C.contrast(a, b) >= n;
    return { '--bg': '#ffffff', '--ink': K, '--bar': K, '--on': on, '--on2': on2, '--price': C.read(main, '#ffffff'), '--sign': far(main, second, 3) ? second : on, '--sign2': far(main, second, 3) ? main : on2, '--signk': far(second, K, 4.5) ? second : far(main, K, 4.5) ? main : '#ffffff',
      '--go-bg': far(main, second, 1.6) ? second : on, '--go-on': far(main, second, 1.6) ? on2 : main, '--slat': C.mix(main, C.lum(main) > .5 ? '#000000' : '#ffffff', .16) };
  },
  header(site, h) { const home = h.here() == 'home', now = h.openNow(home ? 1 : 0); return `<header class="top">${home && now && !site.logo?.file ? now : `<a class="name" href="./">${h.name()}</a>${now}`}<nav class="nav" id="pages" aria-label="Pages">${h.nav()}</nav>${h.act('call', { cls: 'tel', label: site.phone, icon: 0 })}<button class="burger" type="button" aria-expanded="false" aria-controls="pages" aria-label="All pages"><i></i><i></i></button></header>`; },
  hero(site, h) {
    h.head = (L, tag = 'h2') => L?.length ? fit(h, L, tag, 'hd', [38, 3.4]) : '';   // from here on, every heading on the site is fitted the same way
    const S = some(site), pc = h.piece(), pic = site.home.photo, name = site.name;
    return `<section class="hero${pc ? ' has-piece' : pic ? '' : ' nopic'}" data-part="hero"><div class="h-name">${fit(h, name, 'h1', '', [51, 3.4], [13.5, 1.4])}</div><div class="h-say"><p class="lead">${h.esc(site.home.head.filter(x => x != name).join(' '))}</p><p class="say">${h.esc(site.home.say)}</p></div>${pc ? `<div class="h-pic">${pc}</div>` : pic ? `<div class="h-pic"><figure>${h.pic(pic, { eager: 1, sizes: '(min-width: 900px) 62vw, 100vw' })}<i class="door" aria-hidden="true"></i></figure>${S[0] ? tag(h, S[0]) : ''}</div>` : `<div class="h-pic">${S.length ? S.slice(0, 3).map(x => tag(h, x)).join('') : '<i class="band"></i>'}</div>`}<div class="h-do">${site.at ? `<p class="h-at"><b data-fact="address">${h.esc(site.at)}</b> ${h.esc(site.town)}</p>` : ''}${slabs(site, h)}</div><i class="band" aria-hidden="true"></i></section>`;
  },
  title(site, p, h) { return `<section class="hero small" data-part="title">${fit(h, p.head || p.nav || p.id, 'h1', '', [40, 3.4], [12, 1.4])}${p.say ? `<p class="say">${h.esc(p.say)}</p>` : ''}</section>${p.photo ? `<figure class="t-pic">${h.pic(p.photo, { eager: 1 })}</figure>` : ''}`; },
  footer(site, h) {
    return `<i class="band" aria-hidden="true"></i><footer class="foot">${site.phone ? `<a class="f-tel" href="${h.href('call')}" data-act="call" data-fact="phone" aria-label="Call ${h.esc(site.phone)}">${fit(h, site.phone, 'span', '', [18, 2], [11, 1])}</a>` : ''}<div class="f-in"><div><p class="f-name">${h.esc(site.full || site.name)}</p>${site.at ? `<p data-fact="address">${h.esc(site.at)}<br>${h.esc(site.town)}, ${site.state || 'MA'} ${site.zip || ''}</p>` : ''}${h.act('directions', { cls: 'f-dir', icon: 0 })}</div>${site.hours ? `<table class="week" data-fact="hours"><caption class="sr">Opening hours</caption>${h.week().map(d => `<tr data-days="${d.days.join(' ')}"><th scope="row">${d.name}</th><td>${d.say}</td></tr>`).join('')}</table>` : ''}<nav class="f-nav" aria-label="All pages"><a href="./">Home</a>${h.nav()}${h.act('facebook', { cls: '', icon: 0 })}${h.act('instagram', { cls: '', icon: 0 })}</nav></div>${site.license ? `<p class="lic">${h.esc(site.license.join(', '))}</p>` : ''}</footer>`;
  },
  parts: {
    // long prices get smaller numbers, a list without prices gets bigger names
    list: (site, o, h) => { const x = list.html(site, o, h); return x && `<div class="list${x.includes('i-price"') ? '' : ' free'}">${x.replace(/<span class="i-prices">(.*?)<\/span>/g, (_, b) => { const P = [...b.matchAll(/>([^<]+)<\/b>/g)].map(m => m[1].replace(/&\w+;/g, '&')), n = Math.max(0, ...P.map(p => p.length)); return `<span class="i-prices${P.length > 1 ? ' two' : ''}${len('x'.repeat(n))}">${b}</span>`; })}</div>`; },
    // fills a 4 wide wall without holes, however many there are
    photos: (site, o, h) => { const x = photos.html(site, o, h), n = x.split('class="shot ').length - 1, b = o.head ? 3 : 5, r = n < b ? -1 : (n - b) % 4, size = i => n == 1 ? [o.head ? 2 : 4, 2] : i == 1 ? [2, 2] : n == 2 && !o.head ? [2, 2] : n < b ? [i < 4 - (n == 4) * 2 || n == 3 || i == n ? (n == 4 && i < 4 ? 1 : 2) : 1, 1] : r == 1 && i == n ? [4, 1] : r == 2 && i > n - 2 ? [2, 1] : r == 3 && i == n ? [2, 1] : [1, 1]; let i = 0; return x.replace(/<figure class="shot /g, m => { const [c, w] = size(++i); return `<figure style="--c:${c};--r:${w}" class="shot `; }); },
    note: (site, o, h) => `${o.line ? fit(h, o.line, 'p', 'line', [44, 3.4]) : ''}${slabs(site, h, o.act)}`,
  },
};
