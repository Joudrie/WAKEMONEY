// The before and after line: drag it, tap anywhere, or use the arrow keys.
export default (el, data, t) => t.$$('.p-beforeafter-pic', el).forEach((box, n) => {
  const range = t.$('input', box); let x = 50, held = false, touched = false, id = 0;
  const set = v => { x = Math.max(0, Math.min(100, v)); box.style.setProperty('--x', x + '%'); range.value = Math.round(x); range.setAttribute('aria-valuetext', `${Math.round(x)}% before`); box.classList.toggle('no-was', x < 16); box.classList.toggle('no-now', x > 84); };
  const glide = to => { cancelAnimationFrame(id); if (t.still) return set(to); const from = x, t0 = performance.now(), f = now => { const k = Math.min(1, (now - t0) / 420), e = 1 - (1 - k) ** 3; set(from + (to - from) * e); if (k < 1) id = requestAnimationFrame(f); }; id = requestAnimationFrame(f); };
  const at = e => { const r = box.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 100; }; let x0 = 0, y0 = 0, moved = false;
  box.addEventListener('pointerdown', e => { if (e.button) return; held = touched = true; moved = false; x0 = e.clientX; y0 = e.clientY; });
  addEventListener('pointermove', e => { if (!held) return; if (!moved && Math.abs(e.clientX - x0) < 5) return; if (!moved) { moved = true; try { box.setPointerCapture(e.pointerId); } catch {} } cancelAnimationFrame(id); set(at(e)); });
  addEventListener('pointerup', e => { if (!held) return; held = false; if (!moved && Math.abs(e.clientY - y0) < 8) glide(at(e)); range.focus({ preventScroll: true }); }); addEventListener('pointercancel', () => { held = false; });
  range.addEventListener('input', () => { touched = true; set(+range.value); }); range.addEventListener('keydown', e => { const k = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageDown: -20, PageUp: 20 }[e.key]; if (k) { e.preventDefault(); touched = true; set(x + k); } }); set(50);
  // a small nudge the first time it's seen, so people know it moves
  if (!t.still && !n) { const o = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; o.disconnect(); setTimeout(() => { if (touched) return; glide(68); setTimeout(() => touched || glide(50), 650); }, 350); }, { threshold: .7 }); o.observe(box); }
});
