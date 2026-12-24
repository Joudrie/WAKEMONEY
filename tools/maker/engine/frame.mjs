// What is around the sections on every page: header, hero, title, footer, the bar on a phone. A style can bring its own of any of these (see “A style” in SITE.md).
import { DAY, NAME, dayHours } from './client/when.js'; import * as E from './parts/every.mjs';
const arr = x => x == null || x === '' ? [] : [].concat(x), dayName = d => NAME[DAY.indexOf(d)], ORDER = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const line = (site, h) => E.line?.(site, h) || '';
export const brand = (site, h) => `<a class="brand" href="${h.page('home')}"${h.pageId == 'home' ? ' aria-current="page"' : ''}>${site.logo?.file ? h.pic(site.logo.file, { alt: h.plain(site.name), cls: site.logo.plate ? 'logo plate' : 'logo', eager: 1, sizes: '220px' }) : `<b>${h.esc(site.name)}</b>`}</a>`;
export const links = (site, h) => h.pages.filter(p => p.id != 'home').map(p => `<a href="${p.id == h.pageId ? '#main' : h.page(p.id)}"${p.id == h.pageId ? ' aria-current="page"' : ''}>${h.esc(p.nav)}</a>`).join('');
// the hours, days that are the same put together: [['mon','fri','8 to 5'], …]
export const week = (site, h) => { const L = []; for (const d of ORDER) { const t = h.hoursText(d); if (!t) continue; const l = L.at(-1); if (l && l.t == t && ORDER.indexOf(d) == ORDER.indexOf(l.to) + 1) { l.to = d; l.all.push(d); } else L.push({ from: d, to: d, t, all: [d] }); } return L.map(l => ({ ...l, name: l.from == l.to ? dayName(l.from) : l.all.length == 7 ? 'Every day' : l.all.length == 2 ? `${dayName(l.from)}, ${dayName(l.to)}` : `${dayName(l.from)} to ${dayName(l.to)}` })); };
export const hours = (site, h) => `<dl class="week" data-fact="hours">${week(site, h).map(l => `<div data-d="${l.all.join(' ')}"><dt>${l.name}</dt><dd>${l.t}</dd></div>`).join('')}</dl>${site.hoursNote ? `<p class="fine">${h.esc(site.hoursNote)}</p>` : ''}`;
export const social = (site, h) => Object.entries(site.social || {}).filter(([k, u]) => u && h.logo(k)).map(([k, u]) => `<a href="${h.esc(u)}" rel="noopener" data-act="${k}" aria-label="${k[0].toUpperCase() + k.slice(1)}">${h.logo(k)}</a>`).join('');
export const address = (site, h) => site.at ? `<a href="${h.esc(h.map)}" rel="noopener" data-act="directions" data-fact="address">${h.esc(site.at)}, ${h.esc(site.town)}</a>` : '';

export const header = (site, h) => { const nav = links(site, h), first = h.act(site.first, { cls: 'btn main', short: 1 }); return `<header class="top">${brand(site, h)}${nav && `<nav class="links" aria-label="Pages">${nav}</nav>`}<div class="reach">${site.phone && site.first != 'call' ? `<a class="tel" href="${h.tel()}" data-act="call" data-fact="phone">${h.esc(site.phone)}</a>` : ''}${first}</div>${site.phone ? `<a class="ring" href="${h.tel()}" data-act="call">${h.icon('phone')}<span>Call</span></a>` : ''}
<details class="more"><summary aria-label="All pages"><i></i><i></i></summary><div class="sheet t-ink"><nav aria-label="All pages">${h.pageId == 'home' ? '' : `<a href="${h.page('home')}">Home</a>`}${nav}</nav><div class="sheet-end">${line(site, h)}${site.phone ? `<a class="tel" href="${h.tel()}" data-act="call" data-fact="phone">${h.esc(site.phone)}</a>` : ''}${address(site, h)}<div class="social">${social(site, h)}</div></div></div></details></header>`; };

// The practical line under the hero, one unit: open now, where, phone. Every cell does something.
export const facts = (site, h) => {
  const L = [], hrs = h.href('hours'), ln = hrs && (E.line?.(site, { ...h, href: () => '' }) || '').replace('<span></span>', '<span>Our hours</span>'), cell = (href, id, icon, a, b, cls = '') => `<a class="fact${cls}" href="${h.esc(href)}" data-act="${id}"${/^http/.test(href) ? ' rel="noopener"' : ''}>${h.icon(icon)}<span class="two"><b>${a}</b>${b ? `<span>${b}</span>` : ''}</span></a>`;
  if (ln) L.push(cell(hrs, 'hours', 'clock', ln, 'All hours', ' is-open-now'));
  if (site.at) L.push(cell(h.map, 'directions', 'map-pin', `<span data-fact="address">${h.esc(site.at)}</span>`, 'Directions'));
  else if (site.area?.length) { const u = h.href('area'), t = h.esc(site.area.length > 3 ? `${site.area.slice(0, 2).join(', ')} and ${site.area.length - 2} more towns` : site.area.join(', ')); L.push(u ? cell(u, 'area', 'map-pin', t, 'Where we go') : `<div class="fact">${h.icon('map-pin')}<span class="two"><b>${t}</b><span>Where we go</span></span></div>`); }
  const two = site.phone && h.tel() == h.tel(site.text || '0'); if (site.phone) L.push(cell(h.tel(), 'call', 'phone', `<span data-fact="phone">${h.esc(site.phone)}</span>`, two ? 'Call or text' : 'Call us', ' in-dock')); if (site.text && !two) L.push(cell(h.sms(), 'text', 'message-circle', `<span data-fact="phone">${h.esc(site.text)}</span>`, 'Text us', ' wide-only'));
  return L.length ? `<div class="facts t-ink n${L.length}">${L.join('')}</div>` : '';
};
// With no picture, what people come for becomes the picture: the list, today's hours like the sign on the door, the towns, or the phone number.
const BIG = { d: { W: 440, H: 400, cap: 300, max: 2 }, p: { W: 362, H: 150, cap: 150, max: 1 } };
export const card = (site, h) => {
  const open = ORDER.filter(d => site.hours?.[d]?.length), towns = arr(site.area), items = arr(site.list).filter(g => g.name).length > 2 ? site.list.map(g => g.name) : arr(site.list).flatMap(g => arr(g.items).map(i => i.name || i)), priced = arr(site.list).some(g => arr(g.items).some(i => i.price)), list = h.href('services') || h.href('list');
  const T = !site.at && towns.length > 2 ? 'towns' : !priced && items.length > 3 && list ? 'index' : site.at && open.length ? 'hours' : items.length > 3 && list ? 'index' : towns.length > 1 ? 'towns' : open.length ? 'hours' : site.phone ? 'phone' : '';
  if (T == 'index') return `<nav class="card index" aria-label="What we do">${items.slice(0, items.length > 7 ? 6 : 7).map(t => `<a href="${h.esc(list)}" data-act="services">${h.esc(t)}</a>`).join('')}${items.length > 7 ? `<a class="rest" href="${h.esc(list)}" data-act="services">and ${items.length - 6} more</a>` : ''}</nav>`;
  if (T == 'hours') { const next = d => { for (let i = 0; i < 7; i++) { const n = DAY[(DAY.indexOf(d) + i) % 7]; if (site.hours[n]?.length) return [n, i]; } }; return `<a class="card days" href="${h.href('hours')}" data-act="hours" data-fact="hours" data-live>${DAY.map((d, i) => { const [n, j] = next(d), parts = h.hoursText(n).split(', '); return `<span class="day" data-day="${i}"><span class="when">${!j ? 'Open today' : site.hours[d] ? `Closed today. ${dayName(n)}` : dayName(n)}</span>${h.head(parts, 'span', 'giant', BIG)}</span>`; }).join('')}</a>`; }
  if (T == 'towns') return `<div class="card towns">${h.head(towns.slice(0, 7), 'div', 'lines')}</div>`;
  if (T == 'phone') return `<a class="card dial" href="${h.tel()}" data-act="call" data-fact="phone" aria-label="Call ${h.esc(site.phone)}">${h.head([site.phone.replace(/-/, '\u2011')], 'span', 'giant', BIG)}</a>`; return '';
};
export const go = (site, h, first = site.first, second = site.second) => { const a = h.act(first, { cls: 'btn main', icon: true }), b = h.act(second, { cls: 'btn' }); return a || b ? `<div class="go">${a}${b}</div>` : ''; };
export const hero = (site, h) => {
  const p = site.home, kind = site.piece ? 'piece' : p.photo ? 'photo' : 'card', show = kind == 'piece' ? pieceBox(site, h) : kind == 'photo' ? h.pic(p.photo, { eager: 1, sizes: '(min-width:900px) 50vw, 100vw' }) : card(site, h);
  return `<section class="hero ${show ? 'has-' + kind : 'alone'}"><div class="lead t-main">${h.head(p.head, 'h1')}<div class="under">${p.say ? `<p class="say">${h.esc(p.say)}</p>` : ''}${go(site, h)}</div></div>${facts(site, h)}${show ? `<div class="show${kind == 'piece' ? ' t-tint' : ''}">${show}</div>` : ''}</section>`;
};
export const title = (site, p, h) => `<section class="title t-main${p.photo ? ' has-photo' : ''}"><div class="lead">${h.head(p.head, 'h1')}${p.say ? `<p class="say">${h.esc(p.say)}</p>` : ''}</div>${p.photo ? h.pic(p.photo, { eager: 1, sizes: '(min-width:900px) 45vw, 100vw' }) : ''}</section>`;
export const footer = (site, h) => {
  const here = h.used || [], hrs = !here.includes('hours') && week(site, h).length, soc = social(site, h), full = h.plain(site.full || site.name), nm = h.plain(site.name), nav = `${h.pageId == 'home' ? '' : `<a href="${h.page('home')}">Home</a>`}${links(site, h)}`, two = site.text && h.tel() == h.tel(site.text);
  const reach = `<div class="foot-reach">${site.phone ? `<a class="tel" href="${h.tel()}" data-act="call" data-fact="phone">${h.esc(site.phone)}</a>` : ''}${site.text && !two ? `<a href="${h.sms()}" data-act="text" data-fact="phone">Text ${h.esc(site.text)}</a>` : ''}${site.email ? `<a href="${h.mail()}" data-act="email" data-fact="email">${h.esc(site.email)}</a>` : ''}${soc && `<div class="social">${soc}</div>`}</div>`;
  const where = `<div class="foot-where"><h2>${site.at ? 'Find us' : 'Where we go'}</h2>${site.at ? `<p>${address(site, h)}</p>${site.spot ? `<p>${h.esc(site.spot)}</p>` : ''}` : `<p>${h.esc(site.area?.length ? site.area.join(', ') : site.town)}</p>`}</div>`;
  return `<footer class="foot t-ink" id="foot"><div class="cols">${reach}${where}${hrs ? `<div class="foot-hours"><h2>Hours</h2>${hours(site, h)}</div>` : ''}${nav ? `<nav class="foot-pages" aria-label="Pages at the bottom">${nav}</nav>` : ''}</div>
<div class="sign" aria-hidden="true">${h.head([site.name], 'div', '', { d: { W: 1130, H: 420, cap: 420, max: nm.length > 22 ? 2 : 1 }, p: { W: 362, H: 230, cap: 150, max: 3 } })}</div><div class="last">${[full != nm && full, ...arr(site.license)].filter(Boolean).map(x => `<span>${h.esc(x)}</span>`).join('')}${site.credit ? `<a class="credit" href="https://joudrie.github.io/sean/" rel="noopener">Website by Sean Joudrie</a>` : ''}</div></footer>`;
};
// the bar at the bottom of a phone: up to four buttons, the most important one first
export const inDock = (site, h) => { const seen = new Set(); return [site.first, 'call', site.second, ...arr(site.do), 'directions', 'hours', 'contact'].filter(id => { const u = h.href(id); if (!u || seen.has(u) || seen.has(id) || u == '#foot') return false; seen.add(u); seen.add(id); return true; }).slice(0, 4); };
export const dock = (site, h) => { const L = inDock(site, h); return L.length ? `<nav class="dock" aria-label="Quick buttons">${L.map((id, i) => h.act(id, { cls: i ? '' : 'main', icon: true, short: 1 })).join('')}</nav>` : ''; };
export const lost = (site, h) => `<section class="title t-main lost"><div class="lead">${h.head(['Nothing', 'here'], 'h1')}<p class="say">That page moved or never was. This will get you where you’re going.</p><div class="go"><a class="btn main" href="/">Go to the front page</a>${h.act('call')}</div></div></section>`;

// ---------- the moving piece in a box ----------
// The still picture shows first and stays when there is no 3D. Its place is in units of the piece, so it sits exactly where the live one will.
export const pieceBox = (site, h, k = 0, steps = 1) => {
  const s = h.still(k);
  return `<div class="piece" data-k="${k}" data-steps="${steps}"><div class="spin" aria-hidden="true">${s ? `<img class="still" src="${h.root}${s.url}" width="${s.W}" height="${s.H}" alt="" style="--tall:${s.tall};--span:${s.span};--x:${s.x};--y:${s.y};--iw:${s.w}" fetchpriority="high" draggable="false">` : ''}</div>${site.piece.what ? `<p class="vh">${h.esc(site.piece.what)}</p>` : ''}${site.piece.hint ? `<button type="button" class="hint">${h.esc(site.piece.hint)}</button>` : ''}</div>`;
};
