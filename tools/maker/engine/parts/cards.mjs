// The list as cards with a picture, ["list", { cards: 1, only: ["What I do"] }]: drawings or photos, big ones first. Names, notes, prices and pictures come from site.list. Used by list.mjs, looks in list.css
import { size, soft, dots, tell } from './lib.mjs';
import { jobLink } from './send.mjs';
// How many next to each other on a computer, row by row: never one left over, and never only three alike
export const rows = n => n < 3 ? [n] : n == 3 ? [1, 2] : n == 4 ? [2, 2] : n == 6 ? [1, 2, 3] : n == 9 ? [1, 2, 3, 3] : n % 3 == 0 ? [1, 2, ...Array(n / 3 - 1).fill(3)] : n % 3 == 1 ? [2, 2, ...Array((n - 4) / 3).fill(3)] : [2, ...Array((n - 2) / 3).fill(3)];
const VIEW = { 1: '(min-width: 900px) 48vw, 42vw', 2: '(min-width: 900px) 48vw, 42vw', 3: '(min-width: 900px) 32vw, 42vw' };
export const cards = (site, L, h, price) => {
  const all = L.flatMap(g => g.items); if (!all.some(x => x.photo)) { tell('list: cards: 1 needs a picture on the items ("photo"). There’s none, so it’s the plain list.'); return ''; }
  const many = L.filter(g => g.name).length > 1, bare = all.filter(x => !x.photo); if (bare.length) tell(`list: no picture on ${bare.map(x => x.name).join(', ')}, so that card is only words.`);
  return L.map(g => { const R = rows(g.items.length).flatMap(k => Array(k).fill(k)); return `${many && g.name ? `<h3 class="k-top" id="${g.id}">${h.esc(g.name)}</h3>` : ''}<ul class="cards">${g.items.map((x, i) => {
    const img = x.photo ? h.pic(x.photo, { sizes: 'auto, ' + VIEW[R[i]] }) : '', w = img ? size(img)[0] : 0, drawn = /^(a )?drawing\b/i.test((site.photos || []).find(p => p?.file == x.photo)?.alt || ''), small = img && !drawn && (w < 640 || soft(site, x.photo)), H = many ? 'h4' : 'h3', to = jobLink(site, h, x);
    return `<li class="item-k w${R[i]}${img ? '' : ' no-pic'}${small ? ' is-small' : ''}${to ? ' is-to' : ''}"${small ? ` style="--px:${dots(site, x.photo, w)}px"` : ''}>${img ? `<figure class="k-pic">${img}</figure>` : ''}<div class="k-in"><${H} class="i-name">${to || h.esc(x.name)}</${H}>${x.note ? `<p class="k-note">${h.esc(x.note)}</p>` : ''}${x.p.length ? `<p class="k-price">${x.p.map((p, k) => !p ? '' : x.p.length > 1 && g.cols?.[k] ? `<span>${h.esc(g.cols[k])} <b class="i-price" data-fact="price">${h.esc(p)}</b></span>` : `<span><b class="i-price" data-fact="price">${h.esc(p)}</b></span>`).join('')}</p>` : ''}</div></li>`; }).join('')}</ul>`; }).join('');
};
