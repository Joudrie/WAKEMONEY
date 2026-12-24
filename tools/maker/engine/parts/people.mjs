// The people who work there. Someone without a photo gets their first letters, and if nobody has one it's just the words.
import { guess, size } from './lib.mjs';
const start = n => n.replace(/[^\p{L}\s]/gu, '').trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
// Drawn as a picture, so a style that sizes the photos sizes this one too
const blank = (h, n) => `<img class="c-start" alt="" width="80" height="100" src="data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 100"><text x="40" y="60" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="28" fill="#757575">${h.esc(start(n))}</text></svg>`)}">`;
export default { html(site, o, h) {
  const P = (site.people || []).filter(p => p?.name).slice(0, o.max || 99), pics = P.some(p => p.photo); if (!P.length) return '';
  // nobody has a photo: the ones with something to say stand next to each other, a bare name and job is one line under them
  const bare = pics ? [] : P.filter(p => !p.say), L = P.filter(p => !bare.includes(p)), mark = p => guess(p, [p.name, p.job].filter(Boolean).join(', '), h);
  return (L.length ? `<ul class="crew n${Math.min(L.length, 5)}${[5, 6, 9].includes(L.length) ? ' by3' : ''}${pics ? '' : ' no-pics'}">${L.map(p => { const img = p.photo ? h.pic(p.photo, { alt: p.name, sizes: 'auto, (min-width: 900px) 25vw, 60vw' }) : ''; return `<li${img && size(img)[0] < 360 ? ' class="is-small"' : ''}${mark(p)}>${img || (pics ? blank(h, p.name) : '')}<div><h3>${h.esc(p.name)}</h3>${p.job ? `<p class="job">${h.esc(p.job)}</p>` : ''}${p.say ? `<p>${h.esc(p.say)}</p>` : ''}</div></li>`; }).join('')}</ul>` : '') + (bare.length ? `<ul class="plain-rows names">${bare.map(p => `<li${mark(p)}><b>${h.esc(p.name)}</b>${p.job ? `<span>${h.esc(p.job)}</span>` : ''}</li>`).join('')}</ul>` : '');
} };
