// What they don't do or take, said kindly before anybody calls. site.declines: a list, or { items, text }. An item is a name, or { name, note }. text: '' leaves the sentence out. act: a button under it
import { me, once } from './lib.mjs';
const HEAD = ['What we don’t do'];
export default { prep: once, head: HEAD, html(site, o, h) {
  if (o.head == HEAD) o.head = [me(site, HEAD[0])];
  const d = Array.isArray(site.declines) ? { items: site.declines } : site.declines || {}, L = (o.items || d.items || []).map(x => typeof x == 'string' ? { name: x } : x).filter(x => x?.name), text = o.text ?? d.text ?? 'If it’s one of these, please look for somebody who does that work.'; if (!L.length) return '';
  return `<ul class="items nots n${Math.min(L.length, 9)}">${L.map(x => `<li class="item"><span class="i-name">${h.icon('x')}<span>${h.esc(x.name)}${x.note ? `<span class="i-note">${h.esc(x.note)}</span>` : ''}</span></span></li>`).join('')}</ul>${text ? `<p class="no-say">${h.esc(text)}</p>` : ''}${o.act ? `<p class="more">${h.act(o.act, { cls: 'btn', label: o.label })}</p>` : ''}`;
} };
