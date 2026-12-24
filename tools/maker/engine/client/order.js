// The order slip: count what's picked, add it up when every price is a plain number, and write the words to text or to read on the phone.
import { finish, keep } from './send.js';
import { open } from './when.js';
export const usd = c => '$' + (c / 100).toFixed(2);
// L = [{ what, n, cost in cents or null }]
export const total = L => L.every(x => x.cost != null) ? L.reduce((a, x) => a + x.cost * x.n, 0) : null;
export const words = (L, name, when) => { const c = total(L); return !L.length ? 'Nothing picked yet' : [`Hi${name ? `, this is ${name}` : ''}. Can I order this to pick up?`, ...L.map(x => `${x.n} x ${x.what}`), c == null ? '' : `Total: ${usd(c)} before tax`, `When: ${when || 'as soon as it’s ready'}`].filter(Boolean).join('\n'); };
export default (el, o, t) => {
  const { $, $$, site } = t, f = $('form.order', el); if (!f) return; const I = $$('.o-item', f), sum = $('.o-sum', f), bar = $('.o-bar', f), end = $('.o-end', f), clear = $('.o-end>.b-clear', f), mem = keep('order', .5), num = i => +$('output', i).value, name = $('[name=name]', f), when = $('[name=when]', f);
  const L = () => I.filter(num).map(i => ({ what: i.dataset.n, n: num(i), cost: i.dataset.p == null ? null : Math.round(i.dataset.p * 100) }));
  const put = (i, v) => { $('output', i).value = v; i.classList.toggle('in', v > 0); $('[data-d="-1"]', i).disabled = !v; };
  let away = false; const show = () => { const l = L(), n = l.reduce((a, x) => a + x.n, 0), c = total(l), things = `${n} ${n == 1 ? 'thing' : 'things'}`; sum.textContent = !n ? 'Nothing picked yet' : c == null ? `${things}. We’ll tell you the total` : `${things}, ${usd(c)} before tax`; clear.hidden = !n; bar.hidden = !n || !away; $('span', bar).textContent = `Your order, ${things}`; $('b', bar).textContent = c == null ? '' : usd(c); };
  const save = () => mem.set({ k: L().map(x => [x.what, x.n]), name: name.value, when: when.value });
  const s = open(site); if (s.known && !s.on) { const p = $('.o-shut', f); p.textContent = `${s.long}.`; p.hidden = false; }
  const old = mem.get(); if (old) { name.value = old.name || ''; when.value = old.when || ''; (old.k || []).forEach(([w, n]) => { const i = I.find(i => i.dataset.n == w); if (i) put(i, n); }); }
  const { draw, clear: ok } = finish(f, t, { to: o.call ? { call: site.phone } : { text: site.text, call: site.phone }, words: () => words(L(), name.value.trim(), when.value.trim()), subject: () => 'Pickup order', missing: () => !L().length ? [sum, 'Tap + next to what you want first.'] : !o.call && !name.value.trim() ? [name.closest('p'), 'What’s your name?'] : null });
  const all = () => { ok(); show(); draw(); save(); };
  f.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return; const i = b.closest('.o-item'); put(i, Math.max(0, Math.min(99, num(i) + +b.dataset.d))); if (b.disabled) $('[data-d="1"]', i).focus({ preventScroll: true }); all(); }); f.addEventListener('input', save);
  clear.addEventListener('click', () => { I.forEach(i => put(i, 0)); all(); sum.focus({ preventScroll: true }); });
  bar.addEventListener('click', () => { end.scrollIntoView({ behavior: t.still ? 'instant' : 'smooth', block: 'start' }); sum.focus({ preventScroll: true }); }); new IntersectionObserver(([e]) => { away = !e.isIntersecting && e.boundingClientRect.height > 0; show(); }).observe(end); show(); draw();
};
