// Menu, prices or services, from site.list. only: ['Brakes'] makes a short one with a button to the rest, or only: { Pizza: 6, Subs: ['Italian'] }. max: 6 = six of each group. more: 'words on that button'. index: 1 = only the names of the groups, each one a link to its own spot on the page with the list. Script: client/list.js.
import { groups, guess, whole, spots, lines, onlys, withOnly } from './lib.mjs';
// How wide a column has to be, so the sizes sit right over their prices
const wide = g => (Math.max(...[...g.cols, ...g.items.flatMap(x => x.p.length > 1 ? x.p : [])].map(s => String(s).length)) * .6 + .1).toFixed(1);
// The front page never repeats a list that has its own page: without prices or pictures it's the groups, with prices about half of it. A style that draws its own list doesn't know index, so then ours is used
const count = L => L.reduce((n, g) => n + g.items.length, 0);
const brief = (site, o, h) => {
  if (o.index != null || o.only || !o.max || h.here?.() != 'home' || !whole(h, h.kind?.list || 'services', 'x')) return; const G = groups(site), I = G.flatMap(g => g.items), cut = count(groups(site, { max: o.max })) < I.length; if (I.length < 5) return;
  if (G.length > (cut ? 2 : 1) && G.every(g => g.name) && !I.some(x => x.p.length || x.photo)) o.index = 1; else if (!cut) o.max = Math.max(2, Math.ceil(Math.max(...G.map(g => g.items.length)) / 2));
};
// Ordering or booking stays in sight next to the names of the groups
const main = (site, h) => { const a = ['order', 'book', 'quote'].find(a => a == site.first || a == 'order' && h.kind?.list == 'menu'), u = a && h.href(a); return !u || u[0] == '#' ? '' : h.act(a, { cls: 'btn main j-do', short: a != 'order' }); };
// What the state wants on every menu. It goes under the last whole menu of a page, whatever is on that page, unless somebody wrote it there already
const SAY = /food allerg/i, seen = new WeakMap();
export const allergy = (site, h) => { const t = /“([^”]+)”/.exec((h.kind?.must || []).map(x => x?.rule).find(r => SAY.test(r)) || '')?.[1]; return t ? `<p class="asof allergy">${h.esc(t)}</p>` : ''; };
const under = (site, o, h, behind) => {
  const kind = h.kind?.list || 'services', line = allergy(site, h), was = seen.get(h) || { n: 1 }; if (!line || o.index || (o.cut || o.only || o.max) && whole(h, kind, 'x') || behind && was.html) return ''; if (!behind) was.html = 1; seen.set(h, was);
  const id = h.here?.() ?? 'home', p = id == 'home' ? site.home : h.pages?.find(p => p.id == id), L = p?.parts || [];
  return was.n < L.filter(x => (Array.isArray(x) ? x[0] : x) == 'list').length || SAY.test(JSON.stringify([L.map(x => ({ ...x?.[1], say: x?.[0] == 'list' ? '' : x?.[1]?.say })), p?.say, site.list, site.listAsOf])) ? '' : line;
};
export default { js: 1,
  // A style that draws its own list gets only the things that go on this page. The empty group makes it say there is more
  prep(site, o, h) { seen.set(h, { n: (seen.get(h)?.n || 0) + 1 }); if (SAY.test(o.say || '') && allergy(site, h)) delete o.say; brief(site, o, h); if (onlys(site).length && site.list) site = { ...site, list: site.list.map(g => ({ ...g, items: (g.items || []).map(withOnly) })) }; if (o.index || !(o.max || o.only) || !site.list) return site; const L = groups(site, o); if (count(L) == count(groups(site))) { delete o.max; delete o.only; return site; } delete o.max; o.cut = 1; o.only = L.map(g => g.name); return { ...site, list: [...L, { name: '', items: [{ name: '' }] }] }; },
  mine: (site, o, h) => { brief(site, o, h); return !!o.index; }, after: (site, o, h) => under(site, o, h, 1), html(site, o, h) {
  if (o.index) { const G = groups(site).filter(g => g.name && (!o.only || o.only.includes(g.name))); return G.length ? lines(site, h, G.map(g => ({ name: g.name, say: g.note || (g.items.length > 1 || g.items[0]?.name != g.name ? g.items.slice(0, 3).map(x => x.name).join(', ') + (g.items.length > 3 ? ` and ${g.items.length - 3} more` : '') : ''), to: g.name }))) : ''; }
  const kind = h.kind?.list || 'services', all = groups(site), short = o.cut || (o.only || o.max) && count(groups(site, o)) < count(all), more = short ? whole(h, kind, o.more || `The whole ${kind == 'menu' ? 'menu' : 'list'}`) : '';
  // Nothing is ever cut off without a way to see the rest
  const L = groups(site, { only: o.only, max: more ? o.max : 0 }); if (!L.length) return ''; const at = spots(L); L.forEach((g, i) => { g.id = more || (o.only && (h.here?.() ?? 'home') == 'home') ? h.uid() : at[i]; });
  const price = (x, g) => x.p.map((p, i) => !p ? '<b class="i-price"></b>' : `<b class="i-price" data-fact="price">${x.p.length > 1 && g.cols?.[i] ? `<i class="sr">${h.esc(g.cols[i])} </i>` : ''}${h.esc(p)}</b>`).join('');
  const item = (x, g) => `<li class="item${x.photo ? ' has-pic' : ''}"${guess(x, [x.name, ...x.p].join(', '), h)}>${x.photo ? h.pic(x.photo, { cls: 'i-pic', alt: '', sizes: 'auto, (min-width: 900px) 300px, 45vw' }) : ''}<span class="i-name">${h.esc(x.name)}</span><span class="i-dots" aria-hidden="true"></span><span class="i-prices">${price(x, g)}</span>${x.note ? `<span class="i-note">${h.esc(x.note)}</span>` : ''}</li>`;
  const jump = !short && L.length > 3 && L.every(g => g.name) ? `<nav class="jump" aria-label="Jump to">${L.map(g => `<a href="#${g.id}">${h.esc(g.name)}</a>`).join('')}${main(site, h)}</nav>` : '';
  return `${jump}<div class="groups n${Math.min(L.length, 4)}">${L.map(g => `<div class="group${g.items.some(x => x.photo) ? ' pics' : ''}" id="${g.id}"${g.cols ? ` style="--cw:${wide(g)}rem"` : ''}${guess(g, g.name, h)}><div class="g-top">${g.name ? `<h3 tabindex="-1">${h.esc(g.name)}</h3>` : ''}${g.cols ? `<span class="g-cols" aria-hidden="true">${g.cols.map(c => `<i>${h.esc(c)}</i>`).join('')}</span>` : ''}${g.note ? `<p class="g-note">${h.esc(g.note)}</p>` : ''}</div>${g.items.length ? `<ul class="items">${g.items.map(x => item(x, g)).join('')}</ul>` : ''}</div>`).join('')}</div>${site.listAsOf && !short && L.some(g => g.items.some(x => x.p.length)) ? `<p class="asof">${h.esc(site.listAsOf)}</p>` : ''}${under(site, o, h)}${more}`;
} };
