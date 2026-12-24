// Photos of the work. Tap one to see it big and swipe through them. site.photos
export default { js: 1,
  html(site, o, h) {
    let P = (site.photos || []).filter(p => !p.hide); if (o.only) P = P.filter(p => o.only.includes(p.file) || p.in?.some(x => o.only.includes(x))); const all = P.length; if (o.max) P = P.slice(0, o.max); if (!P.length) return '';
    return `<div class="shots n${Math.min(P.length, 9)}">${P.map((p, i) => `<figure class="shot s${i + 1} ${h.shape(p.file)}"><button type="button" data-big="${i}">${h.pic(p.file, { alt: p.alt || h.alt(p.file) || p.say || `Photo from ${site.name}`, sizes: i ? '(min-width: 900px) 33vw, 70vw' : '(min-width: 900px) 50vw, 100vw' })}</button>${p.say ? `<figcaption>${h.esc(p.say)}</figcaption>` : ''}</figure>`).join('')}</div>${all > P.length ? `<p class="more">${h.act('photos', { cls: 'btn', label: 'More photos' })}</p>` : ''}`;
  } };
