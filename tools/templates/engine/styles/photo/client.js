// Tapping a photo grows it out of its place in the wall, closing puts it back. Without view transitions it just opens.
import big from '../../client/photos.js';
export default t => {
  const w = t.$('.wall'); if (w) big(w, null, t); if (!document.startViewTransition || t.still) return; const name = (e, v = 'grow') => e && (e.style.viewTransitionName = v), seen = e => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
  document.addEventListener('click', e => {
    const b = e.target.closest?.('[data-big]'); if (!b || !b.onclick) return; e.stopImmediatePropagation(); const set = t.$$('[data-big] img', b.closest('.wall,.p-photos')), me = b.querySelector('img'); let d; name(me);
    const v = document.startViewTransition(async () => { name(me, ''); b.onclick(); d = t.$('dialog.big'); const M = t.$$('.reel img', d), f = M[set.indexOf(me)], full = f.src; M.forEach((m, i) => { m.width = set[i].getAttribute('width'); m.height = set[i].getAttribute('height'); }); f.src = me.currentSrc || me.src; name(f); await Promise.race([f.decode().catch(() => { }), new Promise(r => setTimeout(r, 400))]); v?.finished?.finally(() => { name(f, ''); const n = new Image; n.src = full; n.decode().then(() => f.src = full, () => { }); });
      const shut = d.close.bind(d), r = t.$('.reel', d); d.close = () => { const i = Math.round(r.scrollLeft / r.clientWidth), from = M[i], to = set[i]; name(from); document.startViewTransition(() => { name(from, ''); shut(); if (seen(to)) name(to); }).finished.finally(() => name(to, '')); d.close = shut; }; d.addEventListener('cancel', x => { x.preventDefault(); d.close(); });
    });
  }, true);
};
