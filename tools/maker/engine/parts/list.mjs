// Menu, prices or services, from site.list. only: ['Brakes'] makes a short one with a button to the rest, or only: { Pizza: 6, Subs: ['Italian'] }. max: 6 = six of each group. more: 'words on that button'. index: 1 = only the names of the groups, each one a link to its own spot on the page with the list. Script: client/list.js.
import { cards } from './cards.mjs';
import { jobLink } from './send.mjs';
import { groups, guess, whole, spots, lines, onlys, withOnly, once, sameHead, me } from './lib.mjs';
// Things with more than one price: every price has a column of its own. Each cell also carries, unseen, everything that stands in its column, so all rows come out equally wide in any letter. mid and long = how long, for a style with big letters. low = too much for half a page or a phone next to the names, so the prices go under them
const css = L => `&quot;${[...new Set(L.map(String))].filter(Boolean).map(t => t.replace(/[^\w $.,-]/g, c => `\\${c.codePointAt(0).toString(16)} `)).join('\\a ') || ' '}&quot;`;
const table = g => {
  const M = g.items.filter(x => x.p.length > 1).map(x => x.p), n = Math.max(g.cols?.length || 0, ...M.map(p => p.length)); if (!M.length) return '';
  const C = Array.from({ length: n }, (_, k) => [M.map(p => p[k] || ''), g.cols?.[k] || '']), one = Math.max(...g.items.filter(x => x.p.length).flatMap(x => x.p.map(s => s.length)));
  return ` data-cols="${n}${one > 7 ? ' long' : one > 4 ? ' mid' : ''}${C.reduce((s, [P, c]) => s + Math.max(2 * 11.5, ...P.map(p => p.length * 11.5), c.length * 9) + 12, 0) > 230 ? ' low' : ''}" style="--gt:repeat(${n},auto);${C.map(([P, c], k) => `--w${k + 1}:${css(P)};--h${k + 1}:${css([c])}`).join(';')}"`;
};
// A style that draws its own list leaves empty prices out, so the next one would stand under the wrong size
const gaps = (site, h) => {
  const gap = x => Array.isArray(x?.price) && x.price.length > 1 && x.price.some(p => p == null || p === ''), some = x => x.price.filter(p => p != null && p !== '').length > 1; if (!['photo', 'clean'].includes(h.style) || !site.list?.some(g => g.items?.some(gap))) return site;
  const say = (c, p) => !c ? p : /^(from |up |\$|\d)/i.test(p) ? `${c} ${p}` : `${c}: ${p}`;
  return { ...site, list: site.list.map(g => { const all = h.style == 'clean' && g.cols && g.items.some(x => gap(x) && some(x)); return !g.items?.some(gap) ? g : { ...g, cols: all ? null : g.cols, items: g.items.map(x => h.style == 'photo' ? gap(x) ? { ...x, price: x.price.map(p => p == null || p === '' ? '\u00a0' : p) } : x : gap(x) || all && Array.isArray(x.price) && x.price.length > 1 ? { ...x, price: x.price.map((p, k) => p == null || p === '' ? '' : say(g.cols?.[k], String(p))).filter(Boolean) } : x) }; }) };
};
// A service without a price next to ones that have one: “Ask us”, so nobody thinks it was forgotten. Never on a menu
const bare = x => x?.name && (x.price == null || x.price === '' || Array.isArray(x.price) && !x.price.some(Boolean)) && !/\$\s?\d|^\W*(always |it.s |they.re )?free\b(?! (to come|look|estimate|quote))|\bfree with\b|\bincluded\b/i.test(x.note || '');
const unsaid = (site, h) => { const half = g => g.items?.some(bare) && g.items.some(x => x?.price && !bare(x)); return h.kind?.list == 'menu' || !site.list?.some(half) ? site : { ...site, list: site.list.map(g => half(g) ? { ...g, items: g.items.map(x => bare(x) ? { ...x, price: me(site, 'Ask us') } : x) } : g) }; };
// The front page never repeats a list that has its own page: without prices or pictures it's the groups, with prices about half of it. A style that draws its own list doesn't know index, so then ours is used. Only for the list we put there ourselves (auto): what somebody wrote is what shows
const count = L => L.reduce((n, g) => n + g.items.length, 0);
const brief = (site, o, h) => {
  if (o.index != null || o.only || !o.max || !o.auto || h.here?.() != 'home' || !whole(h, h.kind?.list || 'services', 'x')) return; const G = groups(site), I = G.flatMap(g => g.items), cut = count(groups(site, { max: o.max })) < I.length; if (I.length < 5) return;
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
// A style that draws its own list gets only the things that go on this page. The empty group makes it say there is more. One thing more is no reason for a button
const PREP = (site, o, h) => { if (o.cards) { seen.set(h, { ...seen.get(h), n: (seen.get(h)?.n || 0) + 1 }); return site; } seen.set(h, { n: (seen.get(h)?.n || 0) + 1 }); if (SAY.test(o.say || '') && allergy(site, h)) delete o.say; brief(site, o, h); if (onlys(site).length && site.list) site = { ...site, list: site.list.map(g => ({ ...g, items: (g.items || []).map(withOnly) })) }; if (o.index || !(o.max || o.only) || !site.list) return site; const L = groups(site, o); if (!o.only && count(groups(site)) - count(L) < 2 || count(L) == count(groups(site))) { delete o.max; delete o.only; return site; } delete o.max; o.cut = 1; o.only = L.map(g => g.name); return { ...site, list: [...L, { name: '\u2063', items: [{ name: '' }] }] }; };
// Where the others have sizes, the ones with one price come after them, so nobody reads that as the price of the last size
const single = x => [].concat(x.p || (x.price ?? [])).length < 2, behind = g => g.cols?.length > 1 && g.items?.some(single) ? { ...g, items: [...g.items.filter(x => !single(x)), ...g.items.filter(single)] } : g;
// Rows of services are links only when there's a place for them: jobLink in send.mjs. Works on what every style draws. A list with prices, and one with its own buttons, stays as it is
const rows = (x, site, o, h) => { if (o.index || o.cards) return x; const N = new Map((site.list || []).flatMap(g => g.items || []).filter(Boolean).map(i => [h.esc(i.name || i), i])); return x.split(/(?=<ul[^>]*>)/).map(b => { const paid = /i-price"|data-fact="price"|btn tap/.test(b); return b.replace(/<li class="item([^>]*)>((?:(?!<\/li>)[\s\S])*?)<span class="i-name">([^<]+)<\/span>/g, (m, a, c, n) => { const to = N.has(n) && jobLink(site, h, N.get(n), 'i-name', !paid); return to ? `<li class="item is-to${paid ? ' is-paid' : ''}${a}>${c}${to}` : m; }); }).join(''); };
// A page that ends with the list and has nothing to tap after it gets the shop's two first buttons there
const CALL = /^(note|quote|book|order|hours|find|pick|do|classes|insurance)$/;
const ends = (site, h) => { const id = h.here?.() ?? 'home', L = (h.pages?.find(p => p.id == id)?.parts || []).map(p => [].concat(p)[0] == p ? [p, {}] : p), i = L.findLastIndex(p => p[0] == 'list'); if (id == 'home' || i < 0 || L.slice(i + 1).some(([n, o]) => CALL.test(n) || o?.act || o?.more) || seen.get(h)?.n < L.filter(p => p[0] == 'list').length) return ''; const B = [...new Set([site.first, site.second])].filter(a => a && h.href(a) && h.href(a)[0] != '#' && h.href(a) != h.page?.(id)).map((a, i) => h.act(a, { cls: i ? 'btn' : 'btn main' })).filter(Boolean); return B.length ? `<div class="row l-do">${B.join('')}</div>` : ''; };
const done = (x, site, o, h) => x && rows(x, site, o, h) + ends(site, h);
export default { js: 1, done,
  prep: (site, o, h) => { const s = gaps(unsaid(PREP(once(site, o, h), o, h), h), h), G = (s.list || []).filter(g => g.name && (!o.only || [].concat(Array.isArray(o.only) ? o.only : Object.keys(o.only)).includes(g.name))); if (['photo', 'clean'].includes(h.style) && !o.cards && !o.index && G.length == 1 && sameHead(o, h, G[0].name)) o.head = ''; return h.style == 'photo' && s.list ? { ...s, list: s.list.map(behind) } : s; },
  mine: (site, o, h) => { if (o.cards) return true; brief(site, o, h); return !!o.index; }, after: (site, o, h) => under(site, o, h, 1), html(site, o, h) {
  if (o.index) { const G = groups(site).filter(g => g.name && (!o.only || o.only.includes(g.name))); return G.length ? lines(site, h, G.map(g => ({ name: g.name, say: g.note || (g.items.length > 1 || g.items[0]?.name != g.name ? g.items.slice(0, g.items.length > 4 ? 3 : 4).map(x => x.name).join(', ') + (g.items.length > 4 ? ` and ${g.items.length - 3} more` : '') : ''), to: g.name }))) : ''; }
  const kind = h.kind?.list || 'services', all = groups(site), short = o.cut || (o.only || o.max) && count(groups(site, o)) + (o.only ? 0 : 1) < count(all), more = short ? whole(h, kind, o.more || `The whole ${kind == 'menu' ? 'menu' : 'list'}`) : '';
  // Nothing is ever cut off without a way to see the rest
  const L = groups(site, { only: o.only, max: more ? o.max : 0 }).map(g => o.cards ? g : behind(g)); if (!L.length) return ''; const at = spots(L); L.forEach((g, i) => { g.id = more || (o.only && (h.here?.() ?? 'home') == 'home') ? h.uid() : at[i]; });
  const top = g => g.name && !(L.length == 1 && sameHead(o, h, g.name));
  if (o.cards) { const x = cards(site, L, h); if (x) return x + (site.listAsOf && !short && L.some(g => g.items.some(x => x.p.length)) ? `<p class="asof">${h.esc(site.listAsOf)}</p>` : '') + under(site, o, h) + more; }
  const price = (x, g) => x.p.map((p, i) => !p ? '<b class="i-price">&nbsp;</b>' : `<b class="i-price" data-fact="price">${x.p.length > 1 && g.cols?.[i] ? `<i class="sr">${h.esc(g.cols[i])} </i>` : ''}${h.esc(p)}</b>`).join('');
  const item = (x, g) => `<li class="item${x.photo ? ' has-pic' : ''}${g.cols && x.p.length == 1 ? ' i-one' : ''}"${guess(x, [x.name, ...x.p].join(', '), h)}>${x.photo ? h.pic(x.photo, { cls: 'i-pic', alt: '', sizes: 'auto, (min-width: 900px) 300px, 45vw' }) : ''}<span class="i-name">${h.esc(x.name)}</span><span class="i-dots" aria-hidden="true"></span><span class="i-prices">${price(x, g)}</span>${x.note ? `<span class="i-note">${h.esc(x.note)}</span>` : ''}</li>`;
  const jump = !short && L.length > 3 && L.every(g => g.name) ? `<nav class="jump" aria-label="Jump to">${L.map(g => `<a href="#${g.id}">${h.esc(g.name)}</a>`).join('')}${main(site, h)}</nav>` : '';
  return `${jump}<div class="groups n${Math.min(L.length, 4)}">${L.map(g => `<div class="group${g.items.some(x => x.photo) ? ' pics' : ''}" id="${g.id}"${table(g)}${guess(g, g.name, h)}><div class="g-top">${top(g) ? `<h3 tabindex="-1">${h.esc(g.name)}</h3>` : ''}${g.cols ? `<span class="g-cols" aria-hidden="true">${g.cols.map(c => `<i>${h.esc(c)}</i>`).join('')}</span>` : ''}${g.note ? `<p class="g-note">${h.esc(g.note)}</p>` : ''}</div>${g.items.length ? `<ul class="items">${g.items.map(x => item(x, g)).join('')}</ul>` : ''}</div>`).join('')}</div>${site.listAsOf && !short && L.some(g => g.items.some(x => x.p.length)) ? `<p class="asof">${h.esc(site.listAsOf)}</p>` : ''}${under(site, o, h)}${more}`;
} };
