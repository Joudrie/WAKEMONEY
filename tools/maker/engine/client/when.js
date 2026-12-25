// One clock for the whole site: the time in Massachusetts, the hours of any day, and "Open now, until 5". Works in node and in the browser.
export const DAY = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'], NAME = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const ZONE = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
const utc = iso => new Date(iso + 'T12:00Z');
export const weekday = iso => utc(iso).getUTCDay();
export const add = (iso, n) => { const d = utc(iso); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const apart = (a, b) => Math.round((utc(b) - utc(a)) / 864e5);
// { iso: '2026-12-24', day: 4, min: 930 }, min = minutes since midnight
export const now = (at = new Date()) => { const p = Object.fromEntries(ZONE.formatToParts(at).map(x => [x.type, x.value])), iso = `${p.year}-${p.month}-${p.day}`; return { iso, day: weekday(iso), min: +p.hour * 60 + +p.minute }; };
// 'Friday, December 25', 'January 4 to 8' or 'December 28 to January 2'
export const dates = (a, b) => !b || b <= a ? date(a) : `${date(a).split(', ')[1]} to ${a.slice(0, 7) == b.slice(0, 7) ? +b.slice(8) : date(b).split(', ')[1]}`;
// 'Friday, December 25'. short = 'Fri, Dec 25'
export const date = (iso, short) => { const [, m, d] = iso.split('-'), w = NAME[weekday(iso)], M = MONTH[m - 1]; return short ? `${w.slice(0, 3)}, ${M.slice(0, 3)} ${+d}` : `${w}, ${M} ${+d}`; };

const mins = s => { const m = /^\s*(\d{1,2})(?::(\d\d))?\s*$/.exec(s); if (!m || m[1] > 30 || m[2] > 59) throw Error(`Hours: can’t read “${s}”. Write them like 9:00-17:00.`); return m[1] * 60 + +(m[2] || 0); };
// 1020 or '17:00' → '5', '5:30', 'noon', 'midnight'. ap = 1 adds am or pm
export const time = (t, ap) => { const n = typeof t == 'number' ? t : mins(t), m = n % 1440, h = Math.floor(m / 60), r = m % 60; if (m == 720) return 'noon'; if (!m) return 'midnight'; return ((h + 11) % 12 + 1) + (r ? ':' + String(r).padStart(2, '0') : '') + (ap ? h < 12 ? ' am' : ' pm' : ''); };
// '8:00-17:00' → [480, 1020]. Past midnight goes over 1440
export const span = s => { const p = String(s).split(/\s*[-–]\s*/); if (p.length != 2) throw Error(`Hours: can’t read “${s}”. Write them like 9:00-17:00.`); const a = mins(p[0]), b = mins(p[1]); return [a, b <= a ? b + 1440 : b]; };
// 'appt' instead of hours: that day is by appointment
export const appt = L => [].concat(L)[0] == 'appt';
const spans = L => L == null ? null : appt(L) ? [] : L.map(span).sort((a, b) => a[0] - b[0]);
// Without a year ('12-25') a holiday is every year. Only for these three. The others need their year, and end with it
export const FIXED = ['12-25', '01-01', '07-04'];
const every = on => /^\d\d-\d\d$/.test(on || '');
// The same list with the years written out, ten years on. Days in a row for the same reason are one line
const joined = L => { const R = [], same = (a, b) => (a.name || '') == (b.name || '') && (a.say || '') == (b.say || '') && JSON.stringify(a.hours) == JSON.stringify(b.hours); for (const x of [...L].sort((a, b) => (a?.on || '') < (b?.on || '') ? -1 : 1)) { const l = R.at(-1), end = l && (l.until || l.on); if (l?.on && x?.on && !every(x.on) && same(l, x) && x.on <= add(end, 1)) R[R.length - 1] = { ...l, until: (x.until || x.on) > end ? x.until || x.on : end }; else R.push(x); } return R; };
export const yearly = (L, from = now().iso) => joined([].concat(L || []).flatMap(x => { if (!every(x?.on)) return x; if (!FIXED.includes(x.on)) throw Object.assign(Error(`holidays: “${x.on}” needs a year, like ${from.slice(0, 4)}-${x.on}. Only December 25, January 1 and July 4 can go without.`), { known: 1 }); return Array.from({ length: 11 }, (_, i) => ({ ...x, on: `${+from.slice(0, 4) + i}-${x.on}` })).filter(x => x.on >= from); }));
const said = (site, iso) => (site.holidays || []).find(x => every(x.on) ? x.on == iso.slice(5) : x.on <= iso && iso <= (x.until || x.on));
// When the kitchen stops, in minutes since midnight of that day. site.kitchen: 15 = that many minutes before closing, '21:45', or { fri: '21:45' }
const stops = (site, iso, [a, b]) => { const K = site.kitchen, k = K && typeof K == 'object' ? K[DAY[weekday(iso)]] : K; if (k == null || k === '') return null; const m = typeof k == 'number' ? b - k : mins(k), e = m < a ? m + 1440 : m; return e > a && e < b ? e : null; };
// The phones are off for a while, though they're open. site.break: '12:00-13:00', or { mon: '12:00-13:00' }. When they're back, in minutes, or null
const quiet = (site, iso, min) => { const B = site.break, b = B && typeof B == 'object' && !Array.isArray(B) ? B[DAY[weekday(iso)]] : B; return [].concat(b || []).map(span).find(([a, e]) => min >= a && min < e)?.[1] ?? null; };
// When people can come, where that isn't all day: site.come { label: 'Drop off', hours: '8:00-9:30', after: 'Pick up' }. hours also by day: { tue: '8:00-9:30' }, or two stretches in a list. Only within the opening hours of that day. null = nothing special that day
export const come = (site, iso) => { const C = site.come; if (!C?.label || !C.hours) return null; const d = dayHours(site, iso); if (!d.spans?.length || d.set) return d.set || !d.spans ? null : []; const H = typeof C.hours == 'object' && !Array.isArray(C.hours) ? C.hours[DAY[d.day]] : C.hours, L = [].concat(H ?? []).map(span).sort((a, b) => a[0] - b[0]).filter(([a, b]) => d.spans.some(([x, y]) => a < y && b > x)); return L.length ? L : null; };
// from and until of a section, a line or a button: '2026-12-01', or '12-01' for every year (then it may go over New Year)
export const inTime = ({ from = '', until = '' }, iso) => { const y = s => /^\d\d-\d\d$/.test(s), a = from.slice(-5), b = until.slice(-5), d = iso.slice(5); return y(from) || y(until) ? a && b && a > b ? d >= a || d <= b : (!a || d >= a) && (!b || d <= b) : (!from || iso >= from) && (!until || iso <= until); };
// when: 'open' = they're open and somebody picks up the phone. 'before 10:00' = that, and it's not 10 yet
export const WHEN = /^(open|before (\d{1,2}:\d\d))$/;
export const isNow = (site, when, at = now()) => { const o = open(site, at), b = WHEN.exec(when)?.[2]; return o.on && !o.quiet && (!b || at.min < mins(b)); };
const easter = y => { const a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - (b >> 2) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * (c >> 2) - h - c % 4) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114; return `${y}-0${Math.floor(n / 31)}-${String(n % 31 + 1).padStart(2, '0')}`; };
// The five days most places close. 'Christmas Day' when the owner never said what they do that day and they'd be open by the usual hours, else ''. Nothing on the site says open or closed then
export const unsure = (site, iso) => { const [y, m, d] = iso.split('-').map(Number), w = weekday(iso), H = site.hours?.[DAY[w]], name = m == 1 && d == 1 ? 'New Year’s Day' : m == 7 && d == 4 ? 'July 4' : m == 11 && w == 4 && d > 21 && d < 29 ? 'Thanksgiving' : m == 12 && d == 25 ? 'Christmas Day' : (m == 3 || m == 4) && iso == easter(y) ? 'Easter Sunday' : ''; return name && H?.length && !appt(H) && !said(site, iso) ? name : ''; };
// Why they're closed, when the owner said why. “Holiday” or “Break” isn't a reason
export const reason = x => /^((the|a) )?(holidays?|closed|closing|closure|break|days? off)$/i.test(x?.name || '') ? '' : x?.name || '';
// The first day after this one that they're open, '' when we don't know. shut = the whole sentence: 'Closed February 14 to 16. Open again Wednesday, February 17.'
export const back = (site, iso) => { for (let i = 1; i < 22; i++) { const d = dayHours(site, add(iso, i)); if (!d.appt && !d.spans) return ''; if (d.spans.length) return d.iso; } return ''; };
export const again = (site, x) => { const b = back(site, x.until || x.on); return b ? `Open again ${date(b)}` : ''; };
export const shut = (site, x) => { const n = reason(x), b = n && !(x.until > x.on) ? '' : again(site, x); return `Closed ${dates(x.on, x.until)}${n ? `, for ${n}` : ''}.${b ? ` ${b}.` : ''}`; };
// A holiday can be one day (on) or several (on, until). The hours of one date. spans: [] = closed, null = we don't know
export const dayHours = (site, iso) => { const o = said(site, iso), u = unsure(site, iso), H = u ? null : o ? o.hours : (site.hours || {})[DAY[weekday(iso)]]; return { iso, day: weekday(iso), name: o ? reason(o) : u, set: !!o || !!u, unsure: !!u, appt: appt(H), spans: spans(H) }; };
const cap = s => s && s[0].toUpperCase() + s.slice(1);
// The next day somebody's there to hear about it: today until closing time, after that the next day they're open
export const there = (site, at = now()) => { let d = at.iso; for (let i = 0; i < 40; i++, d = add(d, 1)) { const { spans: L, appt } = dayHours(site, d); if (!L || appt || L.length && (d != at.iso || at.min < L.at(-1)[1])) return d; } return at.iso; };
export const allDay = L => L?.length == 1 && L[0][1] - L[0][0] >= 1440;
// '8 to 5', '11 to 2, 5 to 9', 'Noon to 8', 'Closed', '' when we don't know
export const text = L => L == null ? '' : !L.length ? 'Closed' : allDay(L) ? 'Open 24 hours' : cap(L.map(([a, b]) => `${time(a)} to ${time(b)}`).join(', '));
export const hoursText = (site, day) => appt(site.hours?.[day]) ? 'By appointment' : text(spans((site.hours || {})[day]));

// The words for right now. { known, on, soon, until, next, name, long, short }. long: 'Open until 6 pm', 'Closed for Christmas. Opens tomorrow at 9 am'. short leaves out what isn't needed. Both are '' when today's hours aren't known: then nothing is claimed
export const open = (site, at = now()) => {
  const none = { known: false, on: false, soon: false, until: null, next: null, name: '', long: '', short: '' }, T = dayHours(site, at.iso), Y = dayHours(site, add(at.iso, -1)), late = Y.spans?.find(([, b]) => at.min < b - 1440);
  const cur = late ? [late[0] - 1440, late[1] - 1440] : T.spans?.find(([a, b]) => at.min >= a && at.min < b);
  if (cur) { // runs on over midnight into the next day's hours, for places that never close
    let end = cur[1], iso = at.iso, n = 0; while (end >= 1440 && n < 8) { iso = add(iso, 1); const j = dayHours(site, iso).spans?.find(([a]) => a <= end - 1440); if (!j) break; end = j[1]; n++; }
    const stop = n ? null : stops(site, late ? add(at.iso, -1) : at.iso, late || cur), food = stop == null ? null : late ? stop - 1440 : stop;
    const back = quiet(site, at.iso, at.min); if (back != null) { const say = n || back < end ? `Phones are back at ${time(back, 1)}` : `Phones are off. Open until ${time(end, 1)}`; return { ...none, known: true, on: true, quiet: true, word: 1, until: time(end, 1), name: T.name, long: say, short: say }; }
    if (food != null && at.min >= food - 45) { const say = at.min < food ? `Kitchen open until ${time(food, 1)}` : `Kitchen’s closed, open until ${time(end, 1)}`; return { ...none, known: true, on: true, soon: true, word: 1, until: time(end, 1), name: T.name, long: say, short: say }; }
    const C = !late && come(site, at.iso); if (C?.length && !n) {
      const L = site.come.label, on = C.find(([a, b]) => at.min >= a && at.min < b), next = C.find(([a]) => a > at.min), A = String(site.come.after || '').replace(/,?\s*(until|till|by|to)\s.*$/i, ''), stay = time(end, 1), R = { ...none, known: true, on: true, soon: end - at.min <= 45, word: 1, until: stay, name: T.name };
      if (on) return { ...R, until: time(on[1], 1), sign: L, long: `${L} now, until ${time(on[1], 1)}`, short: `${L} until ${time(on[1], 1)}` };
      if (next) return { ...R, sign: A && at.min > C[0][0] ? A : 'Open', long: `${L} from ${time(next[0], 1)}`, short: `${L} from ${time(next[0], 1)}` };
      const say = A ? `${A} until ${stay}` : `Open until ${stay}, ${L[0].toLowerCase() + L.slice(1)} ended at ${time(C.at(-1)[1], 1)}`; return { ...R, sign: A || 'Open', long: say, short: A ? say : `Open until ${stay}` };
    }
    const all = n > 6 || allDay([cur]), soon = !all && !n && end - at.min <= 45, say = all ? 'Open 24 hours' : `${soon ? 'Closing at' : 'Open until'} ${time(end, 1)}`; return { ...none, known: true, on: true, soon, until: all ? null : time(end, 1), name: T.name, long: say, short: say };
  }
  if (T.unsure) { const say = `${T.name}: hours may be different`; return { ...none, name: T.name, long: say, short: say }; } if (!T.spans) return none; if (T.appt) return { ...none, name: T.name, long: 'By appointment today', short: 'By appointment today' };
  const off = !T.spans.length && !T.unsure && said(site, at.iso), out = { ...none, known: true, name: T.name }, why = off && T.name ? `Closed for ${T.name}` : off && !(off.until > off.on) ? 'Closed today' : 'Closed'; if (off?.until > off?.on && !T.name && again(site, off)) { const b = back(site, off.until), d = dayHours(site, b), t = time(d.spans[0][0], 1), i = apart(at.iso, b), say = `Opens ${i == 1 ? 'tomorrow' : i < 7 ? NAME[d.day] : date(b).split(', ')[1]} at ${t}`; return { ...out, next: { iso: b, day: d.day, in: i, at: t }, long: `Closed. ${say}`, short: say }; }
  // a day nobody told us about, or one by appointment, doesn't hide the next day they're surely open. “Closed now. Opens Monday at 8 am. Saturday by appointment”
  const A = [], also = s => !A.length ? s : `${s.replace(/^Closed(?=\.|$)/, 'Closed now')}. ${A.length > 1 ? `${A.slice(0, -1).join(', ')} and ${A.at(-1)}` : A[0]} by appointment`;
  for (let i = 0; i < 15; i++) { const d = i ? dayHours(site, add(at.iso, i)) : T; if (i && i < 7 && d.appt) A.push(NAME[d.day]); if (!d.spans) continue; const s = d.spans.find(([a]) => i || a > at.min); if (!s) continue; const C = come(site, d.iso)?.[0], from = C && `${site.come.label[0].toLowerCase() + site.come.label.slice(1)} from ${time(C[0], 1)}`; if (from) { const w = !i ? 'today' : i == 1 ? 'tomorrow' : i < 7 ? NAME[d.day] : date(d.iso).split(', ')[1]; return { ...out, next: { iso: d.iso, day: d.day, in: i, at: time(C[0], 1) }, long: also(`${why}. Opens ${w}, ${from}`), short: `Opens ${w}, ${from}` }; } const when = `${!i ? '' : i == 1 ? 'tomorrow ' : i < 7 ? NAME[d.day] + ' ' : date(d.iso).split(', ')[1] + ' '}at ${time(s[0], 1)}`; return { ...out, next: { iso: d.iso, day: d.day, in: i, at: time(s[0], 1) }, long: also(`${why}. Opens ${when}`), short: i ? `Opens ${when}` : `Closed. Opens ${when}` }; }
  return { ...out, long: also(why == 'Closed' ? 'Closed now' : why), short: why == 'Closed' ? 'Closed now' : why };
};
