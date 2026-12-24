// "Try a class": shows the classes that fit the age, and writes the message.
import { finish } from './send.js';
import { real } from './quote.js';
export const words = v => [`Hi${v.name ? `, this is ${v.name}` : ''}. ${v.words || `I’d like to try ${v.what || 'a class. I’m not sure which one yet'}.`}`, v.words && (v.what ? `Which one: ${v.what}` : 'I’m not sure which one yet.'), v.age && `Age: ${v.age}`, v.reach && `My ${/@/.test(v.reach) ? 'email' : 'number'}: ${v.reach}`, v.note && `Message: ${v.note}`].filter(Boolean).join('\n');
export default (f, t) => {
  const { $, $$ } = t, A = $('.q-age', f), B = $('.q-class', f), hint = $('.q-hint', f), L = $$('[data-i]', B), one = k => $(`.field[name=${k}]`, f), got = k => one(k)?.value.trim() || '', asked = k => one(k)?.getClientRects().length, age = () => A && $('input:checked', A), cls = () => $('input:checked', B), v = () => ({ words: f.dataset.words, name: got('name'), reach: got('reach'), note: got('note'), age: age()?.value, what: cls()?.value });
  const fit = () => { if (!A) return; const a = age(), S = new Set((a?.dataset.fit || '').split(' ').filter(Boolean)); $$('.pick', B).forEach(p => { p.hidden = !a || !!p.dataset.i && !S.has(p.dataset.i); if (p.hidden) $('input', p).checked = false; }); if (a) hint.textContent = S.size == 1 ? 'This one fits.' : `These ${S.size} fit.`; };
  A?.addEventListener('change', fit); fit();
  finish(f, t, { words: () => words(v()), subject: () => [v().what || 'Trying a class', v().name].filter(Boolean).join(', '), missing: () => A && !age() ? [A, 'Pick an age first.'] : !cls() ? [B, 'Pick one, or “Not sure yet”.'] : asked('name') && !got('name') ? [one('name').closest('p'), 'What’s your name?'] : asked('reach') && !real(got('reach')) ? [one('reach').closest('p'), 'Put in your phone number with the area code, or your email.'] : null });
};
