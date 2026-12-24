// Shared by the parts while the site is built: prices, the list cleaned up, and what the scripts need to know.
import { DAY, NAME, dayHours } from '../client/when.js';
// A price as the owner wrote it → a list of prices. A bare number gets a dollar sign
export const prices = p => (Array.isArray(p) ? p : p == null || p === '' ? [] : [p]).map(x => typeof x == 'number' ? '$' + (x % 1 ? x.toFixed(2) : x) : String(x));
// '$1,250.50' → 1250.5, anything that isn’t one plain number → null
export const plain = p => { const m = /^\s*\$?\s*(\d{1,3}(?:,\d{3})+|\d+)(\.\d{1,2})?\s*$/.exec(p); return m ? +(m[1].replace(/,/g, '') + (m[2] || '')) : null; };
// The list with every shortcut filled in. An item can be just a name. only = names of groups, max = how many things in all
export const groups = (site, { only, max } = {}) => {
  let left = max || 1e9; const L = (site.list || []).map(g => ({ ...g, name: g.name || '', cols: g.cols?.length ? g.cols : null, items: (g.items || []).map(x => typeof x == 'string' ? { name: x } : x).filter(x => x?.name).map(x => ({ ...x, p: prices(x.price) })) }));
  if (only) for (const n of only) if (!L.some(g => g.name == n)) throw Error(`list: there is no group called “${n}”. There is: ${L.map(g => g.name).join(', ')}.`);
  return L.filter(g => (!only || only.includes(g.name)) && (g.items.length || g.note)).map(g => { const items = g.items.slice(0, left); left -= items.length; return { ...g, items, cut: g.items.length - items.length }; }).filter(g => g.items.length || (!max && g.note));
};
export const slug = s => String(s).toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'x';
export const guess = (x, words, h) => x?.guess ? ` data-guess="${h.esc(words)}"` : '';
export const sr = s => `<span class="sr">${s}</span>`;
export const and = (L, w = 'and') => L.length < 2 ? L.join('') : `${L.slice(0, -1).join(', ')} ${w} ${L.at(-1)}`;
// The size a picture really is, read from the finished <img>
export const size = img => { const g = k => +(new RegExp(`\\s${k}="(\\d+)"`).exec(img) || [])[1] || 0; return [g('width') || 4, g('height') || 3]; };
// What the scripts need to reach the shop, and to know when it’s open
export const reach = site => ({ name: site.name, call: site.phone || '', text: site.text || '', email: site.email || '' });
export const clock = site => ({ hours: site.hours || {}, holidays: site.holidays || [] });
// A link to the page that has all of it, for a short version on another page. '' when there isn't one
export const whole = (h, id, label) => { const u = h.href(id); return u && u[0] != '#' && !/^(https?|tel|sms|mailto):/.test(u) ? `<p class="more">${h.act(id, { cls: 'btn', label })}</p>` : ''; };
// The spot of every group on the page with the whole list, and a link to one of them. '' when no group has that name
export const spots = L => { const n = {}; return L.map(g => { const s = 'l-' + (g.name.toLowerCase().replace(/\W+/g, '-') || 'x'); n[s] = (n[s] || 0) + 1; return n[s] > 1 ? `${s}-${n[s]}` : s; }); };
export const spot = (site, h, name) => { const L = groups(site), i = L.findIndex(g => g.name && g.name == name), u = h.href(h.kind?.list || 'services'); return i < 0 || !u ? '' : u.split('#')[0] + '#' + spots(L)[i]; };
// Lines that each go somewhere, with an arrow: [{ name, say, to }]. to = a group of the list, a page, a button of the site, or 'page#spot'. A page that has the list, and a group with this name: straight to that group
export const lines = (site, h, L) => {
  const list = (h.href(h.kind?.list || 'services') || '').split('#')[0], find = x => { const [p, s] = String(x.to).split('#'), u = s ? h.page(p) && `${h.page(p).split('#')[0]}#${s}` : spot(site, h, x.to) || h.page(p) || h.href(p); if (!u) throw Error(`“${x.to}” isn’t a group of the list, a page or a button.`); return !s && u.split('#')[0] == list && spot(site, h, x.name) || u; };
  return `<ul class="goes">${L.map(x => { const u = x.to && find(x), T = u ? 'a' : 'div'; return `<li><${T}${u ? ` href="${h.esc(u)}"` : ''}><span class="g-t">${h.esc(x.name)}</span>${x.say ? `<span class="g-s">${h.esc(x.say)}</span>` : ''}${u ? h.icon('arrow-right') : ''}</${T}></li>`; }).join('')}</ul>`;
};
// The week, days with the same hours together, days nobody told us about too: [{ days, name, spans, appt }]. spans: null = we don't know, appt = by appointment
export const week = site => { const R = []; for (const i of [1, 2, 3, 4, 5, 6, 0]) { const { spans, appt } = dayHours({ hours: site.hours }, `2026-02-0${i + 1}`), k = JSON.stringify([spans, appt]), l = R.at(-1); if (l && l.k == k) l.D.push(i); else R.push({ k, spans, appt, D: [i] }); } return R.map(r => ({ days: r.D.map(i => DAY[i]), name: r.D.length == 7 ? 'Every day' : r.D.length == 1 ? NAME[r.D[0]] : `${NAME[r.D[0]]} ${r.D.length == 2 ? 'and' : 'to'} ${NAME[r.D.at(-1)]}`, spans: r.spans, appt: r.appt })); };
// What to say where the hours would be, for a place that only gave a note: 'By appointment', or the note when it’s short. '' when there are hours, or nothing to say
export const noHours = site => { const n = String(site.hoursNote || '').trim(); return !n || DAY.some(d => site.hours?.[d]) ? '' : /appointment/i.test(n) ? 'By appointment' : n.length < 27 ? n.replace(/\.$/, '') : ''; };
// What a button to a number says: whose number it is. 'Call Northgate Towing'
export const callWho = (site, n) => { const d = x => String(x).replace(/\D/g, '').slice(-10), w = [].concat(site.phones || []).find(x => x?.label && d(x.number) == d(n))?.label; return !w ? `Call ${n}` : /^(call|text)\b|\?$/i.test(w) ? w : `Call ${w}`; };
// The parts on the page that's being made
export const onPage = (h, site, part) => { if (h.on) return h.on(part); const id = h.here?.() ?? h.pageId, p = id == 'home' ? site.home : h.pages?.find(p => p.id == id) || site.pages?.find(p => p.id == id); return (p?.parts || []).some(x => (Array.isArray(x) ? x[0] : x) == part); };
