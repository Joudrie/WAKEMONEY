// Short facts, or numbered steps, each with a title: why this shop, what to do after a crash. items: ['A fact', { name, say, act, tel, words, url, label }]. steps: 1 = numbered. to: the whole line goes there ('page', 'page#spot', or a group of the list). more: ['page id', 'words on the button']
import { askLink } from './send.mjs';
import { lines, callWho, me } from './lib.mjs';
export default { html(site, o, h) {
  const L = (o.items || []).map(x => typeof x == 'string' ? { name: x } : x).filter(x => x?.name); if (!L.length) return ''; const more = o.more ? `<p class="more">${h.act(o.more[0], { cls: 'btn', label: o.more[1] })}</p>` : ''; if (L.some(x => x.to)) return lines(site, h, L) + more; const T = o.steps ? 'ol' : 'ul', titled = [].concat(o.head || []).length, H = titled ? 'h3' : 'h2';
  // act: a button of the site, tel: another number, words: a text or email that starts like this, url: any page
  const go = x => x.tel ? `<a class="btn" href="${h.tel(x.tel)}" data-fact="phone">${h.icon('phone')}<span>${h.esc(x.label || callWho(site, x.tel))}</span></a>` : x.words ? askLink(site, h, { label: h.esc(x.label || me(site, 'Ask us')), words: x.words, subject: x.name }) : x.url ? `<a class="btn" href="${h.esc(x.url)}"${/^https?:/.test(x.url) ? ' target="_blank" rel="noopener"' : ''}>${h.esc(x.label || x.name)}</a>` : x.act ? h.act(x.act, { cls: 'btn', label: x.label }) : '';
  return `<${T} class="facts n${Math.min(L.length, 9)}${o.steps ? ' steps' : ''}">${L.map(x => `<li><${H} class="f-t">${h.esc(x.name)}</${H}>${x.say ? `<p>${h.esc(x.say)}</p>` : ''}${go(x)}</li>`).join('')}</${T}>${more}`;
} };
