// The jump links over a long list: they stay on screen, and the group you’re reading is marked.
export default (el, data, t) => {
  const bar = t.$('.jump', el); if (!bar) return; const links = t.$$('a:not(.j-do)', bar), G = links.map(a => document.getElementById(decodeURIComponent(a.hash.slice(1)))); if (G.some(g => !g)) return; let on = -1, hold = 0;
  const mark = i => { if (i == on) return; on = i; links.forEach((a, k) => k == i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); const a = links[i]; bar.scrollTo({ left: a.offsetLeft - (bar.clientWidth - a.offsetWidth) / 2, behavior: t.still ? 'instant' : 'smooth' }); };
  const look = () => { if (hold > performance.now()) return; const y = innerHeight * .35; let i = 0; G.forEach((g, k) => { if (g.getBoundingClientRect().top < y) i = k; }); if (scrollY > 4 && innerHeight + scrollY > document.documentElement.scrollHeight - 4) i = G.length - 1; mark(i); };
  links.forEach((a, i) => a.addEventListener('click', e => { e.preventDefault(); hold = performance.now() + 900; mark(i); G[i].scrollIntoView({ behavior: t.still ? 'instant' : 'smooth' }); t.$('h3', G[i])?.focus({ preventScroll: true }); history.replaceState(null, '', a.hash); }));
  let wait = 0; const go = () => { if (!wait) wait = requestAnimationFrame(() => { wait = 0; look(); }); }; new IntersectionObserver(([e]) => { (e.isIntersecting ? addEventListener : removeEventListener)('scroll', go, { passive: true }); if (e.isIntersecting) go(); }).observe(el); look();
};
