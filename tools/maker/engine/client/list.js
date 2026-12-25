// The jump links over a long list: they stay on screen, and the group you’re reading is marked.
import { onPhone, telTo, smsTo } from './send.js';
export default (el, data, t) => {
  // a price that says “Call us” calls, on a phone, in every style
  if (t.site.phone && onPhone()) t.$$('.i-price', el).forEach(b => { if (!/^\s*(call|ask)( us| me| first)?\s*$/i.test(b.textContent) || b.closest('a')) return; const a = document.createElement('a'), it = b.closest('.item')?.querySelector('.i-name,h4')?.textContent.trim(); a.href = t.site.text && /^\s*ask/i.test(b.textContent) ? smsTo(t.site.text, `Hi. ${it ? `What does it cost: ${it}?` : 'Can I get a price?'}`) : telTo(t.site.phone); a.className = 'i-call'; a.append(...b.childNodes); b.append(a); });
  const bar = t.$('.jump', el); if (!bar) return; const links = t.$$('a:not(.j-do)', bar), G = links.map(a => document.getElementById(decodeURIComponent(a.hash.slice(1)))); if (G.some(g => !g)) return; let on = -1, hold = 0;
  const mark = i => { if (i == on) return; on = i; links.forEach((a, k) => k == i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); const a = links[i]; bar.scrollTo({ left: a.offsetLeft - (bar.clientWidth - a.offsetWidth) / 2, behavior: t.still ? 'instant' : 'smooth' }); };
  const look = () => { if (hold > performance.now()) return; const y = innerHeight * .35; let i = 0; G.forEach((g, k) => { if (g.getBoundingClientRect().top < y) i = k; }); if (scrollY > 4 && innerHeight + scrollY > document.documentElement.scrollHeight - 4) i = G.length - 1; mark(i); };
  links.forEach((a, i) => a.addEventListener('click', e => { e.preventDefault(); hold = performance.now() + 900; mark(i); G[i].scrollIntoView({ behavior: t.still ? 'instant' : 'smooth' }); t.$('h3', G[i])?.focus({ preventScroll: true }); history.replaceState(null, '', a.hash); }));
  let wait = 0; const go = () => { if (!wait) wait = requestAnimationFrame(() => { wait = 0; look(); }); }; new IntersectionObserver(([e]) => { (e.isIntersecting ? addEventListener : removeEventListener)('scroll', go, { passive: true }); if (e.isIntersecting) go(); }).observe(el); look();
};
