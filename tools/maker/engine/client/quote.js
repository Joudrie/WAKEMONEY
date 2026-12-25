// Asking for a price, or to be called back: writes the message from the answers. A price form keeps them if somebody comes back later, a plain one keeps nothing.
import { finish, slides, keep, carry, realPhone, realMail } from './send.js';
import { now, add, date, dayHours } from './when.js';
import trial from './try.js';
export const words = v => [`Hi${v.name ? `, this is ${v.name}` : ''}. ${v.first || v.price || 'Can I get a price?'}`, v.what && `${v.first ? 'It’s about' : 'For'}: ${v.what}`, ...v.a.filter(([, a]) => a).map(([q, a]) => `${q} ${a}`), v.phone && `My number: ${v.phone}`, v.reach && `My ${/@/.test(v.reach) ? 'email' : 'number'}: ${v.reach}`, v.note && `Message: ${v.note}`, v.photos && 'Photos are with this message.'].filter(Boolean).join('\n');
// A phone number or an email somebody can answer to
export const real = s => realMail(s) || realPhone(s);
// A day that's closer than the shop needs (notice: 2 = two days): what to say, with the first day that works and that they're open. '' when it's fine
export const soon = (site, iso, notice, from = now().iso) => { let d = add(from, notice); if (!iso || iso >= d) return ''; if (!notice) return 'That day is over.'; for (let i = 0; i < 30 && dayHours(site, d).spans?.length === 0; i++) d = add(d, 1); return `That’s too soon. It takes ${notice} ${notice == 1 ? 'day' : 'days'}, so the first one is ${date(d)}.`; };
const none = { get: () => null, set: () => {}, clear: () => {} };
export default (el, _, t) => {
  const { $, $$ } = t, f = $('form.quote', el); if (!f) return; if (f.matches('.q-try')) return trial(f, t);
  const first = f.dataset.first || '', mem = first ? none : keep('quote'), again = $('.q-again', f), box = $('[name=photos]', f), Q = $$('[data-q]', f), F = $$('.field', f), R = $$('input[type=radio]', f), key = x => x.name.replace(/u\d+$/, ''), kinds = $('.b-what:not(.q-one)', f), no = $('.q-no', f);
  const val = x => x.matches('fieldset') ? $('input:checked', x)?.value || '' : x.type == 'date' ? x.value && date(x.value) : x.value.trim(), one = n => $(`.field[name=${n}]`, f), got = n => one(n)?.value.trim() || '', what = () => kinds && $('input:checked', kinds), v = () => ({ first, price: f.dataset.price, name: got('name'), phone: got('phone'), reach: got('reach'), note: got('note'), what: what()?.value, a: Q.map(x => [x.dataset.q, val(x)]), photos: box?.checked });
  const start = R.filter(r => r.defaultChecked);
  const old = mem.get(); if (old) { let any = 0; F.forEach(x => { if (old[key(x)]) { x.value = old[key(x)]; any = 1; } }); if (any) R.forEach(r => { if (old[key(r)] == r.value) r.checked = true; }); if (box) box.checked = !!old.photos; again.hidden = !any; }
  carry(kinds);
  // never behind the bar at the bottom of a phone
  const reveal = e => { const bar = $$('.dock.on,.tbar.on').find(x => x.getClientRects().length), b = e.getBoundingClientRect(), end = bar ? bar.getBoundingClientRect().top : innerHeight; if (b.height && (b.bottom > end - 8 || b.top < 0)) scrollBy({ top: b.top < 0 ? b.top - 90 : Math.min(b.bottom - end + 20, b.top - 90), behavior: t.still ? 'instant' : 'smooth' }); };
  // an answer that needs something else first: the words for it, right under it
  const H = $$('.q-then [data-if]', f), at = new Map(H.map(e => [e, e.closest('fieldset')])), then = show => H.forEach(e => { const on = at.get(e).querySelector('input:checked')?.value == e.dataset.if; if (e.hidden == !on) return; e.hidden = !on; if (on && show) reveal(e); }); if (H.length) { f.addEventListener('change', () => then(1)); then(); for (const s of new Set(at.values())) if (slides(s)) s.after($('.q-then', s)); }
  // something they don't take: say so and stop, there's nothing left to fill in or send
  const stop = () => { const r = what(), off = !!r?.hasAttribute('data-no'), was = off ? r.value : ''; if (no.dataset.was === was) return; no.dataset.was = was; no.textContent = ''; if (off) { const b = document.createElement('b'); b.textContent = no.dataset.sorry; no.append(b, r.dataset.no || no.dataset.say); } for (const c of f.children) if (c != kinds && c != again) c.hidden = off; if (off) reveal(no); };
  if (no) { f.addEventListener('change', stop); stop(); }
  const save = () => mem.set({ ...Object.fromEntries(F.map(x => [key(x), x.value.trim()])), ...Object.fromEntries(R.filter(r => r.checked).map(r => [key(r), r.value])), photos: box?.checked });
  // said right away, before anything is sent
  const D = $$('[data-notice]', f), late = x => soon(t.site, x.value, +x.dataset.notice), soonAt = x => $('.q-soon', x.closest('p')); D.forEach(x => { x.min = add(now().iso, +x.dataset.notice); x.addEventListener('change', () => { soonAt(x).textContent = late(x); }); });
  // a town they don't usually go to: said kindly, and it can still be sent
  const flat = s => s.toLowerCase().replace(/[^a-z ]/g, ' ').replace(/\b(ma|mass|massachusetts)\b/g, '').replace(/ +/g, ' ').trim(); $$('[data-towns]', f).forEach(x => { const say = $('.q-far', x.closest('p')), see = () => { const v = flat(x.value); say.textContent = v && !x.dataset.towns.split('|').some(t => flat(t) && v.includes(flat(t))) ? x.dataset.far : ''; }; x.addEventListener('change', see); x.addEventListener('input', () => { if (say.textContent) see(); }); });
  const missing = () => {
    const l = D.find(x => x.value && late(x)); if (l) { soonAt(l).textContent = ''; return [l.closest('p'), late(l)]; }
    const x = Q.find(x => x.matches('.field')) || Q[0], n = one('name'), r = one('reach'), m = one('note');
    if (kinds && !what()) return [kinds, 'Pick one first.']; if (x && !val(x)) return [x.matches('fieldset') ? x : x.closest('p'), 'Fill this in first.'];
    const w = Q.find(x => x.dataset.town != null && !val(x)); if (w) return [w.closest('p'), 'Put in your town.']; if (n.getClientRects().length && !n.value.trim()) return [n.closest('p'), 'What’s your name?']; const want = f.dataset.need; if (r && !(want == 'phone' ? realPhone : want == 'email' ? realMail : real)(r.value)) return [r.closest('p'), want == 'phone' ? 'Put in your phone number, with the area code.' : want == 'email' ? 'Put in your email address.' : 'Put in your phone number with the area code, or your email.']; const ph = one('phone'); if (ph?.value.trim() && !realPhone(ph.value)) return [ph.closest('p'), 'Put in the whole phone number, with the area code.'];
    return first && !kinds && m && !m.value.trim() ? [m.closest('p'), 'Say what it’s about.'] : null;
  };
  const { draw } = finish(f, t, { words: () => words(v()), subject: () => first ? [v().what || 'A question', v().name].filter(Boolean).join(', ') : `Asking for a price${v().name ? ', ' + v().name : ''}`, photos: () => box?.checked, sent: () => { if (again) again.hidden = true; }, missing });
  f.addEventListener('input', save);
  $('.b-clear', f)?.addEventListener('click', () => { F.forEach(x => { x.value = ''; }); R.forEach(r => { r.checked = start.includes(r); }); if (box) box.checked = false; mem.clear(); again.hidden = true; draw(); F[0].focus(); });
};
