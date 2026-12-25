// Starts everything on a page: the live marks, the sections, the style's own script, and the moving piece once the phone has a quiet moment.
import { t, $, $$, site } from './client/core.js'; import fixes from './client/fixes.js';
const idle = f => window.requestIdleCallback ? requestIdleCallback(f, { timeout: 2500 }) : setTimeout(f, 400);
export default ({ every, look, parts, piece }) => {
  every?.(t); const ready = Object.entries(parts).map(([n, get]) => { const L = $$(`.p-${n},[data-use=${n}]`); return L.length && get().then(m => L.forEach(e => { try { const d = $('script.data', e) || e.nextElementSibling; m.default(e, d?.matches?.('script.data') ? JSON.parse(d.textContent) : {}, t); } catch (x) { console.error(n, x); } })); });
  Promise.allSettled(ready).then(() => { look?.(t); fixes(t); });   // the style's script may use what the sections made
  const boxes = $$('.piece'); if (piece && boxes.length && !navigator.connection?.saveData) { const begin = () => idle(() => piece().then(([S, P]) => S.default(P.default, site, boxes, t)).catch(e => { console.warn(e); document.body.classList.add('flat'); })), go = () => document.prerendering ? document.addEventListener('prerenderingchange', begin, { once: true }) : begin(); if (document.readyState == 'complete') go(); else addEventListener('load', go); }
};
