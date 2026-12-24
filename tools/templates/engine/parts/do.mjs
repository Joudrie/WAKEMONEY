// The quick buttons under the first screen. site.do
export default { html(site, o, h) { const A = (o.do || site.do || []).map(a => h.act(a, { cls: 'tile' })).filter(Boolean); return A.length ? `<nav class="tiles n${A.length}" aria-label="Quick links">${A.join('')}</nav>` : ''; } };
