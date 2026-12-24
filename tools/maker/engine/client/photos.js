// Photos: open big, sort by kind, push the strip, turn the ring.
import { viewer } from './viewer.js';
export default (el, data, t) => {
  const { $, $$, still } = t, ul = $('.p-photos-all', el), all = $$('.p-photos-one', ul), on = () => all.filter(l => !l.hidden); let far = 0;
  ul.addEventListener('click', e => { if (far > 8) { e.stopPropagation(); e.preventDefault(); far = 0; } }, true);
  viewer(ul, () => on().map(l => $('button', l)), b => $('.p-photos-say', b.parentNode)?.textContent);
  $('[data-all]', el)?.addEventListener('click', e => { const L = all.filter(l => 'late' in l.dataset); L.forEach(l => { l.hidden = false; }); e.target.closest('.see-all').remove(); $('button', L[0]).focus({ preventScroll: true }); });
  const chips = $$('.p-photos-in .chip', el); chips.forEach(c => c.addEventListener('click', () => { chips.forEach(x => x.setAttribute('aria-pressed', x == c)); const k = c.dataset.in; all.forEach(l => { l.hidden = !!k && !l.dataset.in.split(' ').includes(k); }); if (ul.classList.contains('is-strip')) ul.scrollTo({ left: 0, behavior: 'instant' }); }));
  const go = $$('[data-go]', el), mouse = f => ul.addEventListener('pointerdown', e => { if (e.button || e.pointerType != 'mouse' && !f.touch) return; let x = e.clientX; far = 0; const mv = e => { const d = e.clientX - x; x = e.clientX; far += Math.abs(d); f(d); }, up = () => { removeEventListener('pointermove', mv); f.end?.(); }; addEventListener('pointermove', mv); addEventListener('pointerup', up, { once: true }); addEventListener('pointercancel', up, { once: true }); });
  if (ul.classList.contains('is-strip')) {
    const ends = () => { const m = ul.scrollWidth - ul.clientWidth; go[0].disabled = ul.scrollLeft < 4; go[1].disabled = ul.scrollLeft > m - 4; }, move = d => { ul.classList.add('is-held'); ul.scrollLeft -= d; }; move.end = () => ul.classList.remove('is-held'); mouse(move);
    go.forEach(b => b.addEventListener('click', () => ul.scrollBy({ left: +b.dataset.go * ul.clientWidth * .75, behavior: still ? 'instant' : 'smooth' }))); ul.addEventListener('scroll', ends, { passive: true }); addEventListener('resize', ends); addEventListener('load', ends); ends();
  }
  if (ul.classList.contains('is-ring')) {
    // Fewer than 9 photos go around twice, so the ring always looks full. The second round is only for the eye
    const real = all.length, F = [...all]; if (real < 9) all.forEach(l => { const c = l.cloneNode(true); c.setAttribute('aria-hidden', 'true'); ul.append(c); F.push(c); }); const n = F.length, gap = 360 / n; F.forEach((l, i) => { l.style.setProperty('--i', i); $('button', l).tabIndex = -1; }); ul.style.setProperty('--n', n);
    let a = 0, to = 0, R = 1, id = 0, at = 0, v = 0, held = 0, last = 0; const size = () => { R = F[0].offsetWidth * .53 / Math.tan(Math.PI / n); ul.style.setProperty('--R', R + 'px'); draw(); }, snap = () => { to = Math.round(to / gap) * gap; };
    const draw = () => { ul.style.setProperty('--a', a.toFixed(2) + 'deg'); at = ((Math.round(-a / gap) % n) + n) % n; F.forEach((l, i) => l.classList.toggle('is-front', i == at)); };
    const run = () => { id = 0; if (held) return; to += v; v *= .92; if (v && Math.abs(v) < .05) { v = 0; snap(); } a += (to - a) * .16; if (!v && Math.abs(to - a) < .05) a = to; else id = requestAnimationFrame(run); draw(); }, kick = () => { if (still) { v = 0; snap(); a = to; draw(); } else { if (!v) snap(); if (!id) id = requestAnimationFrame(run); } };
    const step = d => { v = 0; snap(); to -= d * gap; kick(); }, move = d => { held = 1; v = 0; last = d / R * 57.3; a += last; to = a; draw(); }; move.touch = 1; move.end = () => { if (!held) return; held = 0; v = last * .8; last = 0; kick(); }; mouse(move);
    const press = i => i == at ? $('button', all[i % real]).click() : (to = Math.round(to / gap) * gap - ((i - at + n * 1.5) % n - n / 2) * gap, v = 0, kick());
    ul.addEventListener('click', e => { if (!e.isTrusted) return; const l = e.target.closest('.p-photos-one'); if (!l) return; e.stopPropagation(); press(F.indexOf(l)); }, true);
    go.forEach(b => b.addEventListener('click', () => step(+b.dataset.go))); ul.addEventListener('keydown', e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); step(k); } else if (e.key == 'Enter' && e.target == ul) press(at); }); addEventListener('resize', size); size();
  }
};
