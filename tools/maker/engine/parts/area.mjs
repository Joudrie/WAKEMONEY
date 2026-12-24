// The towns they go to, and what to do when yours isn't there.
export default { html(site, o, h) {
  const A = site.area || [], id = ['call', 'text', 'email'].find(k => h.href(k)); if (!A.length) return ''; const how = { call: 'Call', text: 'Text', email: 'Email us' }[id];
  return `<ul class="towns${A.length > 12 ? ' is-many' : ''}">${A.map(t => `<li>${h.esc(t)}</li>`).join('')}</ul>${id ? `<p class="t-ask">${h.esc(o.ask || `Not on the list? ${how} and ask.`)}</p><div class="row">${h.act(id, { cls: 'btn' })}</div>` : ''}`;
} };
