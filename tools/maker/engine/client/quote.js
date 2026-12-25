// Asking for a price, or to be called back: writes the message from the answers. A price form keeps them if somebody comes back later, a plain one keeps nothing.
import { finish, slides, keep, carry, realPhone, realMail } from './send.js';
import { now, add, date, dayHours, there, NAME } from './when.js';
import trial from './try.js';
// The question in one word, for the message: “What town are you in?” → “Town:”. A question that isn't about one thing stays as it is
const cap = s => s[0].toUpperCase() + s.slice(1), VERB = /^(do|does|did|is|are|was|were|can|could|should|would|will|happen\w*|else|need\w*|time|if|about|makes?|we|you|i)$/i, REST = "( (is|are|was|do|does|did|will|would|should|can|in|you|we|it)\\b.*)?$";
export const label = q => { const s = q.trim().replace(/\s*\?$/, ''); let m; if (/^anything else\b/i.test(s)) return 'Also:'; if (/^what do you need( done)?$/i.test(s)) return 'I need:'; if (m = /^(when|where)\b/i.exec(s)) return cap(m[1].toLowerCase()) + ':';
  m = new RegExp(`^(?:what|which)(?: (?:kind|type|sort) of)? ([a-z]+(?: and [a-z]+)?)${REST}`, 'i').exec(s) || /^what(?:[’']s| is| are) (?:the|your) ([a-z]+(?:,? (?:and )?[a-z]+){0,3})$/i.exec(s) || new RegExp(`^how many ([a-z]+)${REST}`, 'i').exec(s); return m && !VERB.test(m[1]) ? cap(m[1]) + ':' : /[?:.!]$/.test(q.trim()) ? q.trim() : q.trim() + ':'; };
export const words = v => [`Hi${v.name ? `, this is ${v.name}` : ''}. ${v.first || v.price || 'Can I get a price?'}`, v.what && `${v.first ? 'It’s about' : 'For'}: ${v.what}`, ...v.a.filter(([, a]) => a).map(([q, a]) => `${label(q)} ${a}`), v.phone && `My number: ${v.phone}`, v.reach && `My ${/@/.test(v.reach) ? 'email' : 'number'}: ${v.reach}`, v.note && `Message: ${v.note}`, v.photos && 'Photos are with this message.'].filter(Boolean).join('\n');
// A phone number or an email somebody can answer to
export const real = s => realMail(s) || realPhone(s);
// The first day that works: notice days after the next time somebody's there, and one they're open. any = they go out on days the shop is closed too
const closed = (site, iso) => { const d = dayHours(site, iso); return d.spans?.length === 0 && !d.appt && d; };
export const first = (site, notice, at = now(), any) => { let d = add(there(site, at), notice); for (let i = 0; !any && i < 40 && closed(site, d); i++) d = add(d, 1); return d; };
// A day that can't be: over, closed, or closer than the shop needs (notice: 2 = two days). What to say, with the first day that works. '' when it's fine
export const soon = (site, iso, notice, at = now(), any = 0, say = 'We’re closed {}.') => {
  const a = typeof at == 'string' ? { iso: at, min: 0 } : at, one = iso && first(site, notice, a, any), c = iso && !any && closed(site, iso); if (!iso) return ''; if (iso < a.iso) return 'That day is over.';
  if (c) return `${say.replace('{}', c.set ? `${date(iso)}${c.name ? `, for ${c.name}` : ''}` : NAME[c.day] + 's')} ${iso < one ? `The first day is ${date(one)}.` : 'Pick another day.'}`;
  return iso >= one ? '' : notice ? `That’s too soon. It takes ${notice} ${notice == 1 ? 'day' : 'days'}, so the first one is ${date(one)}.` : `It’s too late for today. The first day is ${date(one)}.`;
};
// “How many people?” with 0 or -5
const HEADS = /^(people|persons|guests|heads|servings|plates|trays)$/i;
export const count = (q, v, alone) => { const m = /^how many ([a-z]+)/i.exec(q); return m && (/^\s*[-–−]\s*\d/.test(v) || (alone || HEADS.test(m[1])) && /^\s*(0+([.,]0+)?|zero|none|nobody|no one)\b(?!\s*(to|-|–)\s*\d)/i.test(v)) ? `Put in how many ${m[1].toLowerCase()}.` : ''; };
const none = { get: () => null, set: () => {}, clear: () => {} };
export default (el, _, t) => {
  const { $, $$ } = t, f = $('form.quote', el); if (!f) return; if (f.matches('.q-try')) return trial(f, t);
  const lead = f.dataset.first || '', mem = lead ? none : keep('quote'), again = $('.q-again', f), box = $('[name=photos]', f), Q = $$('[data-q]', f), F = $$('.field', f), R = $$('input[type=radio]', f), key = x => x.name.replace(/u\d+$/, ''), kinds = $('.b-what:not(.q-one)', f), no = $('.q-no', f);
  const val = x => x.matches('fieldset') ? $('input:checked', x)?.value || '' : x.type == 'date' ? x.value && date(x.value) : x.value.trim(), one = n => $(`.field[name=${n}]`, f), got = n => one(n)?.value.trim() || '', what = () => kinds && $('input:checked', kinds), v = () => ({ first: lead, price: f.dataset.price == 'Can you come look?' && what()?.hasAttribute('data-set') ? 'Can you fit me in?' : f.dataset.price, name: got('name'), phone: got('phone'), reach: got('reach'), note: got('note'), what: what()?.value, a: Q.map(x => [x.dataset.q, val(x)]), photos: box?.checked });
  const start = R.filter(r => r.defaultChecked);
  const old = mem.get(); if (old) { let any = 0; F.forEach(x => { if (old[key(x)]) { x.value = old[key(x)]; any = 1; } }); if (any) R.forEach(r => { if (old[key(r)] == r.value) r.checked = true; }); if (box) box.checked = !!old.photos; again.hidden = !any; }
  carry(kinds, t);
  // never behind the bar at the bottom of a phone
  const reveal = e => { const bar = $$('.dock.on,.tbar.on').find(x => x.getClientRects().length), b = e.getBoundingClientRect(), end = bar ? bar.getBoundingClientRect().top : innerHeight; if (b.height && (b.bottom > end - 8 || b.top < 0)) scrollBy({ top: b.top < 0 ? b.top - 90 : Math.min(b.bottom - end + 20, b.top - 90), behavior: t.still ? 'instant' : 'smooth' }); };
  // an answer that needs something else first: the words for it, right under it
  const H = $$('.q-then [data-if]', f), at = new Map(H.map(e => [e, e.closest('fieldset')])), then = show => H.forEach(e => { const on = at.get(e).querySelector('input:checked')?.value == e.dataset.if; if (e.hidden == !on) return; e.hidden = !on; if (on && show) reveal(e); }); if (H.length) { f.addEventListener('change', () => then(1)); then(); for (const s of new Set(at.values())) if (slides(s)) s.after($('.q-then', s)); }
  // something they don't take: say so and stop, there's nothing left to fill in or send
  const stop = () => { const r = what(), off = !!r?.hasAttribute('data-no'), was = off ? r.value : ''; if (no.dataset.was === was) return; no.dataset.was = was; no.textContent = ''; if (off) { const b = document.createElement('b'); b.textContent = no.dataset.sorry; no.append(b, r.dataset.no || no.dataset.say); } for (const c of f.children) if (c != kinds && c != again) c.hidden = off; if (off) reveal(no); };
  if (no) { f.addEventListener('change', stop); stop(); }
  const save = () => mem.set({ ...Object.fromEntries(F.map(x => [key(x), x.value.trim()])), ...Object.fromEntries(R.filter(r => r.checked).map(r => [key(r), r.value])), photos: box?.checked });
  // said right away, before anything is sent
  const D = $$('[data-notice]', f), late = x => soon(t.site, x.value, +x.dataset.notice, now(), x.dataset.any != null, x.dataset.closed), soonAt = x => $('.q-soon', x.closest('p')); D.forEach(x => { x.min = first(t.site, +x.dataset.notice, now(), x.dataset.any != null); x.addEventListener('change', () => { soonAt(x).textContent = late(x); }); });
  // a town they don't usually go to: said kindly, and it can still be sent
  const flat = s => s.toLowerCase().replace(/[^a-z ]/g, ' ').replace(/\b(ma|mass|massachusetts)\b/g, '').replace(/ +/g, ' ').trim(); $$('[data-town]', f).forEach(x => {
    const D = x.dataset, p = x.closest('p'), say = $('.q-far', p), L = k => (D[k] || '').split('|').filter(Boolean), no = L('never'), yes = L('towns'), J = JSON.parse(D.just || '{}'), all = [...no, ...yes, ...Object.values(J).flatMap(j => j.in)], has = (v, w) => ` ${flat(v)} `.includes(` ${flat(w)} `);
    // “North Reading” isn't “Reading”
    const hit = (v, T) => T.find(w => has(v, w) && !all.some(a => flat(a) != flat(w) && has(a, w) && has(v, a)));
    const see = () => { const v = x.value, j = J[what()?.value], off = hit(v, no); say.textContent = !flat(v) ? '' : off ? D.noSay.replace('{}', off) : j ? hit(v, j.in) ? '' : j.say : yes.length && !yes.some(w => flat(v).includes(flat(w))) ? D.far : ''; $('.q-area', p).hidden = !!j || !!say.textContent; };
    x.addEventListener('change', see); x.addEventListener('input', () => { if (say.textContent) see(); }); kinds?.addEventListener('change', see); see(); });
  const many = Q.filter(x => /^how many\b/i.test(x.dataset.q)), few = x => x.matches('.field') ? count(x.dataset.q, x.value, many.length == 1) : '';
  const wrong = () => { const l = D.find(x => x.value && late(x)), c = many.find(few); if (l) { soonAt(l).textContent = ''; return [l.closest('p'), late(l)]; } return c ? [c.closest('p'), few(c)] : null; };
  const missing = () => {
    const no = wrong(); if (no) return no;
    const x = Q.find(x => x.matches('.field')) || Q[0], n = one('name'), r = one('reach'), m = one('note');
    if (kinds && !what()) return [kinds, 'Pick one first.']; if (x && !val(x)) return [x.matches('fieldset') ? x : x.closest('p'), 'Fill this in first.'];
    const w = Q.find(x => x.dataset.town != null && !val(x)); if (w) return [w.closest('p'), 'Put in your town.']; if (n.getClientRects().length && !n.value.trim()) return [n.closest('p'), 'What’s your name?']; const want = f.dataset.need; if (r && !(want == 'phone' ? realPhone : want == 'email' ? realMail : real)(r.value)) return [r.closest('p'), want == 'phone' ? 'Put in your phone number, with the area code.' : want == 'email' ? 'Put in your email address.' : 'Put in your phone number with the area code, or your email.']; const ph = one('phone'); if (ph?.value.trim() && !realPhone(ph.value)) return [ph.closest('p'), 'Put in the whole phone number, with the area code.'];
    return lead && !kinds && m && !m.value.trim() ? [m.closest('p'), 'Say what it’s about.'] : null;
  };
  const { draw } = finish(f, t, { words: () => words(v()), subject: () => lead ? [v().what || 'A question', v().name].filter(Boolean).join(', ') : `Asking for a price${v().name ? ', ' + v().name : ''}`, photos: () => box?.checked, sent: () => { if (again) again.hidden = true; }, missing, wrong });
  f.addEventListener('input', save);
  $('.b-clear', f)?.addEventListener('click', () => { F.forEach(x => { x.value = ''; }); R.forEach(r => { r.checked = start.includes(r); }); if (box) box.checked = false; mem.clear(); again.hidden = true; draw(); F[0].focus(); });
};
