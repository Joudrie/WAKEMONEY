// Asking for a time: shows only the days and times they’re open, and writes the message as you pick.
import { now, add, dayHours, date, time, NAME, MONTH, DAY } from './when.js';
import { sender, keep } from './send.js';
const PART = [['morning', 'Morning', 0, 720], ['afternoon', 'Afternoon', 720, 1020], ['evening', 'Evening', 1020, 1800]];
// The next days they’re open, from `lead` days on. free = the stretches still ahead that day. If we don’t know any hours, every day is listed and marked unsure
export const days = (site, lead = 1, at = now(), want = 14) => {
  const sure = DAY.some(d => site.hours?.[d]), out = [];
  for (let i = Math.max(0, lead); i < lead + 45 && out.length < want; i++) { const iso = add(at.iso, i), d = dayHours(site, iso); let free = d.spans; if (!sure && !d.name) free = [[540, 1020]]; if (!free?.length) continue; if (!i) free = free.map(([a, b]) => [Math.max(a, Math.ceil((at.min + 30) / 30) * 30), b]); free = free.filter(([a, b]) => b - a >= 30); if (free.length) out.push({ iso, day: d.day, free, sure }); }
  return out;
};
export const parts = d => PART.filter(([, , a, b]) => d.free.some(([x, y]) => Math.min(y, b) - Math.max(x, a) >= 60));
export const times = d => d.free.flatMap(([a, b]) => { const L = []; for (let t = Math.ceil(a / 30) * 30; t <= b - 30; t += 30) L.push(t); return L; });
// The finished message
export const words = v => { const when = !v.iso ? '' : [date(v.iso), v.at != null ? `at ${time(v.at, 1)}` : v.part ? `in the ${v.part}` : ''].filter(Boolean).join(', ').replace(', at', ' at'); return [`Hi${v.name ? `, this is ${v.name}` : ''}. Can ${v.go ? 'you come' : 'I come in'}${when && ' ' + when}?`, v.what && `For: ${v.what}`, v.where && `Where: ${v.where}`, v.phone && `My number: ${v.phone}`, v.note && `Note: ${v.note}`].filter(Boolean).join('\n'); };

export default (el, data, t) => {
  const { $, $$ } = t, f = $('form', el); if (!f) return; const box = $('.p-book-days', f), pbox = $('.p-book-parts', f), at = f.elements.at, step = n => $(`[data-step=${n}]`, f), mem = keep('book'), was = mem.get() || {};
  const D = days(data, data.lead), S = sender($('.send', el), data.to, { subject: () => `Asking for a time${v().iso ? ', ' + date(v().iso) : ''}`, after: () => mem.set(save()) }), radio = (name, value, inner, cls) => { const l = document.createElement('label'), i = document.createElement('input'); l.className = cls; i.type = 'radio'; i.name = name; i.value = value; l.append(i, ...inner); return l; }, sp = (tag, s) => { const e = document.createElement(tag); e.textContent = s; return e; }, val = n => { const e = f.elements[n]; return e?.type == 'radio' ? e.checked ? e.value : '' : (e?.value || '').trim(); };
  const today = now().iso; box.append(...D.map(d => { const l = radio('day', d.iso, [sp('small', d.iso == today ? 'Today' : NAME[d.day].slice(0, 3)), sp('b', +d.iso.slice(8)), sp('small', MONTH[+d.iso.slice(5, 7) - 1].slice(0, 3))], 'ask-day'); l.firstChild.setAttribute('aria-label', date(d.iso)); return l; }));
  const v = () => ({ go: data.go, what: val('what'), iso: val('day'), part: val('at') ? '' : val('part'), at: val('at') ? +val('at') : null, name: val('name'), where: val('where'), phone: val('phone'), note: val('note') }), save = () => ({ what: val('what'), name: val('name'), where: val('where'), phone: val('phone'), note: val('note') });
  const fill = () => { const d = D.find(d => d.iso == val('day')) || D.reduce((a, x) => parts(x).length > parts(a).length ? x : a, D[0]); if (!d) return; const p = val('part'), a = val('at'), P = parts(d), T = times(d), noAny = P.length < 2; pbox.replaceChildren(...(P.length ? P : [['any', 'Any time']]).map(([k, n]) => { const l = radio('part', k == 'any' ? '' : k, [sp('span', n)], 'chip'); if (k == p) l.firstChild.checked = true; return l; })); pbox.hidden = noAny; at.previousElementSibling.classList.toggle('vh', noAny); at.replaceChildren(...[['', noAny ? 'Any time that day' : 'No exact time'], ...T.map(x => [x, time(x, 1)])].map(([k, n]) => { const o = sp('option', n); o.value = k; if (String(k) == a) o.selected = true; return o; })); };
  const draw = () => { const x = v(), multi = !pbox.hidden; const miss = !x.what ? ['what', 'First, what do you need?'] : !x.iso ? ['day', 'Pick a day.'] : multi && !x.part && x.at == null ? ['time', 'Pick a time of day.'] : !x.name ? ['name', 'What’s your name?'] : data.go && !x.where ? ['where', 'Where should we come?'] : null; S.set(words(x), miss && [step(miss[0]), miss[1]]); };
  if (!D.length) { step('day').hidden = step('time').hidden = true; }
  for (const k in was) if (was[k] && f.elements[k] && 'value' in f.elements[k]) { if (f.elements[k] instanceof RadioNodeList || f.elements[k].type == 'radio') { const r = $$(`[name=${k}]`, f).find(x => x.value == was[k]); if (r) r.checked = true; } else f.elements[k].value = was[k]; }
  f.addEventListener('input', e => { if (e.target.name == 'day') fill(); if (e.target.name == 'part') at.value = ''; if (e.target.name == 'at' && at.value) $$('[name=part]', f).forEach(r => { r.checked = false; }); draw(); mem.set(save()); }); f.addEventListener('submit', e => { e.preventDefault(); $('.send', el).scrollIntoView({ block: 'center', behavior: t.still ? 'instant' : 'smooth' }); });
  fill(); draw();
};
