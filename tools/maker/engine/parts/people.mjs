// The people who work there. Nobody has a photo: their names big, or in one line when that's all there is. Only some of them: the others get their first letters. book: 1 on a person = the booking page has them, or book: "https://…" = their own page there.
import { guess, size, once, and, tell } from './lib.mjs';
const start = n => { const w = n.replace(/^(dr|mr|mrs|ms|mx|rev|atty|attorney|coach|chef|miss)\.? /i, '').replace(/[^\p{L}\s]/gu, '').trim().split(/\s+/); return [w[0], w.length > 1 ? w.at(-1) : ''].map(x => x?.[0] || '').join('').toUpperCase(); };
// Drawn as a picture, so a style that sizes the photos sizes this one too
const blank = (h, n) => `<img class="c-start" alt="" width="80" height="100" src="data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 100"><text x="40" y="60" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="28" fill="#757575">${h.esc(start(n))}</text></svg>`)}">`;
export default { prep: once, html(site, o, h) {
  const P = (site.people || []).filter(p => p?.name).slice(0, o.max || 99), pics = P.some(p => p.photo); if (!P.length) return '';
  const mark = p => guess(p, [p.name, p.job].filter(Boolean).join(', '), h), words = (p, t = 'h3') => `<${t}>${h.esc(p.name)}</${t}>${p.job ? `<p class="job">${h.esc(p.job)}</p>` : ''}${p.say ? `<p>${h.esc(p.say)}</p>` : ''}`, web = u => /^https?:/.test(u || '');
  const to = p => web(p.book) ? p.book : p.book && web(site.book?.url) ? site.book.url : '', out = p => `href="${h.esc(to(p))}" target="_blank" rel="noopener"`, go = p => to(p) ? `<a class="n-book" ${out(p)}>Book with ${h.esc(p.name)}</a>` : ''; P.filter(p => p.book && !to(p)).forEach(p => tell(`people: ${p.name} has “book”, but there’s no web address for it. Write their own page there, or the booking page in book.url.`));
  // only names, and nothing to do with them: one line
  if (!pics && P.every(p => !p.job && !p.say && !to(p))) return `<p class="n-line">${and(P.map(p => `<b${mark(p)}>${h.esc(p.name)}</b>`))}</p>`;
  // nobody has a photo: their names are the picture, as big as a headline. With a booking page of their own the whole of it goes there
  if (!pics) return `<ul class="names n${Math.min(P.length, 7)}">${P.map(p => `<li${mark(p)}>${to(p) && !p.job && !p.say ? `<a class="n-go" ${out(p)}><h3>${h.esc(p.name)}</h3><span>Book with ${h.esc(p.name)}</span></a>` : words(p) + go(p)}</li>`).join('')}</ul>`;
  return `<ul class="crew n${Math.min(P.length, 5)}${[5, 6, 9].includes(P.length) ? ' by3' : ''}">${P.map(p => { const img = p.photo ? h.pic(p.photo, { alt: p.name, sizes: 'auto, (min-width: 900px) 25vw, 60vw' }) : ''; return `<li${img && size(img)[0] < 360 ? ' class="is-small"' : ''}${mark(p)}>${img || blank(h, p.name)}<div>${words(p)}${go(p)}</div></li>`; }).join('')}</ul>`;
} };
