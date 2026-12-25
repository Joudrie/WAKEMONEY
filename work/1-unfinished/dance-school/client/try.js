// "Try a class": shows the classes that fit the age, and writes the message.
import { finish } from '../engine/client/send.js';
import { real } from '../engine/client/quote.js';
export const words = v => [`Hi${v.name ? `, this is ${v.name}` : ''}. ${v.words || `I’d like to try ${v.what || 'a class. I’m not sure which one yet'}.`}`, v.words && (v.what ? `Which one: ${v.what}` : 'I’m not sure which one yet.'), v.age && `Age: ${v.age}`, v.reach && `My ${/@/.test(v.reach) ? 'email' : 'number'}: ${v.reach}`, v.note && `Message: ${v.note}`].filter(Boolean).join('\n');
export default (f, t) => {
  const { $, $$ } = t, A = $('.q-age', f), B = $('.q-class', f), hint = $('.q-hint', f), L = $$('[data-i]', B), one = k => $(`.field[name=${k}]`, f), got = k => one(k)?.value.trim() || '', asked = k => one(k)?.getClientRects().length, age = () => A && $('input:checked', A), cls = () => $('input:checked', B), v = () => ({ words: f.dataset.words, name: got('name'), reach: got('reach'), note: got('note'), age: age()?.value, what: cls()?.value });
  // came from one class on the schedule (?for=Ballet 1, Monday at 5:30 pm): that one is picked and stays picked while the age fits. One age only: picked too
  const want = new URLSearchParams(location.search).get('for'); let kept = want && L.map(p => $('input', p)).find(i => i.value == want) || null;
  if (kept) { const n = kept.closest('.pick').dataset.i, Y = A ? $$('input', A).filter(x => x.dataset.fit.split(' ').includes(n)) : []; if (Y.length == 1) Y[0].checked = true; history.replaceState(history.state, '', location.pathname + location.hash); setTimeout(() => kept?.closest('.pick').scrollIntoView({ block: 'center' }), 80); }
  B.addEventListener('change', () => { kept = null; });
  const fit = () => { if (!A) { if (kept) kept.checked = true; return; } const a = age(), S = new Set((a?.dataset.fit || '').split(' ').filter(Boolean)); $$('.pick', B).forEach(p => { const i = $('input', p); p.hidden = a ? !!p.dataset.i && !S.has(p.dataset.i) : i != kept; if (p.hidden) i.checked = false; else if (i == kept) i.checked = true; }); if (a) hint.textContent = S.size == 1 ? 'This one fits.' : `These ${S.size} fit.`; else if (kept) hint.textContent = 'You picked this one. How old?'; };
  A?.addEventListener('change', fit); fit();
  finish(f, t, { words: () => words(v()), subject: () => [v().what || 'Trying a class', v().name].filter(Boolean).join(', '), missing: () => A && !age() ? [A, 'Pick an age first.'] : !cls() ? [B, 'Pick one, or “Not sure yet”.'] : asked('name') && !got('name') ? [one('name').closest('p'), 'What’s your name?'] : asked('reach') && !real(got('reach')) ? [one('reach').closest('p'), 'Put in your phone number with the area code, or your email.'] : null });
};
