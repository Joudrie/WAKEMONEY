// The other quick buttons, one row of plain cells: an icon, what it is, and where it goes.
const arr = x => x == null || x === '' ? [] : [].concat(x);
export default { html(site, o, h) {
  const used = new Set([site.first, site.second].map(h.href)), L = arr(o.do || site.do).filter(id => { const u = h.href(id); if (!u || used.has(u)) return false; used.add(u); return true; });
  return L.length > 1 ? `<div class="do n${L.length}">${L.map(id => h.act(id, { cls: '', icon: true })).join('')}</div>` : '';
} };
