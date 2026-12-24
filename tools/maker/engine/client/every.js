// Runs once on every page: keeps “Open now, until 5” right, and lets people close the strip across the top.
import { open } from './when.js';
export default () => {
  const L = [...document.querySelectorAll('.open-line')].map(e => [e, JSON.parse(e.dataset.clock)]);
  const tick = () => L.forEach(([e, site]) => { const o = open(site); if (!o.say) return; e.lastElementChild.textContent = o.say; e.classList.toggle('is-open', o.on); e.classList.toggle('is-closed', !o.on); });
  tick(); if (L.length) { setInterval(tick, 20000); document.addEventListener('visibilitychange', tick); }
  const s = document.querySelector('.strip'); s?.querySelector('.strip-x').addEventListener('click', () => { let k = ''; s.querySelectorAll('p:not([hidden])').forEach(p => { k += p.textContent; }); try { localStorage.setItem('strip', k); } catch {} s.hidden = true; const m = document.querySelector('header a, main a, main'); m?.focus?.({ preventScroll: true }); });
};
