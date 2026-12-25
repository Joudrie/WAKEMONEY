// Asking for a time: shows only the days and times they're open, never one that has passed, and writes the message as you pick.
import { now, add, dayHours, come, date, weekday, there, apart, DAY, NAME } from './when.js';
import { finish, keep, carry, realPhone } from './send.js';
const PART = [['Morning', 0, 720], ['Afternoon', 720, 1020], ['Evening', 1020, 1800]], two = n => String(n).padStart(2, '0');
export const clock = m => { m %= 1440; const h = Math.floor(m / 60); return `${(h + 11) % 12 + 1}${m % 60 ? ':' + two(m % 60) : ''} ${h < 12 ? 'am' : 'pm'}`; };
// The times to pick from on one day. step = how long one visit takes: then it's exact times only. Without it, morning or afternoon comes first and every half hour after. A day by appointment, or no hours at all: only morning or afternoon
export const times = (site, iso, step = 0, at = now(), min = 0) => {
  const sure = DAY.some(d => site.hours?.[d]), d = dayHours(site, iso), soft = !sure || d.appt, all = d.appt ? [[540, 1020]] : d.spans || (sure || d.set ? null : [[540, 1020]]), C = come(site, iso), S = C?.length ? C : all, k = step || 30, from = iso == at.iso ? at.min + 30 : -1, T = []; if (!S) return [];
  for (const [a, b] of S) for (let x = a; x + k <= b; x += k) if (x > from && (!min || all.some(([y, z]) => x >= y && x + min <= z))) T.push(x); if (!T.length || step && !soft) return T.map(clock);
  const P = PART.filter(([, a, b]) => T.filter(x => x >= a && x < b).length > 1).map(p => p[0]); return [...(P.length > 1 || soft ? P : []), ...(soft ? [] : T.map(clock))];
};
// The next days that have a time left, from `lead` days on, counted from the next time somebody's there to hear it
export const days = (site, lead = 0, step = 0, at = now(), want = 7, min = 0) => { const L = [], a = lead > 0 ? lead + apart(at.iso, there(site, at)) : 0; for (let i = a; i < a + 45 && L.length < want; i++) { const iso = add(at.iso, i); if (times(site, iso, step, at, min).length) L.push(iso); } return L; };
// The finished message
export const words = v => { const when = !v.iso ? '' : ` ${date(v.iso)}${!v.time ? '' : /\d/.test(v.time) ? ` at ${v.time}` : `, in the ${v.time.toLowerCase()}`}`; return [`Hi${v.name ? `, this is ${v.name}` : ''}. Can ${v.go ? 'you come' : 'I come in'}${when}?`, v.what && `For: ${v.what}`, v.where && `Where: ${v.where}`, v.phone && `My number: ${v.phone}`, v.note && `Note: ${v.note}`].filter(Boolean).join('\n'); };

export default (el, o, t) => {
  const { $, $$, esc, site } = t, f = $('form.book', el); if (!f) return; const box = $('.days', f), tbox = $('.times', f), id = Math.random().toString(36).slice(2, 7), at = now(), mem = keep('book'), was = mem.get() || {}, D = days(site, o.lead, o.step, at), pick = q => $(q + ' input:checked', f)?.value || '', K = ['name', 'where', 'phone', 'note'], E = k => $(`.field[name=${k}]`, f), val = k => E(k)?.value.trim() || '';
  const pill = (cls, k, v, on, inner) => `<label class="pick ${cls}"><input type="radio" name="${k}${id}" value="${esc(v)}"${on ? ' checked' : ''}><span>${inner}</span></label>`;
  // how long what they picked takes, in minutes. Longer than the longest day: they work that out together
  const min = () => { const m = +$('.b-what input:checked', f)?.dataset.min || o.min || 0; return m && days(site, o.lead, o.step, at, 1, m).length ? m : 0; };
  if (!D.length) $('.b-day', f).hidden = $('.b-time', f).hidden = true;
  const week = () => { const was = pick('.days'), L = days(site, o.lead, o.step, at, 7, min()), k = Math.max(0, L.indexOf(was)); box.innerHTML = L.map((iso, i) => pill('day', 'day', iso, i == k, `<i aria-hidden="true">${iso == at.iso ? 'Today' : NAME[weekday(iso)].slice(0, 3)}</i><b aria-hidden="true">${+iso.slice(8)}</b><span class="sr">${date(iso)}</span>`)).join(''); };
  const fill = () => { if (!D.length) return; const p = pick('.times'), T = times(site, pick('.days'), o.step, at, min()), k = Math.max(0, T.indexOf(p)); tbox.innerHTML = T.map((x, i) => pill('time', 'time', x, i == k, x)).join(''); tbox.scrollLeft = 0; }; box.addEventListener('change', fill); week(); fill(); $('.b-what', f).addEventListener('change', () => { if (D.length) { week(); fill(); } });
  const now_ = () => ({ go: o.go, what: pick('.b-what') || val('what'), iso: pick('.days'), time: pick('.times'), ...Object.fromEntries(K.map(k => [k, val(k)])) });
  if (was.what) { const r = $$('.b-what input', f).find(x => x.value == was.what); if (r) r.checked = true; else if (E('what')) E('what').value = was.what; } K.forEach(k => { if (was[k] && E(k)) E(k).value = was[k]; }); if (was.note) $('.b-more', f).open = true;
  carry($('.b-what', f), t); if (D.length && min()) { week(); fill(); }
  const there = k => E(k)?.getClientRects().length, seen = k => there(k) && !val(k), row = k => E(k).closest('p,fieldset');
  finish(f, t, { words: () => words(now_()), subject: () => `Asking for a time${D.length ? ', ' + date(pick('.days')) : ''}`, sent: () => { const { iso, time, go, ...v } = now_(); mem.set(v); }, missing: () => seen('what') ? [row('what'), 'What do you need?'] : seen('name') ? [row('name'), 'What’s your name?'] : o.go && seen('where') ? [row('where'), 'Put in the address.'] : there('phone') && val('phone') && !realPhone(val('phone')) ? [row('phone'), 'Put in the whole phone number, with the area code.'] : null });
};
