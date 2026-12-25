// The towns they go to, and what they only do in some of them. ask: the owner's words about a town that isn't there. They go under it, with a button to call or text
import { onlys, once } from './lib.mjs';
import { lead } from './hours.mjs';
// The same button right under it in a note is enough
const next = (site, h) => { const id = h.here?.() ?? 'home', L = (id == 'home' ? site.home : h.pages?.find(p => p.id == id))?.parts || [], i = L.findIndex(p => (p[0] || p) == 'area'); return ['note', 'hours', 'quote', 'book', 'find'].includes([].concat(L[i + 1] || '')[0]); };
export default { prep: once, html(site, o, h) {
  const A = site.area || [], go = !o.ask && !next(site, h) && lead(site, h), id = o.ask && ['call', 'text', 'email'].find(k => h.href(k)); if (!A.length) return '';
  return `<ul class="towns${A.length > 12 ? ' is-many' : ''}">${A.map(t => `<li>${h.esc(String(t).replace(/^[a-z]/, c => c.toUpperCase()))}</li>`).join('')}</ul>${onlys(site).map(([n, w]) => `<p class="t-only"><b>${h.esc(n)}:</b> ${h.esc(w)}</p>`).join('')}${o.ask ? `<p class="t-ask">${h.esc(o.ask)}</p>${id ? `<div class="row">${h.act(id, { cls: 'btn' })}</div>` : ''}` : ''}${go ? `<div class="row t-go">${go}</div>` : ''}`;
} };
