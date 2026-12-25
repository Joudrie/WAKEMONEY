// Who they are, in the owner's words. site.about { text: ['paragraph', …], photo, caption, sign }. max: 2 with more: 'More about us' makes a short one. A button of its own: act, words, tel or url, with label
import { whole, once, size, soft, dots, tell } from './lib.mjs';
import { goes } from './send.mjs';
const arr = x => x == null || x === '' ? [] : [].concat(x);
export default { prep: once, html(site, o, h) {
  const a = { ...site.about, ...o }, all = arr(a.text), go = goes(site, h, a); if (!all.length) return ''; const to = x => /href="([^"]*)"/.exec(x)?.[1], cut = o.max && all.length > o.max, long = (h.pages || []).filter(p => p.id != h.here?.() && p.parts?.some(x => { const [k, q] = [].concat(x); return k == 'about' && !q?.max && !q?.text; })), at = long.some(p => p.id == 'about') ? 'about' : long[0]?.id || 'about', rest = cut || o.more ? whole(h, at, o.more || 'More about us') : '', more = go && to(go) == to(rest) ? '' : rest, T = cut && whole(h, at, 'x') ? all.slice(0, o.max) : all; if (cut && T == all) tell(`about: “max”: ${o.max} does nothing here, because no other page has the whole story. Give one the section ["about", {}].`);
  const img = a.photo ? h.pic(a.photo, { sizes: 'auto, (min-width: 900px) 45vw, 100vw' }) : '', w = img ? size(img)[0] : 0, small = img && (w < 640 || soft(site, a.photo));
  return `<div class="who${img ? '' : ' nopic'}${small ? ' is-small' : ''}"${small ? ` style="--px:${dots(site, a.photo, w)}px"` : ''}>${img ? `<figure>${img}${a.caption ? `<figcaption>${h.esc(a.caption)}</figcaption>` : ''}</figure>` : ''}<div class="words">${T.map(p => `<p>${h.esc(p)}</p>`).join('')}${a.sign ? `<p class="sign">${h.esc(a.sign)}</p>` : ''}${go ? `<div class="row">${go}</div>` : ''}${more}</div></div>`;
} };
