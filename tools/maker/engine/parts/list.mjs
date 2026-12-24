// Menu, prices or services, from site.list. only: ['Brakes'] and max: 8 make a short one with a button to the rest, more: 'words on that button'. index: 1 = only the names of the groups, each one a link to its own spot on the page with the list. Script: client/list.js.
import { groups, guess, whole, spots, lines } from './lib.mjs';
// How wide a column has to be, so the sizes sit right over their prices
const wide = g => (Math.max(...[...g.cols, ...g.items.flatMap(x => x.p.length > 1 ? x.p : [])].map(s => String(s).length)) * .6 + .1).toFixed(1);
// The front page never repeats a list that has its own page: without prices it's the groups, with prices about half of it. A style that draws its own list doesn't know index, so then ours is used
const brief = (site, o, h) => {
  if (o.index != null || o.only || !o.max || h.here?.() != 'home' || !whole(h, h.kind?.list || 'services', 'x')) return; const G = groups(site), I = G.flatMap(g => g.items); if (I.length > o.max || I.length < 5) return;
  if (G.length > 1 && G.every(g => g.name) && !I.some(x => x.p.length)) o.index = 1; else o.max = Math.max(3, Math.ceil(I.length / 2));
};
export default { js: 1, mine: (site, o, h) => { brief(site, o, h); return !!o.index; }, html(site, o, h) {
  if (o.index) { const G = groups(site).filter(g => g.name && (!o.only || o.only.includes(g.name))); return G.length ? lines(site, h, G.map(g => ({ name: g.name, say: g.note || (g.items.length > 1 || g.items[0]?.name != g.name ? g.items.slice(0, 3).map(x => x.name).join(', ') + (g.items.length > 3 ? ` and ${g.items.length - 3} more` : '') : ''), to: g.name }))) : ''; }
  const kind = h.kind?.list || 'services', all = groups(site), short = o.only || (o.max && o.max < all.reduce((n, g) => n + g.items.length, 0)), more = short ? whole(h, kind, o.more || `The whole ${kind == 'menu' ? 'menu' : 'list'}`) : '';
  // Nothing is ever cut off without a way to see the rest
  const L = groups(site, { only: o.only, max: more ? o.max : 0 }); if (!L.length) return ''; const at = spots(L); L.forEach((g, i) => { g.id = more || (o.only && (h.here?.() ?? 'home') == 'home') ? h.uid() : at[i]; });
  const price = (x, g) => x.p.map((p, i) => `<b class="i-price" data-fact="price">${g.cols?.[i] ? `<i class="sr">${h.esc(g.cols[i])} </i>` : ''}${h.esc(p)}</b>`).join('');
  const item = (x, g) => `<li class="item${x.photo ? ' has-pic' : ''}"${guess(x, [x.name, ...x.p].join(', '), h)}>${x.photo ? h.pic(x.photo, { cls: 'i-pic', alt: '', sizes: 'auto, (min-width: 900px) 300px, 45vw' }) : ''}<span class="i-name">${h.esc(x.name)}</span><span class="i-dots" aria-hidden="true"></span><span class="i-prices">${price(x, g)}</span>${x.note ? `<span class="i-note">${h.esc(x.note)}</span>` : ''}</li>`;
  const jump = !short && L.length > 3 && L.every(g => g.name) ? `<nav class="jump" aria-label="Jump to">${L.map(g => `<a href="#${g.id}">${h.esc(g.name)}</a>`).join('')}</nav>` : '';
  return `${jump}<div class="groups n${Math.min(L.length, 4)}">${L.map(g => `<div class="group${g.items.some(x => x.photo) ? ' pics' : ''}" id="${g.id}"${g.cols ? ` style="--cw:${wide(g)}rem"` : ''}${guess(g, g.name, h)}><div class="g-top">${g.name ? `<h3 tabindex="-1">${h.esc(g.name)}</h3>` : ''}${g.cols ? `<span class="g-cols" aria-hidden="true">${g.cols.map(c => `<i>${h.esc(c)}</i>`).join('')}</span>` : ''}${g.note ? `<p class="g-note">${h.esc(g.note)}</p>` : ''}</div>${g.items.length ? `<ul class="items">${g.items.map(x => item(x, g)).join('')}</ul>` : ''}</div>`).join('')}</div>${site.listAsOf && !short && L.some(g => g.items.some(x => x.p.length)) ? `<p class="asof">${h.esc(site.listAsOf)}</p>` : ''}${more}`;
} };
