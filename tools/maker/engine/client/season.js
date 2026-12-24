// Only while a seasonal look is on: puts the two drawings where nothing is written and nothing can be tapped. No free place = no drawing.
(() => {
  const D = document, E = D.documentElement, $$ = (q, e = D) => [...e.querySelectorAll(q)], css = getComputedStyle(E), q = /[?&]look=\w+/.exec(location.search), box = e => { const r = e.getBoundingClientRect(); return [r.left, r.top + scrollY, r.right, r.bottom + scrollY]; }, wide = r => r[2] - r[0], tall = r => r[3] - r[1], hit = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
  // everything people read or tap in there
  const seen = x => getComputedStyle(x).visibility != 'hidden', busy = (e, but) => { const L = $$('a,button,input,select,textarea,label,summary,img,canvas,video,iframe,svg.ic,.piece,h1', e).filter(x => x != but && !(but && x.contains(but)) && seen(x)).map(box), w = D.createTreeWalker(e, 4), r = D.createRange(); while (w.nextNode()) if (w.currentNode.data.trim() && !w.currentNode.parentNode.closest('script,style,.sr') && seen(w.currentNode.parentNode)) { r.selectNodeContents(w.currentNode); for (const x of r.getClientRects()) L.push([x.left, x.top + scrollY, x.right, x.bottom + scrollY]); } return L.filter(r => wide(r) > 1 && tall(r) > 1); };
  const art = {}, show = (n, spots, L, room) => { const u = css.getPropertyValue(`--s-${n}`), W = parseFloat(css.getPropertyValue(`--s-${n}-w`)), H = parseFloat(css.getPropertyValue(`--s-${n}-h`)); if (!u) return; let at = 0; for (const k of [1, .85, .7, .55]) { const w = Math.min(W, room) * k, h = w * H / W; if (at = spots.map(f => f(w, h)).find(r => r[0] >= 0 && r[2] <= E.clientWidth && !L.some(b => hit(r, [b[0] - 5, b[1] - 5, b[2] + 5, b[3] + 5])))) break; }
    const i = art[n] ??= D.body.appendChild(Object.assign(D.createElement('i'), { className: 's-art s-' + n })); i.setAttribute('aria-hidden', 'true'); i.hidden = !at; if (at) Object.assign(i.style, { left: at[0] + 'px', top: at[1] + 'px', width: wide(at) + 'px', height: tall(at) + 'px', transform: at[4] ? 'scaleX(-1)' : '' }), i.style.setProperty('--p', `var(--s-${n})`); };
  const place = () => {
    const hero = D.querySelector('.home .hero'), foot = D.querySelector('.foot'), W = E.clientWidth, top = $$('.top,.s-band').flatMap(e => busy(e));
    if (hero) { // hangs from a top corner of the photo, or of the first screen
      const pic = $$('img', hero).filter(i => !i.matches('.logo')).map(i => { const a = box(i), b = box(i.parentNode); return [i, [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])]]; }).filter(([, r]) => wide(r) > 150 && tall(r) > 90).sort((a, b) => wide(b[1]) * tall(b[1]) - wide(a[1]) * tall(a[1]))[0], h = box(hero), hang = r => [(w, h) => [r[2] - w, r[1], r[2], r[1] + h], (w, h) => [r[0], r[1], r[0] + w, r[1] + h, 1]], R = pic?.[1] || h;
      show('hero', [...hang(R), ...pic ? hang(h) : []].filter((_, i) => i % 2 == 0 || !css.getPropertyValue('--s-hero-one')), [...busy(hero, pic?.[0]), ...top], pic ? Math.max(84, Math.min(wide(R) * .42, tall(R) * .78)) : W * .3);
    }
    if (foot) { // stands on the top edge of the footer, or else at the bottom of it
      let e = foot, p; while ((p = e.previousElementSibling || (e.parentNode != D.body && e.parentNode.previousElementSibling)) && p.matches('[aria-hidden]') && p.offsetHeight < 60) e = p; const y = box(e)[1], pad = Math.max(16, (W - 1200) / 2), last = $$('main>*').at(-1), low = box(foot)[3], at = y => [w => W - pad - w, () => pad, w => (W - w) / 2, w => W * .72 - w / 2].map(f => (w, h) => [f(w), y - h, f(w) + w, y]); show('foot', [...at(y), ...at(low)], [...last ? busy(last) : [], ...busy(foot)], W);
    }
  };
  let t; const again = () => { cancelAnimationFrame(t); t = requestAnimationFrame(place); }; new ResizeObserver(again).observe(D.body); addEventListener('load', again); D.fonts?.ready.then(again); again();
  // looking at it with ?look=: the other pages show it too
  if (q) $$('a[href]').forEach(a => { if (a.protocol == location.protocol && a.host == location.host && a.pathname != location.pathname) a.search = q[0].slice(1); });
})();
