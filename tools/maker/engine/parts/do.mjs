// The quick buttons under the first screen. site.do. Two that go to the same place become one
const arr = x => x == null || x === '' ? [] : [].concat(x);
export default { html(site, o, h) { const used = new Set(), A = arr(o.do || site.do).filter(a => { const u = h.href(a); return u && !used.has(u) && used.add(u); }).slice(0, 5).map(a => h.act(a, { cls: 'tile' })); return A.length ? `<nav class="tiles n${A.length}" aria-label="Quick links">${A.join('')}</nav>` : ''; } };
