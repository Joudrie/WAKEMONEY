// The town map. The look only sets colors: --m-sean --m-cam --m-call --m-next --m-later --m-none --m-line --m-ink.
// drawMap(box, map.json, { start: 'sean', pick: town => {} })  ->  { show(who), choose(name) }
export const WHO = { sean: 'Sean', cam: 'Cam', next: 'Next', later: 'Later', call: 'Caller', '': 'Not now' };
export const whoName = (t, M) => t.w == 'cam' && !M.cam ? 'Cam, not started' : t.by || WHO[t.w];
export const drawMap = (box, M, { start = 'sean', pick = () => {} } = {}) => {
  const NS = 'http://www.w3.org/2000/svg', el = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const svg = el('svg', { class: 'tm', role: 'group', 'aria-label': 'Map of towns' }), P = el('g', {}), L = el('g', { 'aria-hidden': 'true' }), at = new Map(); svg.append(el('path', { d: 'M-3000-3000H640V20H300V1700H-3000z', class: 'tm-land' }), P, L); box.append(svg);
  for (const t of [...M.towns].sort((a, b) => !!a.w - !!b.w)) {
    const p = el('path', { d: t.d, class: 'tm-' + (t.w || 'none') + (t.w == 'cam' && !M.cam ? ' tm-wait' : '') });
    if (t.w) { p.setAttribute('tabindex', 0); p.setAttribute('role', 'button'); p.setAttribute('aria-label', `${t.n}, ${whoName(t, M)}`); p.onkeydown = e => { if (e.key == 'Enter' || e.key == ' ') { e.preventDefault(); choose(t.n); } }; }
    p.onclick = () => choose(t.n); P.append(p); at.set(t.n, { t, p });
  }
  let V = null, on = null;
  // Names show only where they fit, so the small towns stay readable when you're zoomed out.
  const view = (x, y, w, h) => {
    const W = svg.clientWidth || 390, H = svg.clientHeight || 480, s = Math.max(w / W, h / H); x += (w - W * s) / 2; y += (h - H * s) / 2; V = [x, y, W * s, H * s]; svg.setAttribute('viewBox', V.join(' ')); svg.style.setProperty('--u', s);
    const used = []; L.replaceChildren(...[...at.values()].filter(({ t }) => t.w || s < .5).sort((a, b) => (b.t.n == on) - (a.t.n == on) || !!b.t.c - !!a.t.c || !!b.t.w - !!a.t.w || b.t.r - a.t.r).flatMap(({ t }) => {
      const f = 12.5 * s, n = t.n.replace(/ NH$/, ', NH').replace('Manchester-by-the-Sea', 'Manchester'), hw = n.length * f * .3;
      if (t.n != on && t.r * (t.c ? 4 : 2.3) < hw) return [];
      for (const dy of t.c ? [0, -1.3, 1.3] : [0]) {                       // a town with a list may slide a line up or down to fit
        const y = t.y + dy * f, b = [t.x - hw, y - f * .6, t.x + hw, y + f * .6];
        if (b[0] < V[0] || b[1] < V[1] || b[2] > V[0] + V[2] || b[3] > V[1] + V[3] || t.n != on && used.some(u => b[0] < u[2] && b[2] > u[0] && b[1] < u[3] && b[3] > u[1])) continue;
        used.push(b); const e = el('text', { x: t.x, y: y + f * .35, 'font-size': f, 'text-anchor': 'middle' }); e.textContent = n; return [e];
      }
      return [];
    }));
  };
  const show = who => { const G = [...at.values()].filter(({ t }) => who == 'all' ? t.w : t.w == who); if (!G.length) return; let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const { p } of G) { const q = p.getBBox(); a = Math.min(a, q.x); b = Math.min(b, q.y); c = Math.max(c, q.x + q.width); d = Math.max(d, q.y + q.height); } const m = (c - a) * .06; view(a - m, b - m, c - a + 2 * m, d - b + 2 * m); };
  const choose = n => { const o = at.get(n); if (!o) return; if (on) at.get(on).p.classList.remove('on'); on = n; o.p.classList.add('on'); P.append(o.p); if (V) view(...V); pick(o.t); };
  // One finger still scrolls the page. Two fingers move and zoom the map, like Google's.
  const F = new Map(); let D = null; const pt = () => { const [a, b] = [...F.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) }; }, zoom = (k, px, py) => { const r = svg.getBoundingClientRect(), fx = (px - r.x) / r.width, fy = (py - r.y) / r.height, w = Math.max(90, Math.min(2600, V[2] * k)), h = w * V[3] / V[2]; view(V[0] + (V[2] - w) * fx, V[1] + (V[3] - h) * fy, w, h); };
  svg.addEventListener('touchstart', e => { if (e.touches.length == 2) e.preventDefault(); }, { passive: false });
  svg.addEventListener('pointerdown', e => { F.set(e.pointerId, { x: e.clientX, y: e.clientY }); D = F.size == 2 ? pt() : null; });
  svg.addEventListener('pointermove', e => { if (!F.has(e.pointerId)) return; F.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (F.size == 2 && D) { const n = pt(), s = V[2] / svg.clientWidth; V[0] -= (n.x - D.x) * s; V[1] -= (n.y - D.y) * s; zoom(D.d / n.d, n.x, n.y); D = n; } });
  for (const k of ['pointerup', 'pointercancel', 'pointerleave']) svg.addEventListener(k, e => { F.delete(e.pointerId); D = null; });
  show(start); addEventListener('resize', () => V && view(...V));
  return { show, choose, zoom: k => { const r = svg.getBoundingClientRect(); zoom(k, r.x + r.width / 2, r.y + r.height / 2); } };
};
