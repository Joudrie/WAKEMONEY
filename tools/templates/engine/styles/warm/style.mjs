// Warm: the page is the shopfront. Awning, painted sign, shop window, door. Without an address it's a house with a porch.
const cap = s => s[0].toUpperCase() + s.slice(1), num = s => (s.at || '').match(/^\d+\w*(?=\s)/)?.[0] || '';
const hue = (C, c) => { const [r, g, b] = C.rgb(c), M = Math.max(r, g, b), d = M - Math.min(r, g, b); return d < 24 ? -1 : ((M == r ? (g - b) / d : M == g ? 2 + (b - r) / d : 4 + (r - g) / d) * 60 + 360) % 360; };
// cloth in n stripes, narrower at the top like a real awning seen from the front
const cloth = (n, cls, top) => { const f = i => (top + i / n * (100 - 2 * top)).toFixed(2), g = i => (i / n * 100).toFixed(2), P = [0, 1, 2, 3].map(k => { let d = ''; for (let i = k; i < n; i += 4) d += `M${f(i)} 0H${f(i + 1)}L${g(i + 1)} 100H${g(i)}z`; return `<path class="k${k}" d="${d}"/>`; }); return `<svg class="cloth ${cls}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${P.join('')}</svg>`; };
const roof = site => site.at ? `<div class="awn">${cloth(12, 'ph', 0)}${cloth(32, 'pc', 1.6)}<i class="val"></i></div>` : `<div class="awn shingle"><i class="rows"></i><i class="val"></i></div>`;
// the name on at most two lines, so the lettering can be as big as the board
const lines = n => { const W = n.split(' '); let best = [n], m = n.length > 11 ? 1e9 : 0; for (let i = 1; i < W.length && m; i++) { const a = W.slice(0, i).join(' '), b = W.slice(i).join(' '), x = Math.max(a.length, b.length); if (x < m) { m = x; best = [a, b]; } } return best; };
const hang = (site, h, cls) => site.hours ? `<a class="hang ${cls}" href="${h.href('hours') || '#hours'}"><svg viewBox="0 0 100 30" aria-hidden="true"><path d="M10 30 50 4 90 30"/><circle cx="50" cy="4" r="3.5"/></svg><span class="card"><b class="yes" aria-hidden="true">Open</b><b class="no" aria-hidden="true">Closed</b><small data-when aria-hidden="true">See hours</small><span class="sr" data-open>See our hours</span></span></a>` : '';
const priced = site => (site.list || []).flatMap(g => g.items.map(i => ({ ...i, price: [].concat(i.price)[0] }))).filter(i => i.price).slice(0, 4);
export default {
  says: 'Friendly and neighborly: a drawn shopfront with your awning, your sign and a live open sign. Suits shops, food, kids, pets and home trades.',
  fonts: ['Sansita', 'Figtree'], also: ['Caveat Brush'], js: 1, colors: { main: '#17695f', second: '#ffc94a' },
  use: { photos: { tone: 'tint' }, about: { tone: 'main' }, hours: { tone: 'tint' }, note: { tone: 'main' } },
  vars(site, c, C) {
    const H = hue(C, c.main), sky = H < 0 || (H > 22 && H < 262) ? '#c9e8f8' : '#c8eedd', W = '#ffffff', light = C.lum(c.main) > .4; let deep = c.main; for (let t = .1; C.contrast(deep, W) < 9.5 && t < 1; t += .05) deep = C.mix(c.main, '#0c1424', t);
    const ink = C.mix(deep, '#0c1424', .6), name = C.contrast(c.main, W) >= 3 ? C.read(c.main, W) : ink; let shade = C.contrast(c.second, W) < 1.25 ? sky : c.second; if (C.contrast(shade, name) < 1.9) shade = C.mix(shade, W, .6);
    const pale = C.lum(c.second) > .45 && C.contrast(c.main, c.second) > 1.6, st = pale ? [c.main, c.second, c.main, c.second] : [c.main, W, c.second, W], plate = pale ? c.second : W;
    return { '--main': c.main, '--sky': sky, '--bg': C.mix(sky, W, .66), '--tint': sky, '--ink': ink, '--deep': deep, '--dark': C.mix(c.main, '#0c1424', light ? .22 : .34), '--name': name, '--shade': shade, '--plate': plate, '--onplate': C.contrast(name, plate) >= 4.5 ? name : ink, '--door': C.contrast(c.second, c.main) < 1.25 ? deep : c.second, '--bright': C.read(pale ? c.second : C.mix(c.second, W, .7), deep, 7), '--k0': st[0], '--k1': st[1], '--k2': st[2], '--k3': st[3], '--bar': sky, '--focus': ink };
  },
  header(site, h) {
    const home = h.here() == 'home', n = num(site), at = site.at ? h.esc(site.at.slice(n.length).trim()) : '', w = site.at ? `<a class="plaque" href="${h.esc(h.href('directions'))}" target="_blank" rel="noopener" data-fact="address">${n ? `<b>${n}</b>` : ''}<span>${at}<i>, ${h.esc(site.town)}</i></span></a>` : `<p class="plaque"><span>${h.esc(site.town ? `${site.town} and around` : '')}</span></p>`;
    return `<header class="top">${home ? w : `<a class="name" href="./">${h.name()}</a>`}<nav class="nav" id="pages" aria-label="Pages">${home ? '' : '<a href="./">Home</a>'}${h.nav()}</nav>${h.act('call', { cls: 'tel t-tel', label: site.phone, icon: 0 })}${home ? '' : h.act(site.first, { cls: 'btn main', icon: 0, short: 1 })}<button class="burger" type="button" aria-expanded="false" aria-controls="pages" aria-label="All pages"><i></i><i></i></button></header>`;
  },
  hero(site, h) {
    const L = lines(site.name), long = Math.max(...L.map(l => l.length)), n = num(site), what = site.what || h.kind.says.split(',')[0], P = priced(site), pic = h.piece() || (site.home.photo ? h.pic(site.home.photo, { eager: 1, sizes: '(min-width: 900px) 620px, 100vw' }) : `<div class="onglass">${P.map(i => `<p><span>${h.esc(i.name)}</span><b data-fact="price">${h.esc(i.price)}</b></p>`).join('')}</div>`);
    return `<section class="hero front${site.at ? '' : ' house'}" data-part="hero"><div class="bld">${roof(site)}<div class="wall">
<div class="board"><h1 style="--l:${long};--n:${site.name.length}">${site.logo?.file ? h.name() : L.map(l => `<span>${h.esc(l)}</span>`).join(' ')}</h1><p class="trade">${h.esc(what ? `${what}${site.town ? ` in ${site.town}` : ''}` : site.town)}</p></div>
<div class="win"><div class="glass">${pic}</div>${hang(site, h, 'in-win')}</div>
<div class="acts">${h.act(site.first, { cls: 'btn main' })}${h.act(site.second)}</div>
<div class="door"><div class="light">${n ? `<b>${n}</b>` : '<svg viewBox="0 0 100 40" aria-hidden="true"><path d="M50 40V0M50 40 18 8M50 40 82 8M50 40H0M50 40h50"/></svg>'}</div><div class="leaf"><div class="pane">${hang(site, h, 'in-door')}${site.hours ? `<table class="stick" data-fact="hours"><caption class="sr">Opening hours</caption>${h.week().map(d => `<tr data-days="${d.days.join(' ')}"><th scope="row">${cap(d.days[0])}${d.days.length > 1 ? ` to ${cap(d.days.at(-1))}` : ''}</th><td>${d.say}</td></tr>`).join('')}</table>` : ''}</div><i class="knob"></i></div></div>
<div class="words">${h.head(site.home.head, 'p', 'hd')}<p class="say">${h.esc(site.home.say)}</p><p class="w-find">${site.at ? `<span>${h.esc(site.at)}, ${h.esc(site.town)}</span>` : site.area ? `<span>${h.esc(h.and(site.area))}</span>` : ''}${h.act('call', { cls: 'tel', label: site.phone, icon: 0 })}</p></div>
</div></div><i class="walk"></i></section>`;
  },
  title: (site, p, h) => `<section class="hero small" data-part="title">${roof(site)}<div class="t-in"><div class="hero-words">${h.head(p.head || [p.nav || p.id], 'h1')}${p.say ? `<p class="say">${h.esc(p.say)}</p>` : ''}</div>${p.photo ? `<figure class="print">${h.pic(p.photo, { eager: 1 })}</figure>` : ''}</div></section>`,
  footer(site, h) {
    return `<footer class="foot"><div><p class="f-name">${h.esc(site.full || site.name)}</p>${site.at ? `<p data-fact="address">${h.esc(site.at)}, ${h.esc(site.town)}, ${site.state || 'MA'} ${site.zip || ''}</p>` : site.area ? `<p>${h.esc(h.and(site.area))}</p>` : ''}${h.act('call', { cls: 'tel', label: site.phone, icon: 0 })}</div>${site.hours ? `<table class="week" data-fact="hours"><caption class="sr">Opening hours</caption>${h.week().map(d => `<tr data-days="${d.days.join(' ')}"><th scope="row">${d.name}</th><td>${d.say}</td></tr>`).join('')}</table>` : ''}<div><nav class="f-nav" aria-label="All pages"><a href="./">Home</a>${h.nav()}</nav><p class="f-social">${h.act('facebook', { cls: '' })}${h.act('instagram', { cls: '' })}</p></div>${site.license ? `<p class="lic">${h.esc(site.license.join(', '))}</p>` : ''}</footer>`;
  },
};
