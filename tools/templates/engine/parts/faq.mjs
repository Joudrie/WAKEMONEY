// Questions people call about. site.faq
export default { html(site, o, h) { const F = (site.faq || []).slice(0, o.max || 99); return F.length ? `<div class="qs">${F.map(([q, a]) => `<details name="faq"><summary>${h.esc(q)}</summary><p>${h.esc(a)}</p></details>`).join('')}</div>` : ''; } };
