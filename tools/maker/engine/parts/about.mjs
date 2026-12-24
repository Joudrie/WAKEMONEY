// Who they are, in the owner's words. site.about { text: ['paragraph', …], photo, caption, sign }. max: 2 with more: 'More about us' makes a short one
import { whole, once } from './lib.mjs';
const arr = x => x == null || x === '' ? [] : [].concat(x);
export default { prep: once, html(site, o, h) {
  const a = { ...site.about, ...o }, all = arr(a.text); if (!all.length) return ''; const more = o.max && all.length > o.max || o.more ? whole(h, 'about', o.more || 'More about us') : '', T = more && o.max ? all.slice(0, o.max) : all;
  return `<div class="who${a.photo ? '' : ' nopic'}">${a.photo ? `<figure>${h.pic(a.photo, { sizes: 'auto, (min-width: 900px) 45vw, 100vw' })}${a.caption ? `<figcaption>${h.esc(a.caption)}</figcaption>` : ''}</figure>` : ''}<div class="words">${T.map(p => `<p>${h.esc(p)}</p>`).join('')}${a.sign ? `<p class="sign">${h.esc(a.sign)}</p>` : ''}${more}</div></div>`;
} };
