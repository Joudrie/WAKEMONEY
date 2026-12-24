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

export const header = (site, h) => { const nav = links(site, h), first = h.act(site.first, { cls: 'btn main', short: 1 }); return `<header class="top">${brand(site, h)}${nav && `<nav class="links" aria-label="Pages">${nav}</nav>`}<div class="reach">${site.phone && site.first != 'call' ? `<a class="tel" href="${h.tel()}" data-act="call" data-fact="phone">${h.esc(site.phone)}</a>` : ''}${first}</div>
<details class="more"><summary aria-label="All pages"><i></i><i></i></summary><div class="sheet t-ink"><nav aria-label="All pages">${h.pageId == 'home' ? '' : `<a href="${h.page('home')}">Home</a>`}${nav}</nav><div class="sheet-end">${line(site, h)}${site.phone ? `<a class="tel" href="${h.tel()}" data-act="call" data-fact="phone">${h.esc(site.phone)}</a>` : ''}${address(site, h)}<div class="social">${social(site, h)}</div></div></div></details></header>`; };

// The practical row under the hero: open now, where, phone. Every one of them does something.
export const facts = (site, h) => {
  const L = [], hrs = h.href('hours'), ln = line(site, h); if (ln && hrs) L.push(`<div class="fact">${h.icon('clock')}<div>${ln}<a href="${hrs}" data-act="hours">All hours</a></div></div>`);
  if (site.at) L.push(`<a class="fact" href="${h.esc(h.map)}" rel="noopener" data-act="directions">${h.icon('map-pin')}<div><b data-fact="address">${h.esc(site.at)}, ${h.esc(site.town)}</b><span>${h.esc(site.spot || 'Get directions')}</span></div></a>`);
  else if (site.area?.length) L.push(`<${h.href('area') ? `a href="${h.href('area')}" data-act="area"` : 'div'} class="fact">${h.icon('map-pin')}<div><b>${h.esc(site.area.slice(0, 3).join(', '))}</b><span>${site.area.length > 3 ? `and ${site.area.length - 3} more towns` : 'We come to you'}</span></div></${h.href('area') ? 'a' : 'div'}>`);
  if (site.phone) L.push(`<a class="fact" href="${h.tel()}" data-act="call">${h.icon('phone')}<div><b data-fact="phone">${h.esc(site.phone)}</b><span>${h.plain(site.text) == h.plain(site.phone) ? 'Call or text' : 'Call us'}</span></div></a>`);
  return L.length ? `<div class="facts">${L.join('')}</div>` : '';
};
// With no picture, the thing people came for becomes the picture: today's hours, the towns, or the phone number, as big as it goes.
export const card = (site, h) => {
  const T = !site.at && arr(site.area).length > 1 ? 'area' : ORDER.some(d => site.hours?.[d]?.length) ? 'hours' : arr(site.area).length > 1 ? 'area' : site.phone ? 'phone' : '';
  if (T == 'hours') { const next = d => { for (let i = 0; i < 7; i++) { const n = DAY[(DAY.indexOf(d) + i) % 7]; if (site.hours[n]?.length) return [n, i]; } }; return `<div class="card days" data-fact="hours">${DAY.map((d, i) => { const [n, j] = next(d), parts = h.hoursText(n).split(', '); return `<div class="day" data-day="${i}"><p>${j ? dayName(n) : 'Today'}</p>${h.head(parts, 'div')}</div>`; }).join('')}</div>`; }
  if (T == 'area') return `<div class="card towns">${h.head(site.area.slice(0, 5), 'div')}</div>`;
  if (T == 'phone') { const [a, ...b] = site.phone.split(/\s|-/); return `<a class="card dial" href="${h.tel()}" data-act="call" data-fact="phone" aria-label="Call ${h.esc(site.phone)}">${h.head([a, b.join('-')], 'div')}</a>`; } return '';
};
export const go = (site, h, first = site.first, second = site.second) => { const a = h.act(first, { cls: 'btn main', icon: true }), b = h.act(second, { cls: 'btn' }); return a || b ? `<div class="go">${a}${b}</div>` : ''; };
export const hero = (site, h) => {
  const p = site.home, show = site.piece ? `<div class="show has-piece t-tint">${pieceBox(site, h)}</div>` : p.photo ? `<div class="show has-photo">${h.pic(p.photo, { eager: 1, sizes: '(min-width:900px) 45vw, 100vw' })}</div>` : (c => c ? `<div class="show has-card">${c}</div>` : '')(card(site, h));
  return `<section class="hero${show ? '' : ' alone'}"><div class="lead t-main">${h.head(p.head || [site.name], 'h1')}${p.say ? `<p class="say">${h.esc(p.say)}</p>` : ''}${go(site, h)}</div>${show}${facts(site, h)}</section>`;
};
export const title = (site, p, h) => `<section class="title t-main${p.photo ? ' has-photo' : ''}"><div class="lead">${h.head(p.head, 'h1')}${p.say ? `<p class="say">${h.esc(p.say)}</p>` : ''}</div>${p.photo ? h.pic(p.photo, { eager: 1, sizes: '(min-width:900px) 45vw, 100vw' }) : ''}</section>`;
export const footer = (site, h) => {
  const col = (t, x) => x && `<div>${t ? `<h2>${t}</h2>` : ''}${x}</div>`, hrs = week(site, h).length, soc = social(site, h);
  return `<footer class="foot t-ink" id="foot"><div class="cols">${col('', [site.phone && `<a class="tel" href="${h.tel()}" data-act="call" data-fact="phone">${h.esc(site.phone)}</a>`, site.text && site.text != site.phone && `<a href="${h.sms()}" data-act="text" data-fact="phone">Text ${h.esc(site.text)}</a>`, site.email && `<a href="${h.mail()}" data-act="email" data-fact="email">${h.esc(site.email)}</a>`, soc && `<div class="social">${soc}</div>`].filter(Boolean).join(''))}${col(site.at ? 'Find us' : 'Where we go', site.at ? `${address(site, h)}${site.spot ? `<p class="fine">${h.esc(site.spot)}</p>` : ''}` : site.area?.length ? `<p>${h.esc(site.area.join(', '))}</p>` : `<p>${h.esc(site.town)}</p>`)}${hrs ? col('Hours', hours(site, h)) : ''}${col('Pages', `<nav aria-label="Pages at the bottom">${h.pageId == 'home' ? '' : `<a href="${h.page('home')}">Home</a>`}${links(site, h)}</nav>`)}</div>
<div class="sign" aria-hidden="true">${h.head([site.name], 'div')}</div><div class="last">${[...arr(site.license), h.plain(site.full || site.name)].map(x => `<span>${h.esc(x)}</span>`).join('')}${site.credit ? `<a class="credit" href="https://joudrie.github.io/sean/" rel="noopener">Website by Sean Joudrie</a>` : ''}</div></footer>`;
};
// the bar at the bottom of a phone: up to four buttons, the most important one first
export const dock = (site, h) => { const seen = new Set(), L = [site.first, 'call', site.second, ...arr(site.do), 'directions', 'hours', 'contact'].filter(id => { const u = h.href(id); if (!u || seen.has(u) || seen.has(id) || seen.size > 7) return false; seen.add(u); seen.add(id); return true; }).slice(0, 4); return L.length ? `<nav class="dock" aria-label="Quick buttons">${L.map((id, i) => h.act(id, { cls: i ? '' : 'main', icon: true, short: 1 })).join('')}</nav>` : ''; };
export const lost = (site, h) => `<section class="title t-main lost"><div class="lead">${h.head(['Nothing', 'here'], 'h1')}<p class="say">That page moved or never was. This will get you where you’re going.</p><div class="go"><a class="btn main" href="/">Go to the front page</a>${h.act('call')}</div></div></section>`;

// ---------- the moving piece in a box ----------
// The still picture shows first and stays when there is no 3D. Its place is in units of the piece, so it sits exactly where the live one will.
export const pieceBox = (site, h, k = 0, steps = 1) => {
  const s = h.still(k);
  return `<div class="piece" data-k="${k}" data-steps="${steps}"><div class="spin" aria-hidden="true">${s ? `<img class="still" src="${h.root}${s.url}" width="${s.W}" height="${s.H}" alt="" style="--tall:${s.tall};--span:${s.span};--x:${s.x};--y:${s.y};--iw:${s.w}" fetchpriority="high" draggable="false">` : ''}</div>${site.piece.what ? `<p class="vh">${h.esc(site.piece.what)}</p>` : ''}${site.piece.hint ? `<button type="button" class="hint">${h.esc(site.piece.hint)}</button>` : ''}</div>`;
};
