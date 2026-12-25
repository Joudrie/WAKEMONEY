// Clean: the first screen is the tool itself. Booking, ordering or calling, with the shop's photo and prices.
import book from '../../parts/book.mjs';
const quote = await import('../../parts/quote.mjs').then(m => m.default, () => null);
const D = [['mon', 'Monday'], ['tue', 'Tuesday'], ['wed', 'Wednesday'], ['thu', 'Thursday'], ['fri', 'Friday'], ['sat', 'Saturday'], ['sun', 'Sunday']];
const many = p => (Array.isArray(p) ? p : [p]).filter(x => x != null && x !== '');
const live = (h, site, id) => h.href(id) && !site[id]?.url;
// where a line of the list really leads: [word, link, is it the order page, ask which size first]
const goes = (site, h, i) => {
  if (live(h, site, 'order') && site.order.how == 'text' && many(i.price).length && (!site.order.only || site.list.some(g => site.order.only.includes(g.name) && g.items.some(x => x.name == i.name)))) return ['Add', h.href('order'), 'add'];
  if (live(h, site, 'book') && site.book?.what?.some(w => [].concat(w)[0] == i.name)) return ['Book', h.href('book'), 'pick'];
  return null;
};
const tap = (site, h, i) => { const g = goes(site, h, i); return g ? `<a class="btn tap${g[2] == 'add' ? ' add' : ''}" href="${h.esc(g[1].split('#')[0])}#${g[2]}=${encodeURIComponent(i.name)}" data-${g[2]}="${h.esc(i.name)}" aria-label="${g[0]} ${h.esc(i.name)}">${g[2] == 'add' ? h.icon('plus') : g[0]}</a>` : ''; };
const price = (h, i, cols) => { const P = many(i.price); return P.length ? `<span class="i-prices${P.length > 1 ? ' two' : ''}">${P.map((p, k) => `<span>${P.length > 1 && cols?.[k] ? `<i>${h.esc(cols[k])}</i> ` : ''}<b class="i-price" data-fact="price">${h.esc(p)}</b></span>`).join('')}</span>` : ''; };
const row = (site, h, i, cols) => `<li class="item${i.photo ? ' has-pic' : ''}${many(i.price).length > 1 || many(i.price).join().length > (goes(site, h, i) ? 7 : 13) ? ' sizes' : ''}"${i.guess ? ' data-guess' : ''}>${i.photo ? h.pic(i.photo, { cls: 'i-pic', sizes: '(min-width: 900px) 200px, 120px' }) : ''}<span class="i-say"><span class="i-name">${h.esc(i.name)}</span>${i.note ? `<span class="i-note">${h.esc(i.note)}</span>` : ''}</span>${price(h, i, cols)}${tap(site, h, i)}</li>`;
// a few lines for the first screen: the ones with a photo first, not all from one group
const few = (site, n) => { const only = site.home.parts?.find(p => p[0] == 'list')?.[1]?.only, L = (site.list || []).filter(g => !only || only.includes(g.name)), A = []; for (let k = 0; k < 9; k++) for (const g of L) { const i = [...g.items].sort((a, b) => !!b.photo - !!a.photo)[k]; if (i) A.push([i, g.cols]); } return A.sort((a, b) => !!b[0].photo - !!a[0].photo).slice(0, n); };
// their own logo, next to the name in words. A cut-out gets a plate, a dark one when the drawing is pale: logo.pale says so, else client.js looks
const logo = (site, h, cls) => { if (!site.logo?.file) return ''; const p = h.pic(site.logo.file, { alt: '', cls: 'logo', sizes: '300px', eager: 1 }), [w, q] = ['width', 'height'].map(k => +p.match(new RegExp(` ${k}="(\\d+)"`))[1]); return `<span class="mark ${cls}${site.logo.plate ? ' own' : ''}${site.logo.pale ? ' pale' : ''}${w / q > 2.2 ? ' wide' : ''}">${p}</span>`; };
const today = (site, h) => site.hours ? `<span class="hrs" data-live>${h.week().filter(d => d.say != 'Closed').map(d => `<span data-days="${d.days.join(' ')}">${d.say} today</span>`).join('')}</span>` : '';
const rows = (site, h, n) => { const F = few(site, n); return F.length ? `<ul class="items quick">${F.map(([i, c]) => row(site, h, i, c)).join('')}</ul>` : ''; };
// which tool goes on the first screen
const tool = (site, h) => {
  const can = { book: h.href('book'), order: h.href('order'), quote: h.href('quote') && quote }, k = [site.first, 'book', 'order', 'quote'].find(a => can[a]);
  if (k == 'book' && !site.book.url) return ['book', `<div class="t-in" data-use="book">${book.html(site, {}, h)}</div>`];
  if (k == 'order' || k == 'book') { const u = site[k]?.url, on = site[k]?.with, call = k == 'order' && !u && site.order?.how != 'text', word = call ? 'Call in your order' : k == 'book' ? `Book${on ? ` on ${on}` : ' a time'}` : `Order pickup${on ? ` on ${on}` : ''}`; return ['order', `${rows(site, h, 4)}${h.act(call ? 'call' : k, { cls: 'btn main bar', label: word, icon: call ? 'phone' : k == 'book' ? 'calendar-days' : 'shopping-bag' })}`]; }
  const call = `<div class="reach">${h.act('call', { cls: 'btn main bar', label: `Call ${site.phone}` })}${h.act('text', { cls: 'btn' })}${site.text ? '' : h.act('email', { cls: 'btn' })}${h.act('directions', { cls: 'btn' })}</div>`;
  if (k == 'quote' && !site.quote.url) return ['quote', `${site.first == 'quote' ? '' : call}<div class="t-in" data-use="quote">${quote.html({ ...site, quote: { ...site.quote, ask: site.quote.ask?.slice(-1) } }, {}, h)}</div>`];
  return ['call', `${call}${k ? h.act(k, { cls: 'btn' }) : ''}${rows(site, h, 4)}`];
};
const strip = (site, h) => `<ul class="strip" data-fact="hours" aria-label="Opening hours">${D.map(([d, n]) => { const H = site.hours[d] || [], all = H[0] == '0:00-24:00' || H[0] == '00:00-24:00'; return `<li data-days="${d}"${H.length ? '' : ' class="shutd"'}><b><span class="sr">${n}</span><span aria-hidden="true">${n.slice(0, 3)}</span></b>${!H.length || all ? `<em>${all ? 'All day' : 'Closed'}</em>` : H.map(s => { const [a, b] = s.split('-').map(t => h.time(t).replace('midnight', '12')); return `<span class="hr"><span>${a}</span><i><span class="sr">to</span></i><span>${b}</span></span>`; }).join('')}</li>`; }).join('')}</ul>`;
const fit = s => { const w = s.split(/\s+/), long = Math.max(...w.map(x => x.length)); return `--len:${s.length};--word:${long}`; };
export default {
  js: 1,
  says: 'Modern and exact. People book, order or call right from the first screen',
  fonts: ['Schibsted Grotesk'],
  colors: { main: '#0b6b50', second: '#f0b93a' },
  use: { said: { tone: 'tint' }, order: { form: 'desk' }, book: { form: 'desk' } },
  // the owner's second color becomes the ground, the main one is what you tap. Red with green would look like Christmas, then the ground comes from the main color
  vars(site, c, C) {
    const hs = x => { const [r, g, b] = C.rgb(x).map(v => v / 255), M = Math.max(r, g, b), d = M - Math.min(r, g, b); return [d ? 60 * (M == r ? ((g - b) / d + 6) % 6 : M == g ? (b - r) / d + 2 : (r - g) / d + 4) : 0, M ? d / M : 0]; };
    const W = '#ffffff', [h1] = hs(c.main), [h2, s2] = hs(c.second), red = h => h < 25 || h > 340, green = h => h > 75 && h < 170, own = s2 > .2 && !(red(h1) && green(h2) || green(h1) && red(h2)), pale = C.contrast(c.main, W) < 2.5, key = pale && C.contrast(c.second, W) > 4 ? c.second : c.main;
    const l = C.lum(c.second), tint = own ? C.mix(W, c.second, l > .5 ? .3 : l > .2 ? .22 : .13) : C.mix(W, c.main, C.lum(c.main) > .4 ? .16 : .1), deep = C.read(C.mix(C.mix(key, '#7d7a78', .3), '#0c0f14', .68), tint, 12), strip = own ? c.second : deep;
    return { '--ink': deep, '--soft': C.read(C.mix(deep, W, .26), tint, 5.2), '--tint': tint, '--line': C.read(C.mix(tint, deep, .3), W, 1.9), '--tap': C.read(key, tint, 4.8), '--edge': C.contrast(c.main, tint) < 3 ? C.read(c.main, tint, 3) : c.main, '--press': C.mix(c.main, '#000000', .16), '--focus': deep, '--strip': strip, '--onstrip': C.on(strip), '--go': '#16803f', '--stop': '#c2331f' };
  },
  header(site, h) {
    // too much for one line: the pages get their own row
    const home = h.here() == 'home', call = site.first == 'call' || !h.href(site.first), nav = h.nav(), n = nav.replace(/<[^>]+>/g, '').length, wide = Math.min(site.name.length * 18, 352) + (site.logo?.file ? 200 : 0) + n * 8.8 + nav.split('</a>').length * 24 + (call ? 215 : 320);
    return `<header class="top${wide > 1150 ? ' two' : ''}${home ? ' at-home' : ''}"><a class="name" style="${fit(site.name)}" href="./"${home ? ' aria-current="page"' : ''}>${logo(site, h, 'm-top')}<span>${h.esc(site.name)}</span></a><nav class="nav" id="pages" aria-label="Pages">${nav}</nav>${h.act('call', { cls: call ? 'btn main ring' : 'btn ring', label: site.phone })}${call ? '' : h.act(site.first, { cls: 'btn main', icon: 0, short: 1 })}<button class="burger" type="button" aria-expanded="false" aria-controls="pages" aria-label="All pages"><i></i><i></i></button></header>`;
  },
  hero(site, h) {
    const [k, html] = tool(site, h), pic = site.home.photo || site.photos?.[0]?.file, P = h.piece();
    return `<section class="hero k-${k}" data-part="hero"><div class="h-words">${h.head(site.home.head, 'h1', 'hd')}<p class="say">${h.esc(site.home.say)}</p></div><div class="h-now"><div class="h-open">${h.openNow()}${today(site, h)}</div>${h.act('directions', { cls: 'where', label: h.place().replace(/&amp;/g, '&') })}${k == 'call' || (k == 'quote' && site.first != 'quote') ? '' : h.act('call', { cls: 'btn ring', short: 1 })}</div><figure class="h-pic${P ? ' has-piece' : pic || site.logo ? '' : ' none'}${P || pic ? '' : ' bare'}">${logo(site, h, 'm-pic')}${P || (pic ? h.pic(pic, { eager: 1, sizes: '(min-width: 900px) 50vw, 100vw' }) + h.piece({ small: 1 }) : '')}</figure><div class="tool acts">${html}</div></section>`;
  },
  title(site, p, h) {
    const shows = p.parts.some(([n, o]) => ['photos', 'about', 'people', 'homes', 'beforeafter'].includes(n) || o.photo || (n == 'list' && site.list?.some(g => g.items.some(i => i.photo)))), pic = p.photo || (shows ? '' : site.home.photo);
    return `<section class="hero small${pic ? ' has-pic' : ''}" data-part="title"><div class="h-words">${h.head(p.head || [p.nav || p.id], 'h1')}${p.say ? `<p class="say">${h.esc(p.say)}</p>` : ''}</div>${p.parts[0]?.[0] == 'hours' ? '' : `<div class="h-open">${h.openNow()}${today(site, h)}</div>`}${pic ? `<figure class="h-pic${p.photo ? '' : ' extra'}">${h.pic(pic, { sizes: '40vw' })}</figure>` : ''}</section>`;
  },
  footer(site, h) {
    return `<div class="edge" aria-hidden="true"></div><footer class="foot">${logo(site, h, 'm-foot')}<div class="f-name">${h.esc(site.full || site.name)}</div><div class="f-find">${site.at ? `<p data-fact="address">${h.esc(site.at)}<br>${h.esc(site.town)}, ${site.state || 'MA'} ${site.zip || ''}</p>` : site.area ? `<p>${h.esc(h.and(site.area))}</p>` : ''}${h.act('call', { cls: 'tel', label: site.phone, icon: 0 })}${h.act('email', { cls: 'tel', label: site.email, icon: 0 })}</div>${site.hours ? `<table class="week" data-fact="hours"><caption class="sr">Opening hours</caption>${h.week().map(d => `<tr data-days="${d.days.join(' ')}"><th scope="row">${d.name}</th><td>${d.say}</td></tr>`).join('')}</table>` : ''}<nav class="f-nav" aria-label="All pages"><a href="./">Home</a>${h.nav()}${h.act('facebook', { cls: '', icon: 0 })}${h.act('instagram', { cls: '', icon: 0 })}</nav>${site.license ? `<p class="lic">${h.esc(site.license.join(', '))}</p>` : ''}</footer>`;
  },
  parts: {
    list(site, o, h) {
      let L = site.list || [], cut = 0, left = o.max || 1e9; if (o.only) { L = L.filter(g => o.only.includes(g.name)); cut = L.length < site.list.length; }
      const G = L.map(g => { const items = g.items.slice(0, left); left -= items.length; if (items.length < g.items.length) cut = 1; return { ...g, items }; }).filter(g => g.items.length); if (!G.length) return '';
      const full = !o.max && !o.only, slug = s => 'l-' + s.toLowerCase().replace(/\W+/g, '-');
      return `${full && G.length > 3 ? `<nav class="jump" aria-label="Jump to">${G.map(g => `<a href="#${slug(g.name)}">${h.esc(g.name)}</a>`).join('')}</nav>` : ''}<div class="lists${G.reduce((n, g) => n + g.items.length, 0) < 6 ? ' few' : ''}">${G.map(g => `<div class="group${g.items.some(i => i.photo) ? ' pics' : ''}" id="${full ? slug(g.name) : h.uid()}"><div class="g-top"><h3>${h.esc(g.name)}</h3>${g.note ? `<p class="g-note">${h.esc(g.note)}</p>` : ''}</div><ul class="items n${Math.min(g.items.length, 9)}${g.items.filter(i => goes(site, h, i)).length * 2 >= g.items.length ? ' taps' : ''}">${g.items.map(i => row(site, h, g.guess ? { ...i, guess: 1 } : i, g.cols)).join('')}</ul></div>`).join('')}</div>${site.listAsOf && full ? `<p class="asof">${h.esc(site.listAsOf)}</p>` : ''}${cut ? `<p class="more">${h.act(h.kind.list, { cls: 'btn', label: o.more || 'See the whole list' })}</p>` : ''}`;
    },
    hours(site, o, h) {
      if (!site.hours && !site.at && !site.area) return '';
      return `<div class="visit${o.photo ? ' has-pic' : ''}">${site.hours ? `<div class="v-hours"><p class="v-now" data-live><span data-open="long">Hours</span></p>${strip(site, h)}${site.hoursNote ? `<p class="h-note">${h.esc(site.hoursNote)}</p>` : ''}${(site.holidays || []).map(x => `<p class="holiday" data-until="${x.on}" hidden><b>${h.esc(x.name)}:</b> ${x.hours.length ? h.span(x.hours) : 'closed'}</p>`).join('')}</div>` : ''}<div class="v-find">${site.at ? `<address data-fact="address"><b>${h.esc(site.at)}</b><br>${h.esc(site.town)}, ${site.state || 'MA'} ${site.zip || ''}</address>` : site.area ? `<p class="v-area"><b>We come to you</b><br>${h.esc(h.and(site.area))}</p>` : ''}${site.spot ? `<p class="spot">${h.esc(site.spot)}</p>` : ''}</div><div class="v-do">${h.act('call', { cls: 'btn', label: site.phone })}${h.act('directions', { cls: 'btn' })}${h.act('text', { cls: 'btn' })}</div>${o.photo ? `<div class="v-pic">${h.pic(o.photo, { sizes: '(min-width: 900px) 50vw, 100vw' })}</div>` : ''}</div>`;
    },
    // the whole block is the button
    note(site, o, h) {
      const id = o.act || site.first, u = h.href(id), two = site.second != id ? h.act(site.second, { cls: 'btn' }) : ''; if (!u) return '';
      return `<a class="end" href="${h.esc(u)}" data-act="${id}"${/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ''}><span class="big">${h.esc(o.line || h.label(id))}</span><span class="e-do"><span>${h.esc(id == 'call' ? site.phone : o.line ? h.label(id) : '')}</span>${h.icon('arrow-right')}</span></a>${two && id != 'call' && site.phone ? `<p class="e-or">${h.act('call', { cls: 'btn', label: `Or call ${site.phone}` })}</p>` : ''}`;
    },
  },
};
