// Short facts, or numbered steps, each with a title: why this shop, what to do after a crash. items: ['A fact', { name, say, act, tel, words, url, label }]. steps: 1 = numbered. to: the whole line goes there ('page', 'page#spot', or a group of the list). more: ['page id', 'words on the button']
import { goes } from './send.mjs';
import { lines } from './lib.mjs';
export default { html(site, o, h) {
  const L = (o.items || []).map(x => typeof x == 'string' ? { name: x } : x).filter(x => x?.name); if (!L.length) return ''; const more = o.more ? `<p class="more">${h.act(o.more[0], { cls: 'btn', label: o.more[1] })}</p>` : ''; if (L.some(x => x.to)) return lines(site, h, L) + more; const T = o.steps ? 'ol' : 'ul', titled = [].concat(o.head || []).length, H = titled ? 'h3' : 'h2';
  return `<${T} class="facts n${Math.min(L.length, 9)}${o.steps ? ' steps' : ''}">${L.map(x => `<li><${H} class="f-t">${h.esc(x.name)}</${H}>${x.say ? `<p>${h.esc(x.say)}</p>` : ''}${goes(site, h, x)}</li>`).join('')}</${T}>${more}`;
} };
