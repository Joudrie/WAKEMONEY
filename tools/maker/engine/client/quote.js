// Asking for a price: writes the message from the answers and keeps them if somebody comes back later.
import { finish, keep } from './send.js';
export const words = v => [`Hi${v.name ? `, this is ${v.name}` : ''}. Can I get a price?`, v.what && `For: ${v.what}`, ...v.a.filter(([, a]) => a).map(([q, a]) => `${q} ${a}`), v.phone && `My number: ${v.phone}`, v.photos && 'Photos are with this message.'].filter(Boolean).join('\n');
export default (el, _, t) => {
  const { $, $$, site } = t, f = $('form.quote', el); if (!f) return; const mem = keep('quote'), again = $('.q-again', f), box = $('[name=photos]', f), Q = $$('[data-q]', f), F = $$('.field', f), R = $$('input[type=radio]', f), key = x => x.name.replace(/u\d+$/, ''), say = $('output', f);
  const val = x => x.matches('fieldset') ? $('input:checked', x)?.value || '' : x.value.trim(), one = n => $(`.field[name=${n}]`, f), v = () => ({ name: one('name').value.trim(), phone: one('phone')?.value.trim(), what: $('.b-what:not(.q-one) input:checked', f)?.value, a: Q.map(x => [x.dataset.q, val(x)]), photos: box?.checked });
  const told = () => { if (say) say.textContent = box.checked ? `You add them to the ${site.text ? 'text' : 'email'} right before you send it.` : ''; }, first = R.filter(r => r.defaultChecked);
  const old = mem.get(); if (old) { let any = 0; F.forEach(x => { if (old[key(x)]) { x.value = old[key(x)]; any = 1; } }); R.forEach(r => { if (old[key(r)] == r.value) r.checked = true; }); if (box) box.checked = !!old.photos; again.hidden = !any; } told();
  const save = () => mem.set({ ...Object.fromEntries(F.map(x => [key(x), x.value.trim()])), ...Object.fromEntries(R.filter(r => r.checked).map(r => [key(r), r.value])), photos: box?.checked });
  const { draw } = finish(f, t, { words: () => words(v()), subject: () => `Asking for a price${v().name ? ', ' + v().name : ''}`, photos: () => box?.checked, sent: () => { again.hidden = true; }, missing: () => { const x = Q.find(x => x.matches('.field')) || Q[0], n = one('name'); return !val(x) ? [x.matches('fieldset') ? x : x.closest('p'), 'Fill this in first.'] : n.getClientRects().length && !n.value.trim() ? [n.closest('p'), 'What’s your name?'] : null; } });
  f.addEventListener('input', save); box?.addEventListener('change', told);
  $('.b-clear', f).addEventListener('click', () => { F.forEach(x => { x.value = ''; }); R.forEach(r => { r.checked = first.includes(r); }); if (box) box.checked = false; mem.clear(); again.hidden = true; told(); draw(); F[0].focus(); });
};
