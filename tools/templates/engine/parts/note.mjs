// One big sentence and one button, to end a page. { say, act }
export default { html(site, o, h) { const a = h.act(o.act || site.first, { cls: 'btn main' }); return o.line || a ? `${o.line ? `<p class="big">${h.esc(o.line)}</p>` : ''}<div class="row">${a}${site.second && site.second != (o.act || site.first) ? h.act(site.second, { cls: 'btn' }) : ''}</div>` : ''; } };
