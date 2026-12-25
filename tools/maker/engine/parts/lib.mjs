// Shared by the parts while the site is built: prices, the list cleaned up, and what the scripts need to know.
import { looks } from '../looks.mjs';
import { DAY, NAME, dayHours, WHEN, come, text } from '../client/when.js';
// A price as the owner wrote it → a list of prices. A bare number gets a dollar sign
export const prices = p => (Array.isArray(p) ? p : p == null || p === '' ? [] : [p]).map(x => typeof x == 'number' ? '$' + (x % 1 ? x.toFixed(2) : x) : String(x));
// '$1,250.50' → 1250.5, anything that isn’t one plain number → null
export const plain = p => { const m = /^\s*\$?\s*(\d{1,3}(?:,\d{3})+|\d+)(\.\d{1,2})?\s*$/.exec(p); return m ? +(m[1].replace(/,/g, '') + (m[2] || '')) : null; };
// The list with every shortcut filled in. An item can be just a name. only = names of groups, or { Pizza: 6, Subs: ['Italian', 'Meatball'] }. max = how many of each group, but one more is never left out. Without only it stops after the groups that make about two times max
export const groups = (site, { only, max } = {}) => {
  const by = only && !Array.isArray(only) ? only : null, names = by ? Object.keys(by) : only, L = (site.list || []).map(g => ({ ...g, name: g.name || '', cols: g.cols?.length ? g.cols : null, items: (g.items || []).map(x => typeof x == 'string' ? { name: x } : x).filter(x => x?.name).map(x => ({ ...withOnly(x), p: prices(x.price) })) }));
  if (names) for (const n of names) if (!L.some(g => g.name == n)) throw Error(`list: there is no group called “${n}”. There is: ${L.map(g => g.name).join(', ')}.`);
  const some = g => { const w = by?.[g.name], n = +w || max || 1e9; return !Array.isArray(w) ? g.items.length < n + 2 ? g.items : g.items.slice(0, n) : w.map(n => { const x = g.items.find(x => x.name == n); if (!x) throw Error(`list: there is no “${n}” in ${g.name}. There is: ${g.items.map(x => x.name).join(', ')}.`); return x; }); };
  const R = L.filter(g => (!names || names.includes(g.name)) && (g.items.length || g.note)).map(g => { const items = some(g); return { ...g, items, cut: g.items.length - items.length }; }).filter(g => g.items.length || (!max && g.note)); if (names || !max) return R;
  let n = 0; return R.filter((g, i) => { const k = Math.min(g.items.length, max), fits = !i || n + k <= max * 2; n = fits ? n + k : 1e9; return fits; });
};
// A phone number, an email or a web address in somebody's words is a link. Not inside a link, a button, a headline or the words of a message, not a fax, and not under a button that calls it already
const NUM = /(?<![\w-])(?:\(\d{3}\)[ \u00a0]?|\d{3}[-. ])\d{3}[-. ]\d{4}(?![\w-])|(?<![\w.@/-])[\w.+-]+@[\w-]+(?:\.[\w-]+)+|(?<![\w@./-])(?:https?:\/\/)?(?:[a-z0-9-]+\.)+(?:com|net|org|gov|edu|us|shop|info|biz|store)(?:\/[^\s<,;)”]*)?(?![\w@-])/gi, HOLD = /^(a|button|label|summary|legend|script|style|template|textarea|svg|h[1-6]|select|title)$/;
export const taps = html => { const L = [], near = {}; return String(html).split(/(<[^>]+>)/).map((t, at) => {
  const m = /^<(\/?)([a-z][a-z0-9]*)/i.exec(t); if (m) { const n = m[2].toLowerCase(), tel = /href="(tel:[^"]+)/.exec(t); if (tel) near[tel[1]] = at; if (m[1]) { if (L.at(-1) == n) L.pop(); } else if (!/\/>$/.test(t) && (HOLD.test(n) || L.at(-1) == n || /\b(b-say|q-far|q-no)\b/.test(t))) L.push(n); return t; }
  return L.length ? t : t.replace(NUM, (w, i) => { const x = w.replace(/[.]+$/, ''), end = w.slice(x.length); if (/\bfax:?\s*$/i.test(t.slice(0, i))) return w; const u = /@/.test(x) ? `mailto:${x}` : /^[(\d][\d() .\u00a0-]+$/.test(x) ? `tel:+1${x.replace(/\D/g, '')}` : /^http/i.test(x) ? x : `https://${x}`; if (at - near[u] < 14) return w; return `<a class="in-say" href="${u}"${/^http/i.test(u) ? ' target="_blank" rel="noopener"' : ''}>${x}</a>${end}`; });
}).join(''); };
// One page, one name: the button, the menu and the title of a page say the same thing. What doesn't, in words for whoever builds the site
const root = s => new Set(bare(String([].concat(s || []).join(' '))) && [].concat(s || []).join(' ').toLowerCase().replace(/[’']s?\b/g, '').split(/[^a-z]+/).filter(w => w.length > 2 && !/^(the|and|our|your|you|for|with|from|what|get|here|all|how|who|are|can)$/.test(w)).map(w => w.replace(/(ing|es|s|e)$/, '')));
export const names = (site, pages, h) => ['quote', 'book', 'order'].flatMap(a => {
  const A = site.actions?.[a], to = (h?.href(a) || '').split(/[#?]/)[0].replace(/^(\.{0,2}\/)+|\/$/g, ''), p = pages.find(p => p.id != 'home' && p.id == to), said = [...new Set([A?.label, A?.short].filter(Boolean))], url = site[a]?.url; if (!said.length || url) return []; const pic = said.find(s => /^(our |the )?(pictures?|photos?|pics|gallery|our work)$/i.test(s.trim())); if (pic) return [`The button “${pic}” goes to a form, and people expect pictures there. Say what it does: “Send pictures”.`];
  if (!p) return []; const L = [['the button', said.join(' or ')], ['the menu', p.nav], ['the title', p.head]].filter(x => root(x[1]).size), off = L.some(([, x], i) => L.some(([, y], k) => k > i && ![...root(x)].some(w => root(y).has(w)))); return off ? [`One page, one name: ${L.map(([w, x]) => `${w} says “${[].concat(x).join(' ')}”`).join(', ')}.`] : [];
});
// The way to a page is in the menu once: an entry that goes where the button next to it goes, under another name, isn't there
export const oneWay = x => x.replace(/<header class="top[\s\S]*?<\/header>|<div class="tbar[\s\S]*?<\/div>/g, H => { const b = [...H.matchAll(/<a class="btn main" href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map(m => [m[1], bare(m[2]).toLowerCase()]); return !b.length ? H : H.replace(/(<nav[^>]*>)([\s\S]*?)(<\/nav>)/, (_, o, n, c) => o + n.replace(/<a (?:aria-current="page" )?href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g, (m, u, w) => b.some(([v, l]) => v == u && l != bare(w).toLowerCase()) && !m.startsWith('<a class') && !/^(#|\.\/$)/.test(u) ? '' : m) + c); });
// When nobody picks up though they're open, for next to a Call button: the owner's own sentence from hoursNote, else made from break. '' = nobody said
const LUNCH = /\blunch\b|\bphones?\b.{0,40}\b(off|down|nobody|no one)\b|\bnobody (picks up|answers)\b/i, NAMES = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' };
export const phoneOff = site => { const own = String(site.hoursNote || '').split(/(?<=[.!])\s+/).find(t => LUNCH.test(t)); if (own) return own.trim().replace(/\.$/, ''); const B = site.break, say = v => [].concat(v || []).map(t => { const [a, b] = String(t).split('-'); return a && b ? `${hm(a)} to ${hm(b)}` : ''; }).filter(Boolean).join(' and '); if (!B) return ''; if (typeof B != 'object' || Array.isArray(B)) return say(B) && `Phones are off ${say(B)}`; const L = Object.entries(B).map(([d, v]) => [NAMES[d], say(v)]).filter(x => x[0] && x[1]), one = new Set(L.map(x => x[1])).size < 2; return !L.length ? '' : `Phones are off ${one ? `${L[0][1]}${L.length < 5 ? `, ${L.map(x => x[0]).join(' and ')}` : ''}` : L.map(x => `${x[0]} ${x[1]}`).join(', ')}`; };
const hm = t => { const [h, m] = t.trim().split(':').map(Number); return `${h % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''}`; };
// The first class to try, when the site has a form or a booking page for that: { id, free, what }. what = class, lesson, week. null = there's none
const TRIAL = /\btr(?:y|ial)\b|\bfirst (?:class|lesson|session)\b|\bfree (?:\w+ )?(?:class|lesson|session|week|day)\b/i;
export const trial = (site, h) => { for (const id of ['quote', 'book']) { const f = site[id]; if (!f || !h.href?.(id)) continue; const t = [h.label?.(id), f.label, f.words, ...(h.pages || []).filter(p => p.id == id || p.parts?.some(x => [].concat(x)[0] == id)).flatMap(p => [p.nav, ...[].concat(p.head || [])])].join(' '); if (id == 'quote' && f.type == 'try' || site.first == id && TRIAL.test(t)) return { id, free: /\bfree\b/i.test(t), what: (/\bfree (?:\w+ )?(class|lesson|session|week|day)\b/i.exec(t)?.[1] || 'class').toLowerCase() }; } return null; };
// What a second kid saves, from the list: “Second kid in the family: 10% off”
const KIN = /\b(?:second|2nd|third|other|another|extra|additional)\b.{0,24}\b(?:kids?|child(?:ren)?|students?|dancers?|brothers?|sisters?)\b|\bsiblings?\b|\bfamily discount\b/i;
export const secondKid = site => { if (site.wants?.prices === 0) return ''; for (const g of [].concat(site.list || [])) for (const i of g?.items || []) { const t = [i?.name, i?.note].filter(Boolean).join(', '); if (!KIN.test(t) || i.guess || Array.isArray(i.price)) continue; if (i.price) return `${i.name}: ${typeof i.price == 'number' ? '$' + i.price : i.price}`; if (/%|\$\d|\bhalf\b|\bfree\b/i.test(t)) return t; } return ''; };
// Under the title of a page: when nobody picks up, if it says to call. What a second kid saves, if it has the form for the first class
export const callFirst = (x, p, site, h) => { const t = /\bcall\b/i.test(p.say || '') && site.phone && phoneOff(site), T = p.id != 'home' && trial(site, h), k = T && !KIN.test(p.say || '') && (p.id == T.id || p.parts?.some(q => [].concat(q)[0] == T.id)) ? secondKid(site) : '', L = [t && ['p-off', t], k && ['p-deal', k]].filter(q => q && !x.includes(h.esc(q[1]))).map(q => `<p class="${q[0]}">${h.esc(q[1].replace(/\.$/, ''))}.</p>`).join(''); return !L ? x : /<p class="say"/.test(x) ? x.replace(/<p class="say"[^>]*>[\s\S]*?<\/p>/, m => m + L) : x.replace(/<\/h1>/, m => m + L); };
// One headline: a section that would say the page's title again has none. prep: once, or once(site, o, h) inside a prep
const said = s => [].concat(s || []).join(' ').replace(/\s+/g, ' ').trim().toLowerCase();
export const title = h => { const id = h.here?.() ?? 'home', p = id != 'home' && h.pages?.find(p => p.id == id); return p ? said(p.head || p.nav || p.id) : ''; };
export const once = (site, o, h) => { if (said(o.head) && said(o.head) == title(h)) o.head = ''; return site; };
export const sameHead = (o, h, name) => !!said(name) && said(name) == (said(o.head) || title(h));
// Languages they speak, site.speaks: [{ say, lang }]. The owner's own sentence, with its language on it, so a phone reads it out right. The build puts it under the first screen, on contact and at the bottom of every page
export const speaks = (site, h) => [].concat(site.speaks || []).filter(x => x?.say).map(x => `<p class="speaks" lang="${h.esc(x.lang || 'en')}"${guess(x, x.say, h)}>${h.esc(x.say)}</p>`).join('');
// Somebody's own part that already prints the section's headline or say: then the build doesn't print it again
const bare = x => String(x).replace(/<[^>]+>|\s+/g, '');
export const twice = (x, words, h, tag = 'p') => { const w = bare(h.esc([].concat(words || []).join(' '))); return !!w && [...String(x).matchAll(new RegExp(`<(${tag})\\b[^>]*>([\\s\\S]*?)</\\1>`, 'gi'))].some(m => bare(m[2]) == w); };
// Towns the owner said no to: a name in `left` with a reason like “they don't go there, it's too far”
export const never = site => Object.entries(site.left || {}).filter(([k, v]) => /^[A-Z][a-z’']+( [A-Z][a-z’']+){0,2}$/.test(k) && /\btoo far\b|\b(don.t|do not|doesn.t|won.t|not|never) (go|travel|serve|drive|work|come|cover|plow|deliver)\b|\bout of (the|their|our) (area|way)\b/i.test(v) && ![].concat(site.area || []).includes(k)).map(([k]) => k);
// A choice for only some towns: { Plowing: { in: ['North Reading'], say: 'We only plow in North Reading.' } }. The owner's words (then) win when they name the town
const DOES = /^(plow|mow|tow|haul|paint|clean|wash|groom|board|walk|sand|install|repair|seed|deliver|cater)ing$/i;
export const justIn = (site, W, then = {}) => Object.fromEntries(W.map(w => {
  const n = Array.isArray(w) ? w[0] : w?.name || w, only = onlyOf(site, w), own = then?.[n]?.say ?? (typeof then?.[n] == 'string' ? then[n] : ''), v = DOES.exec(n)?.[1]; let r = /\b(not|except|no)\b/i.test(only) ? '' : only;
  const IN = [...new Set([...[].concat(site.area || []), site.town].filter(Boolean).map(String))].sort((a, b) => b.length - a.length).filter(t => { const x = r.replace(new RegExp(`\\b${t.replace(/[^\w ]/g, '.')}\\b`, 'i'), ' '), hit = x != r; r = x; return hit; });
  return [n, IN.length && { in: IN, say: IN.some(t => own.includes(t)) ? own : me(site, v ? `We only ${v.toLowerCase()} in ${and(IN.map(mid))}.` : `${n}: only in ${and(IN.map(mid))}.`) }];
}).filter(x => x[1]));
// A photo that isn't for the full width: small: 1 in site.json, or “no” in photos/look.txt (soft, hazy). few = too few dots by itself. How many pixels it may be drawn from
let LOOK; export const soft = (site, f) => { const n = String(f).replace(/\.(webp|jpe?g|png)$/i, ''); LOOK ??= looks(process.cwd()) || {}; return !!LOOK[n]?.small || (site.photos || []).some(p => p?.small && p.file == n); };
// A style that picks a photo by itself (photo, next to a form or the hours) gets only sharp ones, and never the one in the title again. words = what it should show
export const sharp = (site, h, o, words = '') => {
  if (h.style != 'photo' || o.photo || !(site.photos || []).some(p => !p.hide && soft(site, p.file))) return site; const W = words.toLowerCase().split(/[^a-z]+/).filter(w => w.length > 3), there = f => String(h.first || '').includes(/data-full="([^"]+)"/.exec(h.pic(f))?.[1] || '\0');
  const L = site.photos.filter(p => !p.hide && !soft(site, p.file) && p.file != site.about?.photo && !there(p.file)), s = p => W.filter(w => `${p.say} ${p.alt} ${p.file}`.toLowerCase().includes(w)).length * 3 + (h.shape(p.file) == 'tall'); const one = [...L].sort((a, b) => s(b) - s(a))[0]; if (one && 'hours' in (site || {}) && words == ROOM) o.photo = one.file; return { ...site, photos: one ? [one] : [] };
};
export const ROOM = 'shop place room front office building table';
export const dots = (site, f, w) => soft(site, f) ? Math.min(w, 640) : w;
// Something to tell whoever builds the site, once
const told = new Set(); export const tell = s => { if (!told.has(s)) { told.add(s); console.log('Look at: ' + s); } };
export const slug = s => String(s).toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'x';
export const guess = (x, words, h) => x?.guess ? ` data-guess="${h.esc(words)}"` : '';
export const sr = s => `<span class="sr">${s}</span>`;
// A place in the middle of a sentence: “About 20 minutes around” gets a small letter, “North Reading” keeps its big one
export const mid = t => /^(About|Around|Within|Up|Anywhere|Everywhere|Anything|All|Any|Most|Mostly|Some|The|A|An|Nearby|Near|Close|Towns?|Other|More|Just|Also|Beyond|Past|From|Between|Every|And|In|By|(North|South|East|West) of)\b/.test(t) ? t[0].toLowerCase() + t.slice(1) : t;
export const and = (L, w = 'and') => L.length < 2 ? L.join('') : `${L.slice(0, -1).join(', ')} ${w} ${L.at(-1)}`;
// The size a picture really is, read from the finished <img>
export const size = img => { const g = k => +(new RegExp(`\\s${k}="(\\d+)"`).exec(img) || [])[1] || 0; return [g('width') || 4, g('height') || 3]; };
// What the scripts need to reach the shop, and to know when it’s open
export const reach = site => ({ name: site.name, call: site.phone || '', text: site.text || '', email: site.email || '' });
export const clock = site => ({ hours: site.hours || {}, holidays: site.holidays || [] });
// A link to the page that has all of it, for a short version on another page. '' when there isn't one
export const whole = (h, id, label) => { const u = h.href(id); return u && u[0] != '#' && !/^(https?|tel|sms|mailto):/.test(u) ? `<p class="more">${h.act(id, { cls: 'btn', label })}</p>` : ''; };
// The spot of every group on the page with the whole list, and a link to one of them. '' when no group has that name
export const spots = L => { const n = {}; return L.map(g => { const s = 'l-' + (g.name.toLowerCase().replace(/\W+/g, '-') || 'x'); n[s] = (n[s] || 0) + 1; return n[s] > 1 ? `${s}-${n[s]}` : s; }); };
export const spot = (site, h, name) => { const L = groups(site), i = L.findIndex(g => g.name && g.name == name), u = h.href(h.kind?.list || 'services'); return i < 0 || !u ? '' : u.split('#')[0] + '#' + spots(L)[i]; };
// Lines that each go somewhere, with an arrow: [{ name, say, to }]. to = a group of the list, a page, a button of the site, or 'page#spot'. A page that has the list, and a group with this name: straight to that group
export const lines = (site, h, L) => {
  const list = (h.href(h.kind?.list || 'services') || '').split('#')[0], find = x => { const [p, s] = String(x.to).split('#'), u = s && ['quote', 'book'].includes(p) && h.href(p) ? h.href(x.to) : s ? h.page(p) && `${h.page(p).split('#')[0]}#${s}` : spot(site, h, x.to) || h.page(p) || h.href(p); if (!u) throw Error(`“${x.to}” isn’t a group of the list, a page or a button.`); return !s && u.split('#')[0] == list && spot(site, h, x.name) || u; };
  return `<ul class="goes">${L.map(x => { const u = x.to && find(x), T = u ? 'a' : 'div'; return `<li><${T}${u ? ` href="${h.esc(u)}"` : ''}><span class="g-t">${h.esc(x.name)}</span>${x.say ? `<span class="g-s">${h.esc(x.say)}</span>` : ''}${u ? h.icon('arrow-right') : ''}</${T}></li>`; }).join('')}</ul>`;
};
// The week, days with the same hours together, days nobody told us about too: [{ days, name, spans, appt }]. spans: null = we don't know, appt = by appointment
export const week = site => { const R = []; for (const i of [1, 2, 3, 4, 5, 6, 0]) { const { spans, appt } = dayHours({ hours: site.hours }, `2026-02-0${i + 1}`), c = comes(site, DAY[i]), k = JSON.stringify([spans, appt, c]), l = R.at(-1); if (l && l.k == k) l.D.push(i); else R.push({ k, spans, appt, come: c, D: [i] }); } return R.map(r => ({ days: r.D.map(i => DAY[i]), name: r.D.length == 7 ? 'Every day' : r.D.length == 1 ? NAME[r.D[0]] : `${NAME[r.D[0]]} ${r.D.length == 2 ? 'and' : 'to'} ${NAME[r.D.at(-1)]}`, spans: r.spans, appt: r.appt, come: r.come })); };
// When people can come that day, in words: 'drop off 8 to 9:30', '' when there's nothing special
export const comes = (site, day) => { const C = come({ hours: site.hours, come: site.come }, `2026-02-0${DAY.indexOf(day) + 1}`), L = site.come?.label; return C?.length ? `${L[0].toLowerCase() + L.slice(1)} ${text(C).replace(/^Noon/, 'noon')}` : ''; };
// What to say where the hours would be, for a place that only gave a note: 'By appointment', or the note when it’s short. '' when there are hours, or nothing to say
export const noHours = site => { const n = String(site.hoursNote || '').trim(); return !n || DAY.some(d => site.hours?.[d]) ? '' : /appointment/i.test(n) ? 'By appointment' : n.length < 27 ? n.replace(/\.$/, '') : ''; };
// Our own sentences for an owner who works alone (site.voice: 'I'): we → I, us → me, our → my
const ME = { We: 'I', we: 'I', Our: 'My', our: 'my', Us: 'Me', us: 'me' };
export const me = (site, s) => site?.voice != 'I' ? s : s.replace(/\b[Ww]e’re\b/g, 'I’m').replace(/\b(We|we|Our|our|Us|us)\b/g, w => ME[w]);
// A price away from its list has to say what it's for: 'Cheese pizza, small'. x = an item, g = its group
const ONE = { pizzas: 'pizza', calzones: 'calzone', subs: 'sub', sandwiches: 'sandwich', salads: 'salad', wraps: 'wrap', burgers: 'burger', soups: 'soup', bowls: 'bowl', platters: 'platter', plates: 'plate' };
export const fullName = (g, x) => { const size = Array.isArray(x.price) && x.price.length > 1 && g.cols?.[0], k = slug(g.name), one = ONE[k] || (Object.values(ONE).includes(k) ? k : ''); return !size ? x.name : `${x.name}${one && !slug(x.name).split('-').some(w => w == one || ONE[w] == one) ? ` ${one}` : ''}, ${size.toLowerCase()}`; };
// The same site for a first screen that shows a few prices by themselves: every price is one price, and its name says the size
// 'from $45' is only true with its note: 'Mowing, that’s a small yard'. sizes = 1 for a style that shows every size itself (clean)
export const fromNote = (x, price = x?.price) => /^\s*(from|starting|about|up from)\b/i.test([].concat(price ?? '')[0]) && x?.note ? String(x.note).split(/[.!?](?:\s|$)/)[0].replace(/^(That|It|This|A|An|The|For|Up|Most|Small|If|When|Depends|Per|With)(?=[\s’])/, w => w.toLowerCase()) : '';
export const onePrice = (site, sizes) => !site.list ? site : { ...site, list: site.list.map(g => ({ ...g, items: g.items.map(x => { const n = typeof x == 'object' && fromNote(x); return n ? { ...x, name: `${x.name}, ${n}` } : !sizes && Array.isArray(x.price) && x.price.length > 1 ? { ...x, name: fullName(g, x), price: x.price.find(p => p !== '' && p != null) } : x; }) })) };
// Things they only do in some places, or for some people: only: 'North Reading only' on an item of the list or on a choice of a form. [[name, only]]
export const onlys = site => { const R = new Map(); for (const x of [...(site.list || []).flatMap(g => g.items || []), ...[site.quote?.what, site.book?.what].flatMap(w => [].concat(w || []))]) if (x?.name && x.only) R.set(x.name, x.only); return [...R]; };
export const onlyOf = (site, w) => w?.only || onlys(site).find(([n]) => n == (Array.isArray(w) ? w[0] : w?.name || w))?.[1] || '';
export const withOnly = x => x?.only && !String(x.note || '').toLowerCase().includes(String(x.only).toLowerCase()) ? { ...x, note: [String(x.note || '').replace(/\.$/, ''), x.only].filter(Boolean).join('. ') } : x;
// What a section, a row or a button only says some of the time. from, until = dates ('12-01' = every year), when = 'open' or 'before 10:00', else = what a line says the rest of the time, for = what it's about, for the form it goes to. Goes on the tag, parts/every.mjs and client/every.js do the rest
export const marks = (h, x) => {
  if (!x || typeof x != 'object' || Array.isArray(x)) return ''; const bad = s => { throw Object.assign(Error(s), { known: 1 }); }, D = /^(\d{4}-)?\d\d-\d\d$/; for (const k of ['from', 'until']) if (x[k] && !D.test(x[k])) bad(`${k}: “${x[k]}” has to look like 2026-12-01, or 12-01 for every year.`); if (x.when && !WHEN.test(x.when)) bad(`when: “${x.when}” has to be "open" or like "before 10:00".`);
  return `${x.from || x.until ? ` data-timed="${x.from || ''}|${x.until || ''}" hidden` : ''}${x.when ? ` data-while="${x.when}"${x.else ? ` data-else="${h.esc(x.else)}"` : ''}` : ''}${x.for ? ` data-for="${h.esc(x.for)}"` : ''}`;
};
// When the kitchen stops, from site.kitchen or read from the note under the hours
export const kitchen = site => { if (site.kitchen != null) return site.kitchen; const m = /kitchen[^.]*?(\d+) ?min/i.exec(site.hoursNote || ''); return m ? +m[1] : undefined; };
// A sentence of the owner with links in it: 'Order online, or call the store'
export const linked = (h, text) => { let s = h.esc(text); for (const [id, re] of [['order', /\border online\b/i], ['call', /\bcall (?:the (?:store|shop|office)|us|me)\b/i], ['text', /\btext (?:the (?:store|shop|office)|us|me)\b/i]]) { const u = h.href(id); if (u && u[0] != '#') s = s.replace(re, w => `<a href="${h.esc(u)}" data-act="${id}"${/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ''}>${w}</a>`); } return s; };
// Two buttons that do the same thing: the same address, or "Text us" next to a form that only writes a text
export const same = (site, a, b, h) => a == b || !!h && h.href(a) == h.href(b) || [a, b].includes('quote') && site.quote?.type == 'ask' && !/^https?:/.test(site.quote.url || '') && [a, b].includes(site.text ? 'text' : site.email ? 'email' : 'call');
// The ages a class is for: [3, 4], from ages, or read from who: 'Ages 7 to 9', '11 and up', 'Grownups'. null = it doesn't say, so it's for everybody
export const KID = /\b(kids?|child(ren)?|teens?|youth|junior|toddlers?|bab(y|ies)|grades?)\b/i, GROWN = /adult|grown|all ages|any age|every(one|body)/i;
export const ages = c => {
  if (c.ages != null) { const L = [].concat(c.ages).map(Number); return L.length < 2 ? [L[0], L[0]] : [Math.min(...L), Math.max(...L)]; } const s = String(c.who || ''), all = [c.name, c.group, s].join(' '), y = n => Math.floor(n / 12); let m;
  if (/month/i.test(s)) return (m = /(\d+)\s*(?:to|-|–)\s*(\d+)\s*month/i.exec(s)) ? [y(m[1]), y(m[2])] : (m = /(\d+)\s*months?\s*(?:to|-|–)\s*(\d+)/i.exec(s)) ? [y(m[1]), +m[2]] : null; if (/\bgrades?\b/i.test(s)) return null;
  // “11 and up” in a class for kids or teens stops at 17, unless it says grownups
  if (m = /(\d+)\s*(?:\+|(?:and|or|&) (?:up|older|over))/i.exec(s)) return [+m[1], m[1] > 15 || GROWN.test(all) ? 99 : 17]; if (m = /(\d+)\s*(?:to|-|–|and|or|&)\s*(?:adult|grown)/i.exec(s)) return [+m[1], 99]; if (m = /(\d+)\s*(?:to|-|–|and|or|&)\s*(\d+)/i.exec(s)) return [+m[1], +m[2]]; if (m = /under (\d+)/i.exec(s)) return [0, m[1] - 1]; if (m = /\bages? (\d+)/i.exec(s)) return [+m[1], +m[1]];
  // no number: the words, in who first and then in its name
  for (const t of [s, all]) { const g = /adult|grown/i.test(t), n = /teen/i.test(t); if (g) return n ? [13, 99] : KID.test(t) ? null : [18, 99]; if (n) return [13, 17]; } return null;
};
// What a button to a number says: whose number it is. 'Call Northgate Towing'
export const callWho = (site, n) => { const d = x => String(x).replace(/\D/g, '').slice(-10), w = [].concat(site.phones || []).find(x => x?.label && d(x.number) == d(n))?.label; return !w ? `Call ${n}` : /^(call|text)\b|\?$/i.test(w) ? w : `Call ${w}`; };
// The parts on the page that's being made
export const onPage = (h, site, part) => { if (h.on) return h.on(part); const id = h.here?.() ?? h.pageId, p = id == 'home' ? site.home : h.pages?.find(p => p.id == id) || site.pages?.find(p => p.id == id); return (p?.parts || []).some(x => (Array.isArray(x) ? x[0] : x) == part); };
