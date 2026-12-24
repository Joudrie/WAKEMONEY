// Forms to download. site.docs [{ name, file or url, say }]
export default { html(site, o, h) { const D = site.docs || []; return D.length ? `<ul class="docs">${D.map(d => `<li><a href="${h.esc(d.url || 'files/' + d.file)}"${d.url ? '' : ' download'}>${h.icon('file-text')}<span><b>${h.esc(d.name)}</b>${d.say ? `<br>${h.esc(d.say)}` : ''}</span></a></li>`).join('')}</ul>` : ''; } };
