// Asking for a price, or to be called back: writes the message from the answers. A price form keeps them if somebody comes back later, a plain one keeps nothing.
import { finish, keep } from './send.js';
export const words = v => [`Hi${v.name ? `, this is ${v.name}` : ''}. ${v.first || 'Can I get a price?'}`, v.what && `${v.first ? 'It’s about' : 'For'}: ${v.what}`, ...v.a.filter(([, a]) => a).map(([q, a]) => `${q} ${a}`), v.phone && `My number: ${v.phone}`, v.reach && `My ${/@/.test(v.reach) ? 'email' : 'number'}: ${v.reach}`, v.note && `Message: ${v.note}`, v.photos && 'Photos are with this message.'].filter(Boolean).join('\n');
// A phone number or an email somebody can answer to
export const real = s => /^\S+@\S+\.\S+$/.test(s.trim()) || (s.match(/\d/g) || []).length > 9;
const none = { get: () => null, set: () => {}, clear: () => {} };
export default (el, _, t) => {
  const { $, $$, site } = t, f = $('form.quote', el); if (!f) return;
  const first = f.dataset.first || '', mem = first ? none : keep('quote'), again = $('.q-again', f), box = $('[name=photos]', f), Q = $$('[data-q]', f), F = $$('.field', f), R = $$('input[type=radio]', f), key = x => x.name.replace(/u\d+$/, ''), say = $('output', f), kinds = $('.b-what:not(.q-one)', f), no = $('.q-no', f);
  const val = x => x.matches('fieldset') ? $('input:checked', x)?.value || '' : x.value.trim(), one = n => $(`.field[name=${n}]`, f), got = n => one(n)?.value.trim() || '', what = () => kinds && $('input:checked', kinds), v = () => ({ first, name: got('name'), phone: got('phone'), reach: got('reach'), note: got('note'), what: what()?.value, a: Q.map(x => [x.dataset.q, val(x)]), photos: box?.checked });
  const told = () => { if (say) say.textContent = box.checked ? `You add them to the ${site.text ? 'text' : 'email'} right before you send it.` : ''; }, start = R.filter(r => r.defaultChecked);
  const old = mem.get(); if (old) { let any = 0; F.forEach(x => { if (old[key(x)]) { x.value = old[key(x)]; any = 1; } }); R.forEach(r => { if (old[key(r)] == r.value) r.checked = true; }); if (box) box.checked = !!old.photos; again.hidden = !any; } told();
  // something they don't take: say so and stop, there's nothing left to fill in or send
  const stop = () => { const r = what(), off = !!r?.hasAttribute('data-no'), was = off ? r.value : ''; if (no.dataset.was === was) return; no.dataset.was = was; no.textContent = ''; if (off) { const b = document.createElement('b'); b.textContent = 'Sorry, we don’t do that.'; no.append(b, r.dataset.no || no.dataset.say); } for (const c of f.children) if (c != kinds && c != again) c.hidden = off; };
  if (no) { f.addEventListener('change', stop); stop(); }
  const save = () => mem.set({ ...Object.fromEntries(F.map(x => [key(x), x.value.trim()])), ...Object.fromEntries(R.filter(r => r.checked).map(r => [key(r), r.value])), photos: box?.checked });
  const missing = () => {
    const x = Q.find(x => x.matches('.field')) || Q[0], n = one('name'), r = one('reach'), m = one('note');
    if (first && kinds && !what()) return [kinds, 'Pick one first.']; if (x && !val(x)) return [x.matches('fieldset') ? x : x.closest('p'), 'Fill this in first.'];
    if (n.getClientRects().length && !n.value.trim()) return [n.closest('p'), 'What’s your name?']; if (r && !real(r.value)) return [r.closest('p'), 'We need a phone number or an email to get back to you.'];
    return first && !kinds && m && !m.value.trim() ? [m.closest('p'), 'Tell us what it’s about.'] : null;
  };
  const { draw } = finish(f, t, { words: () => words(v()), subject: () => first ? [v().what || 'A question', v().name].filter(Boolean).join(', ') : `Asking for a price${v().name ? ', ' + v().name : ''}`, photos: () => box?.checked, sent: () => { if (again) again.hidden = true; }, missing });
  f.addEventListener('input', save); box?.addEventListener('change', told);
  $('.b-clear', f)?.addEventListener('click', () => { F.forEach(x => { x.value = ''; }); R.forEach(r => { r.checked = start.includes(r); }); if (box) box.checked = false; mem.clear(); again.hidden = true; told(); draw(); F[0].focus(); });
};
