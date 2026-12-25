// One thing by itself: a photo next to its headline, a price, a few words and one button. { photo, caption, price: '$60 a storm', text: 'words' or ['paragraph', …], and for the button act, words, tel or url with label (goes in send.mjs) }. flip: 1 or 0 = the photo on the right or the left, left out they take turns. Works without a photo too
import { goes } from './send.mjs';
import { size, once, soft, dots } from './lib.mjs';
const arr = x => x == null || x === '' ? [] : [].concat(x), turn = new WeakMap(), PRICE = /^((?:(?:from|about|up to|starts? at) )?\$[\d,.]*\d(?:\s*(?:–|-|to)\s*\$?[\d,.]*\d)?\+?)[\s,]*(.*)$/i;
export const money = p => { const [a, b] = arr(p).map(String), m = b == null && PRICE.exec(a || ''); return m ? [m[1], m[2]] : [a, b || '']; };
export default { prep: once, html(site, o, h) {
  const T = arr(o.text), [a, b] = arr(o.price).length ? money(o.price) : ['', ''], go = goes(site, h, { ...o, name: arr(o.head).join(' ') }, 'btn main'); if (!T.length && !a && !o.photo && (!go || !arr(o.head).length)) return '';
  const img = o.photo ? h.pic(o.photo, { sizes: 'auto, (min-width: 900px) 48vw, 100vw' }) : '', [w, q] = img ? size(img) : [0, 1], n = img ? (turn.get(h) || 0) + 1 : 0; if (img) turn.set(h, n);
  const small = img && (w < 640 || soft(site, o.photo));
  return `<div class="feat${img ? '' : ' no-pic'}${small ? ' is-small' : ''}${img && (o.flip ?? n % 2 == 0) ? ' flip' : ''}"${img ? ` style="--pr:${(w / q).toFixed(3)};--px:${dots(site, o.photo, w)}px"` : ''}>${img ? `<figure>${img}${o.caption ? `<figcaption>${h.esc(o.caption)}</figcaption>` : ''}</figure>` : ''}<div class="f-words">${a ? `<p class="f-price${/\d/.test(a) || a.length < 9 ? '' : ' is-words'}"><b data-fact="price">${h.esc(a)}</b>${b ? ` <span>${h.esc(b)}</span>` : ''}</p>` : ''}${T.map(t => `<p>${h.esc(t)}</p>`).join('')}${go ? `<div class="row">${go}</div>` : ''}</div></div>`;
} };
