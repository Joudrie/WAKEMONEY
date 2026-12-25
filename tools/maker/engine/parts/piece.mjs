// The moving thing in a box of its own. With beats it stays in view while the words go by and it does something for each.   { k: 0, beats: [[['Dents', 'out'], 'One or two sentences.', 'services'], …] }
export default { html(site, o, h) {
  if (!h.wants('moving') || !site.piece) return ''; const B = o.beats || []; if (!B.length) return `<div class="one">${h.piece({ k: o.k ?? 1 })}</div>`;
  return `<div class="beats">${h.piece({ k: 1, steps: B.length })}<div class="beat-list">${B.map(([L, say, act]) => `<div class="beat">${h.head(L, 'h3')}<p>${h.esc(say)}</p>${act ? h.act(act) : ''}</div>`).join('')}</div></div>`;
} };
