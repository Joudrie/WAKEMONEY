// Forms and files to download, with how big each one is.
export default { html(site, o, h) {
  const L = (site.docs || []).filter(d => d?.file); if (!L.length) return ''; const big = b => b < 1e6 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1048576).toFixed(1)} MB`;
  return `<ul class="p-docs-all">${L.map(d => `<li><a class="p-docs-one" href="${h.esc(h.file(d.file))}" download="${h.esc(d.file.split('/').pop())}">${h.icon('download')}<span class="p-docs-name">${h.esc(d.name || d.file)}</span><span class="p-docs-size" data-live>${h.esc(d.file.split('.').pop().toUpperCase())}, ${big(h.bytes(d.file))}</span></a></li>`).join('')}</ul>`;
} };
