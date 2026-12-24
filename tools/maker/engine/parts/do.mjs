// The other quick buttons, equal tiles: an icon, the word, and one line of real facts. What the bar on the phone already has is left out there.
import { inDock } from '../frame.mjs';
const arr = x => x == null || x === '' ? [] : [].concat(x);
export default { html(site, o, h) {
  const used = new Set([site.first, site.second].map(h.href)), L = arr(o.do || site.do).filter(id => { const u = h.href(id); if (!u || used.has(u)) return false; used.add(u); return true; }).slice(0, 4), dock = inDock(site, h), left = L.filter(id => !dock.includes(id)).length;
  return L.length > 1 ? `<div class="do n${L.length} m${left}">${L.map(id => { const hint = h.hint(id); return h.act(id, { cls: dock.includes(id) ? 'in-dock' : '', icon: true, raw: `<span class="two"><b>${h.esc(h.say(id))}</b>${hint ? `<span>${h.esc(hint)}</span>` : ''}</span>` }); }).join('')}</div>` : '';
} };
