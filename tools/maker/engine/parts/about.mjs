// Who they are: a few paragraphs in the owner's words, and one photo.   { text: ['paragraph', …], photo: 'shop' }
const arr = x => x == null || x === '' ? [] : [].concat(x);
export default { html(site, o, h) {
  const A = site.about || {}, T = arr(o.text || A.text), short = h.pageId == 'home' && h.pages.some(p => p.id == 'about') && !o.text, L = short ? T.slice(0, 1) : T, photo = o.photo ?? (short ? A.photo : A.photo); if (!L.length) return '';
  const [a, ...rest] = L; return `<div class="about${photo ? ' with' : ''}"><div class="about-words"><p class="first">${h.esc(a)}</p>${rest.map(p => `<p>${h.esc(p)}</p>`).join('')}${short && T.length > 1 ? `<div class="go">${h.act('about', { cls: 'btn', label: 'More about us' })}</div>` : ''}</div>${photo ? h.pic(photo, { sizes: '(min-width:900px) 40vw, 100vw' }) : ''}</div>`;
} };
