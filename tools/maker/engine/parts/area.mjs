// The towns they go to, in large lettering.
export default { html: (site, o, h) => site.area?.length ? `<ul class="p-area-towns${site.area.length > 12 ? ' is-many' : ''}">${site.area.map(t => `<li>${h.esc(t)}</li>`).join('')}</ul>` : '' };
