// The moving piece in the hero. The photo is there from the start; the 3D comes in after the page is done, and only if this computer can draw it.
const idle = f => window.requestIdleCallback ? requestIdleCallback(f, { timeout: 2500 }) : setTimeout(f, 400), able = () => { try { const g = document.createElement('canvas').getContext('webgl2'); g?.getExtension('WEBGL_lose_context')?.loseContext(); return !!g; } catch { return false; } };
export default (el, d, t) => {
  const flat = () => { el.classList.remove('live'); el.classList.add('flat'); const i = el.querySelector('[data-fallback]'); if (i) el.setAttribute('aria-label', i.alt); };
  const start = async () => {
    if (navigator.connection?.saveData || !able()) return flat();
    try {
      const S = await (await import(new URL(d.file, document.baseURI).href)).default(el, d); el.classList.add('live'); if (t.still || !d.hint) return;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'piece-hint'; b.textContent = d.hint; S.r.domElement.setAttribute('role', 'img'); S.r.domElement.setAttribute('aria-label', d.what || ''); el.removeAttribute('role'); el.removeAttribute('aria-label'); el.append(b);
      S.touched = () => { S.touched = null; b.classList.add('gone'); setTimeout(() => b.remove(), 400); }; b.onclick = () => { S.poke(); S.touched?.(); };
    } catch (e) { console.warn(e); flat(); }
  };
  const near = () => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); idle(start); } }, { rootMargin: '200px' }); io.observe(el); };
  document.readyState == 'complete' ? near() : addEventListener('load', near, { once: true });
};
