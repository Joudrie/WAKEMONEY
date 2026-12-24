// The order slip: tap to add, change how many, a running total when every price is a plain number, and the words to text.
import { sender, keep } from './send.js';
import { open } from './when.js';
export const usd = c => '$' + (c / 100).toFixed(2);
// L = [{ what, n, cost in cents or null }]
export const total = L => L.every(x => x.cost != null) ? L.reduce((a, x) => a + x.cost * x.n, 0) : null;
export const words = (L, name, note) => [`Hi${name ? `, this is ${name}` : ''}. Can I order this to pick up?`, ...L.map(x => `${x.n} x ${x.what}`), note && `Note: ${note}`].filter(Boolean).join('\n');
export default (el, data, t) => {
  const { $, $$ } = t, slip = $('.p-order-slip', el); if (!slip) return; const list = $('.p-order-list', slip), sum = $('.p-order-sum', slip), bar = $('.p-order-bar', el), A = $$('.p-order-add', el), mem = keep('order', .5), K = new Map(), E = n => $(`[name=${n}]`, slip), S = $('.send', slip) && sender($('.send', slip), data.to), say = $('.p-order-none', slip), shut = $('.p-order-shut', slip);
  const item = b => ({ b, what: b.dataset.what, cost: b.dataset.cost == null ? null : Math.round(b.dataset.cost * 100), n: 0 }), L = () => [...K.values()];
  const o = open(data); if (!o.on && o.say) { shut.textContent = `${o.say}.`; shut.hidden = false; }
  const mk = (tag, cls, s) => { const e = document.createElement(tag); if (cls) e.className = cls; if (s != null) e.textContent = s; return e; };
  const draw = () => {
    const all = L(), c = total(all), n = all.reduce((a, x) => a + x.n, 0), some = n > 0; say.hidden = some; sum.hidden = !some; $('.p-order-send', slip).hidden = !some; bar.hidden = !some;
    A.forEach(b => { const x = K.get(b.dataset.n), e = $('em', b); e.hidden = !x; e.textContent = x ? x.n : ''; b.classList.toggle('is-on', !!x); });
    all.forEach(x => { if (!x.li) { x.li = mk('li'); const less = mk('button', 'p-order-less', '−'), more = mk('button', 'p-order-more', '+'); less.type = more.type = 'button'; less.setAttribute('aria-label', `One less ${x.what}`); more.setAttribute('aria-label', `One more ${x.what}`); x.q = mk('b'); x.c = mk('span', 'p-order-cost'); const d = mk('div', 'p-order-count'); d.append(less, x.q, more); x.li.append(mk('span', 'p-order-name', x.what), x.c, d); less.onclick = () => add(x.b.dataset.n, -1); more.onclick = () => add(x.b.dataset.n, 1); list.append(x.li); } x.q.textContent = x.n; x.c.textContent = x.cost == null ? '' : usd(x.cost * x.n); });
    const things = `${n} ${n == 1 ? 'thing' : 'things'}`; $('span', sum).textContent = c == null ? 'We’ll tell you the total' : 'Before tax'; $('b', sum).textContent = c == null ? '' : usd(c); $('span', bar).textContent = `See your order, ${things}`; $('b', bar).textContent = c == null ? '' : usd(c);
    S?.set(words(all, E('name')?.value.trim(), E('note').value.trim()), E('name') && !E('name').value.trim() ? [E('name').closest('.field'), 'What’s your name?'] : null); mem.set({ k: all.map(x => [x.b.dataset.what, x.n]), name: E('name')?.value, note: E('note').value });
  };
  const add = (k, d) => { const x = K.get(k) || item(A[k]); x.n += d; if (x.n > 0) K.set(k, x); else { const next = x.li?.nextElementSibling || x.li?.previousElementSibling; x.li?.remove(); K.delete(k); (next ? $('button', next) : slip).focus({ preventScroll: true }); } draw(); };
  A.forEach(b => b.addEventListener('click', () => { add(b.dataset.n, 1); if (!t.still) b.animate([{ scale: 1 }, { scale: 1.06 }, { scale: 1 }], 200); }));
  slip.addEventListener('input', draw); $('.p-order-clear', slip).addEventListener('click', () => { L().forEach(x => x.li?.remove()); K.clear(); draw(); slip.focus({ preventScroll: true }); });
  bar.addEventListener('click', () => { slip.scrollIntoView({ behavior: t.still ? 'instant' : 'smooth', block: 'start' }); slip.focus({ preventScroll: true }); }); new IntersectionObserver(([e]) => bar.classList.toggle('is-away', e.isIntersecting)).observe(slip);
  const old = mem.get(); if (old) { if (E('name') && old.name) E('name').value = old.name; if (old.note) E('note').value = old.note; (old.k || []).forEach(([w, n]) => { const b = A.find(b => b.dataset.what == w); if (b) K.set(b.dataset.n, { ...item(b), n }); }); } draw();
};
