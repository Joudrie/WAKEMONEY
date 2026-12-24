// Menu, prices or services. site.list
export default {
  html(site, o, h) {
    let L = site.list || []; if (o.only) L = L.filter(g => o.only.includes(g.name)); let left = o.max || 1e9, cut = o.only && L.length < site.list.length;
    const G = L.map(g => { const items = g.items.slice(0, left); left -= items.length; if (items.length < g.items.length) cut = 1; return items.length ? { ...g, items } : null; }).filter(Boolean); if (!G.length) return ''; if (G.length < L.length) cut = 1;
    const slug = s => 'l-' + s.toLowerCase().replace(/\W+/g, '-'), full = !o.max && !o.only, price = p => (Array.isArray(p) ? p : [p]).filter(x => x != null && x !== '').map((x, i) => `<b class="i-price" data-fact="price">${h.esc(x)}</b>`).join('');
    const jump = full && G.length > 3 ? `<nav class="jump" aria-label="Jump to">${G.map(g => `<a href="#${slug(g.name)}">${h.esc(g.name)}</a>`).join('')}</nav>` : '';
    return `${jump}<div class="groups n${Math.min(G.length, 4)}">${G.map(g => `<div class="group${g.items.some(i => i.photo) ? ' pics' : ''}" id="${full ? slug(g.name) : h.uid()}"><div class="g-top"><h3>${h.esc(g.name)}</h3>${g.cols?.length ? `<span class="g-cols">${g.cols.map(c => `<i>${h.esc(c)}</i>`).join('')}</span>` : ''}${g.note ? `<p class="g-note">${h.esc(g.note)}</p>` : ''}</div><ul class="items">${g.items.map(i => `<li class="item${i.photo ? ' has-pic' : ''}"${g.guess || i.guess ? ' data-guess' : ''}>${i.photo ? h.pic(i.photo, { cls: 'i-pic', sizes: '(min-width: 900px) 300px, 45vw' }) : ''}<span class="i-name">${h.esc(i.name)}</span><span class="i-dots" aria-hidden="true"></span><span class="i-prices">${price(i.price)}</span>${i.note ? `<span class="i-note">${h.esc(i.note)}</span>` : ''}</li>`).join('')}</ul></div>`).join('')}</div>${site.listAsOf && full ? `<p class="asof">${h.esc(site.listAsOf)}</p>` : ''}${cut ? `<p class="more">${h.act(h.kind.list, { cls: 'btn', label: o.more || `The whole ${h.kind.list == 'menu' ? 'menu' : 'list'}` })}</p>` : ''}`;
  }
};
