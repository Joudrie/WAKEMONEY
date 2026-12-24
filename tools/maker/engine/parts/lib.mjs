// Shared by the parts while the site is built: prices, the list cleaned up, and what the scripts need to know.
export { wide, word } from './widths.mjs';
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
export const vh = s => `<span class="vh">${s}</span>`;
export const and = (L, w = 'and') => L.length < 2 ? L.join('') : `${L.slice(0, -1).join(', ')} ${w} ${L.at(-1)}`;
// The size a picture really is, read from the finished <img>
export const size = img => { const g = k => +(new RegExp(`\\s${k}="(\\d+)"`).exec(img) || [])[1] || 0; return [g('width') || 4, g('height') || 3]; };
// What the scripts need to reach the shop, and to know when it’s open
export const reach = site => ({ name: site.name, call: site.phone || '', text: site.text || '', email: site.email || '' });
export const clock = site => ({ hours: site.hours || {}, holidays: site.holidays || [] });
// A link to the page that has all of it, for a short version on another page. '' when there isn’t one
export const whole = (h, ids, label) => { for (const id of ids) { const u = h.href(id); if (u && u[0] != '#' && !/^(https?|tel|sms|mailto):/.test(u)) return `<p class="see-all">${h.act(id, { cls: 'btn', label: label[id] || label })}</p>`; } return ''; };
