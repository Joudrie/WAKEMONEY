// The quick buttons under the first screen. site.do. Two that do the same thing become one
import { same } from './lib.mjs';
const arr = x => x == null || x === '' ? [] : [].concat(x);
export default { html(site, o, h) { const A = arr(o.do || site.do).filter(a => h.href(a)).filter((a, i, L) => !L.slice(0, i).some(b => same(site, a, b, h))).slice(0, 5).map(a => h.act(a, { cls: 'tile' })); return A.length ? `<nav class="tiles n${A.length}" aria-label="Quick links">${A.join('')}</nav>` : ''; } };
