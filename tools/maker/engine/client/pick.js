// Tap a size, see its price. Every card stays in the same place, so nothing under it moves
export default (el, data, t) => {
  const B = t.$$('.z-one', el), C = t.$$('.z-card', el), box = t.$('.z', el); if (!box || !B.length) return;
  const pick = i => { B.forEach((b, k) => b.setAttribute('aria-pressed', k == i)); C.forEach((c, k) => { c.classList.toggle('on', k == i); c.inert = k != i; }); };
  B.forEach((b, i) => b.addEventListener('click', () => { pick(i); const r = C[i].getBoundingClientRect(), end = innerHeight - 84; if (r.bottom > end) scrollBy({ top: Math.min(r.bottom - end, B[0].getBoundingClientRect().top - 70), behavior: t.still ? 'instant' : 'smooth' }); }));
  box.classList.add('is-on'); pick(0);
};
