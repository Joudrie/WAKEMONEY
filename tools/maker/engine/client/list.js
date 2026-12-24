// The jump links over a long list: they stay on screen, and the group you’re reading is marked.
export default (el, data, t) => {
  const nav = t.$('.p-list-jump', el); if (!nav) return; const links = t.$$('a', nav), G = links.map(a => el.querySelector('#' + CSS.escape(a.hash.slice(1)))), bar = t.$('ul', nav); let on = -1, hold = 0;
  const mark = i => { if (i == on) return; on = i; links.forEach((a, k) => k == i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); const a = links[i]; if (a) bar.scrollTo({ left: a.offsetLeft - (bar.clientWidth - a.offsetWidth) / 2, behavior: t.still ? 'instant' : 'smooth' }); };
  const look = () => { if (hold > performance.now()) return; const y = innerHeight * .35; let i = 0; G.forEach((g, k) => { if (g.getBoundingClientRect().top < y) i = k; }); if (innerHeight + scrollY > document.documentElement.scrollHeight - 4) i = G.length - 1; mark(i); };
  links.forEach((a, i) => a.addEventListener('click', e => { e.preventDefault(); hold = performance.now() + 900; mark(i); G[i].scrollIntoView({ behavior: t.still ? 'instant' : 'smooth' }); t.$('.p-list-name', G[i])?.focus({ preventScroll: true }); history.replaceState(null, '', a.hash); }));
  let wait = 0; const o = new IntersectionObserver(([e]) => { const f = e.isIntersecting ? addEventListener : removeEventListener; f('scroll', go, { passive: true }); }), go = () => { if (!wait) wait = requestAnimationFrame(() => { wait = 0; look(); }); }; o.observe(el); look();
};
