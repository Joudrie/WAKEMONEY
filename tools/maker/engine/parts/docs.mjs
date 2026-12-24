// Forms and files to download, with how big each one is. site.docs [{ name, file or url, say }]
import { once } from './lib.mjs';
const big = b => b < 1e6 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1048576).toFixed(1)} MB`;
export default { prep: once, html(site, o, h) {
  const D = (site.docs || []).filter(d => d?.file || /^https?:/.test(d?.url || '')); if (!D.length) return '';
  return `<ul class="docs">${D.map(d => { const f = !d.url && d.file; return `<li><a href="${h.esc(f ? h.file(f) : d.url)}"${f ? ` download="${h.esc(f.split('/').pop())}"` : ' target="_blank" rel="noopener"'}>${h.icon('file-text')}<span><b>${h.esc(d.name || f)}</b>${d.say ? `<br>${h.esc(d.say)}` : ''}${f ? `<br><i class="d-size" data-live>${h.esc(f.split('.').pop().toUpperCase())}, ${big(h.bytes(f))}</i>` : ''}</span></a></li>`; }).join('')}</ul>`;
} };
