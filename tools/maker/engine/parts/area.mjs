// The towns they go to, and what they only do in some of them. ask: the owner's words about a town that isn't there. They go under it, with a button to call or text
import { onlys, once } from './lib.mjs';
export default { prep: once, html(site, o, h) {
  const A = site.area || [], id = o.ask && ['call', 'text', 'email'].find(k => h.href(k)); if (!A.length) return '';
  return `<ul class="towns${A.length > 12 ? ' is-many' : ''}">${A.map(t => `<li>${h.esc(t)}</li>`).join('')}</ul>${onlys(site).map(([n, w]) => `<p class="t-only"><b>${h.esc(n)}:</b> ${h.esc(w)}</p>`).join('')}${o.ask ? `<p class="t-ask">${h.esc(o.ask)}</p>${id ? `<div class="row">${h.act(id, { cls: 'btn' })}</div>` : ''}` : ''}`;
} };
