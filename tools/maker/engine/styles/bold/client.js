// Bold: nudges each big line to the exact width, and writes the hours as one big statement.
export default ({ $, $$, open }) => {
  const fill = (l, room, max) => { const put = (s, w) => { l.style.setProperty('--s', s); l.style.setProperty('--w', w); }, over = () => l.getBoundingClientRect().width - parseFloat(getComputedStyle(l).fontSize) * .05 - room; let s = max || +l.style.getPropertyValue('--s'), w = +l.style.getPropertyValue('--w') || 100; put(s, w); if (Math.abs(over()) < .6) return;
    let a = 50, b = 150; put(s, a); let o = over(); if (o > 0) return put(s * room / (room + o), a); put(s, b); o = over(); if (o < 0) return put(s * room / (room + o), b);
    for (let i = 0; i < 9; i++) { w = (a + b) / 2; put(s, w); over() > 0 ? b = w : a = w; } put(s, a); };
  const all = (e, max) => { const r = e.clientWidth; if (r) $$('.l', e).forEach(l => l.offsetWidth && !l.closest('.asis') && fill(l, r, max)); };
  const say = () => { const o = open(), e = $('.v-hours .now'); if (!e || !o) return; const L = o.on ? [o.soon ? 'Closing at' : 'Open until', o.until] : o.next ? ['Closed until', `${o.today ? '' : o.day + ' '}${o.next}`] : ['Closed']; let b = $('.state', e.parentNode); if (!b) { b = document.createElement('p'); b.className = 'fit state'; b.setAttribute('aria-hidden', 'true'); e.before(b); e.classList.add('sr'); }
    if (b.dataset.s == L.join()) return; b.dataset.s = L.join(); b.replaceChildren(...L.map(s => Object.assign(document.createElement('span'), { className: 'l', textContent: s.toUpperCase() }))); all(b, innerWidth > 899 ? 24 : 30); };
  const go = () => { $$('.fit:not(.state)').forEach(e => all(e)); say(); }; document.fonts.load('800 40px Anybody').then(go, go); setInterval(say, 60000); let was = innerWidth > 899; addEventListener('resize', () => { if (was != innerWidth > 899) { was = !was; go(); } });
};
