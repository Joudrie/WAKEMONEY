// The moving thing in a box of its own. With beats it stays in view while the words go by and it does something for each.   { k: 0, beats: [[['Dents', 'out'], 'One or two sentences.', 'services'], …] }
import { pieceBox } from '../frame.mjs';
export default { html(site, o, h) {
  if (!site.piece) return ''; const B = o.beats || []; if (!B.length) return `<div class="one">${pieceBox(site, h, o.k ?? 1)}</div>`;
  return `<div class="beats" style="--n:${B.length}">${pieceBox(site, h, 1, B.length)}<div class="beat-list">${B.map(([L, say, act]) => `<div class="beat">${h.head(L, 'h3')}<p>${h.esc(say)}</p>${act ? h.act(act, { cls: 'btn' }) : ''}</div>`).join('')}</div></div>`;
} };
