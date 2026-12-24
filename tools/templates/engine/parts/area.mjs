// The towns they go to. site.area
export default { html(site, o, h) { const A = site.area || []; return A.length ? `<ul class="towns">${A.map(t => `<li>${h.esc(t)}</li>`).join('')}</ul><p class="t-ask">${h.esc(o.ask || 'Not on the list? Call and ask.')}</p><div class="row">${h.act('call', { cls: 'btn' })}</div>` : ''; } };
