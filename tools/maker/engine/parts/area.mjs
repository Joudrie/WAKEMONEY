// The towns they go to. ask: the owner's words about a town that isn't there. They go under it, with a button to call or text
export default { html(site, o, h) {
  const A = site.area || [], id = o.ask && ['call', 'text', 'email'].find(k => h.href(k)); if (!A.length) return '';
  return `<ul class="towns${A.length > 12 ? ' is-many' : ''}">${A.map(t => `<li>${h.esc(t)}</li>`).join('')}</ul>${o.ask ? `<p class="t-ask">${h.esc(o.ask)}</p>${id ? `<div class="row">${h.act(id, { cls: 'btn' })}</div>` : ''}` : ''}`;
} };
