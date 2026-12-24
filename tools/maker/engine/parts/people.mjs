// The people who work there. No photo is fine: then it’s names in large lettering.
import { size, guess } from './lib.mjs';
export default { html(site, o, h) {
  const L = (site.people || []).filter(p => p?.name).slice(0, o.max || 99); if (!L.length) return ''; const pics = L.filter(p => p.photo).length, start = n => n.replace(/[^\p{L}\s]/gu, '').trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
  return `<ul class="p-people-all${pics ? '' : ' no-photos'} n-${Math.min(L.length, 4)}">${L.map(p => { const img = p.photo ? h.pic(p.photo, { alt: p.name, sizes: L.length == 1 ? '(min-width:900px) 40vw, 100vw' : '(min-width:900px) 25vw, 50vw' }) : ''; return `<li class="p-people-one${img && size(img)[0] < 360 ? ' is-small' : ''}"${guess(p, [p.name, p.job].filter(Boolean).join(', '), h)}>${img ? `<div class="p-people-photo">${img}</div>` : pics ? `<div class="p-people-photo is-none" aria-hidden="true">${h.esc(start(p.name))}</div>` : ''}<div><h3>${h.esc(p.name)}</h3>${p.job ? `<p class="p-people-job">${h.esc(p.job)}</p>` : ''}${p.say ? `<p class="p-people-say">${h.esc(p.say)}</p>` : ''}</div></li>`; }).join('')}</ul>`;
} };
