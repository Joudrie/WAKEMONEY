// Photos: open them big, and sort them by kind.
import { show } from './viewer.js';
export default (el, data, t) => {
  const { $, $$ } = t, all = $$('.shot,.mini', el), chips = $$('.picks .chip', el);
  el.addEventListener('click', e => { const b = e.target.closest('[data-big]'); if (!b) return; const L = $$('[data-big]', el).filter(b => !b.closest('[hidden]')); show(L.map(b => { const m = $('img', b); return { src: m.currentSrc || m.src, srcset: m.getAttribute('srcset'), alt: m.alt, w: +m.getAttribute('width'), say: $('figcaption', b.parentNode)?.textContent }; }), L.indexOf(b), t); });
  chips.forEach(c => c.addEventListener('click', () => { chips.forEach(x => x.setAttribute('aria-pressed', x == c)); all.forEach(f => { f.hidden = !!c.dataset.in && !f.dataset.in.split(' ').includes(c.dataset.in); }); }));
  $('[data-all]', el)?.addEventListener('click', e => { const L = all.filter(f => 'late' in f.dataset); L.forEach(f => { f.hidden = false; }); e.target.closest('.more').remove(); $('button', L[0]).focus({ preventScroll: true }); });
};
