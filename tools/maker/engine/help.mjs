// `h`: the helpers every section and every style gets, and where each button goes. Names and markup are the ones the styles are drawn on.
import fs from 'fs'; import path from 'path'; import * as C from './color.mjs';
import { LINE, LOGO } from './icons.mjs';
export const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'], LONG = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' };
export const esc = s => String(s ?? '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const plain = s => String(s ?? '').replace(/<[^>]+>/g, '');
export const arr = x => x == null || x === '' ? [] : [].concat(x);
export const digits = n => String(n || '').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
export const time = t => { let [h, m] = t.split(':'); h = +h; return h == 12 && +m == 0 ? 'noon' : h % 24 == 0 && +m == 0 ? 'midnight' : `${h % 12 || 12}${+m ? ':' + m : ''}`; };
export const span = H => arr(H).includes('appt') ? 'By appointment' : arr(H).length ? (x => x[0].toUpperCase() + x.slice(1))(arr(H).map(s => /^0?0:00-(24:00|23:59)$/.test(s) ? '24 hours' : s.split('-').map(time).join(' to ')).join(', ')) : 'Closed';
export const and = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
// how big a picture is, without opening it
export const size = f => { const b = fs.readFileSync(f), k = b.toString('latin1', 12, 16); if (b.toString('latin1', 0, 4) == 'RIFF') { if (k == 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1]; if (k == 'VP8L') { const v = b.readUInt32LE(21); return [(v & 16383) + 1, (v >> 14 & 16383) + 1]; } return [b.readUInt16LE(26) & 16383, b.readUInt16LE(28) & 16383]; } if (b[0] == 0x89) return [b.readUInt32BE(16), b.readUInt32BE(20)]; if (b[0] == 0xff) for (let i = 2; i < b.length;) { if (b[i] != 0xff) { i++; continue; } const m = b[i + 1]; if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + b.readUInt16BE(i + 2); } throw Error(`Can’t read the size of ${f}. Run photo.py on it first.`); };


// the drawing of an icon: engine/icons, ours, or any one from the Lucide set
const drawn = {}; export const draw = n => drawn[n] ??= (() => {
  const own = `${import.meta.dirname}/icons/${n}.txt`; if (fs.existsSync(own)) return fs.readFileSync(own, 'utf8').trim(); if (LINE[n]) return LINE[n]; const f = path.resolve('node_modules/lucide-static/icons', n + '.svg');
  if (!/^[a-z0-9-]+$/.test(n) || !fs.existsSync(f)) throw Object.assign(Error(`There’s no icon called “${n}”. The names are the files in node_modules/lucide-static/icons.`), { known: 1 }); return fs.readFileSync(f, 'utf8').replace(/<!--.*?-->/gs, '').replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, '').replace(/\s*\n\s*/g, '').trim();
})();
const good = u => /^https?:\/\//.test(u || '');

// site = site.json with the gaps filled in. K = what the build knows: { kind, LIST, style, pages, on(pageId) → names of the sections it has, pic(name), file(name), bytes(name), about(name), piece(h) }
export default (site, K, page) => {
  const root = page.id == 'home' ? '' : page.id == '404' ? '/' : '../', W = site.wants || {}, no = k => W[k] === 0 || W[k] === false, url = id => id == page.id ? '#main' : id == 'home' ? root || './' : `${root}${id}/`;
  const at = id => K.pages.some(p => p.id == id) ? url(id) : '', has = q => K.pages.some(p => K.on(p.id).includes(q));
  // the page that shows a section: this one, the one named after it, the one that starts with it, or any other
  const where = q => { const L = K.pages.filter(p => K.on(p.id).includes(q)), p = (!['list', 'photos'].includes(q) && L.find(p => p.id == page.id)) || L.find(p => p.id == page.id && p.id != 'home') || L.find(p => p.id == q) || (q == 'hours' && L.find(p => p.id == 'contact')) || L.find(p => p.id != 'home' && K.on(p.id)[0] == q) || L.find(p => p.id != 'home') || L[0]; return !p ? '' : p.id == page.id ? '#' + q : K.on(p.id)[0] == q && p.id != 'home' ? url(p.id) : `${url(p.id)}#${q}`; };
  const place = [site.at, site.town, [site.state || 'MA', site.zip].filter(Boolean).join(' ')].filter(Boolean).join(', '), map = site.at ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${plain(site.full || site.name)}, ${place}`)}` : '';
  const tel = n => 'tel:+1' + digits(n || site.phone), sms = (n, w) => `sms:+1${digits(n || site.text)}${w ? `?&body=${encodeURIComponent(w)}` : ''}`, list = at('menu') || at('prices') || at('services') || where('list'), out = (id, q = id) => !no(id) && (good(site[id]?.url) ? site[id].url : where(q));
  const ACT = {
    call: ['Call', 'phone', site.phone && tel()], text: ['Text us', 'message-square', site.text && sms()], email: ['Email', 'mail', site.email && 'mailto:' + site.email], directions: ['Directions', 'map-pin', map],
    hours: ['Hours', 'clock', site.hours && (where('hours') || '#foot')], book: ['Book a time', 'calendar-days', out('book')], quote: site.quote?.type == 'ask' ? ['Write to us', 'mail', out('quote'), 'Write'] : ['Get a quote', 'file-pen', out('quote')], order: ['Order', 'shopping-bag', out('order') || (site.order?.how == 'call' && site.phone && tel())],
    menu: ['Menu', 'utensils', list], prices: ['Prices', 'tag', list], services: ['Services', 'list', list], photos: ['Photos', 'image', where('photos') || where('beforeafter')], classes: ['Classes', 'calendar-days', good(site.classesUrl) ? site.classesUrl : where('classes')], about: ['About', 'users', at('about') || where('about')], people: ['The team', 'users', where('people')], contact: ['Contact', 'map-pin', at('contact') || where('hours') || '#foot'],
    faq: ['Questions', 'circle-question-mark', where('faq')], area: ['Where we work', 'map', where('area')], homes: ['Homes', 'house', where('homes')], docs: ['Forms', 'file-text', where('docs')], gift: ['Gift cards', 'gift', site.gift], jobs: ['Jobs', 'briefcase', site.jobs],
    ...Object.fromEntries(Object.keys(LOGO).map(k => [k, [k == 'youtube' ? 'YouTube' : k == 'tiktok' ? 'TikTok' : k == 'linkedin' ? 'LinkedIn' : k[0].toUpperCase() + k.slice(1), k, good(site.social?.[k]) && site.social[k]]])),
  };
  const href = id => site.actions?.[id]?.url || ACT[id]?.[2] || at(id) || '';
  const icon = n => LOGO[n] && !fs.existsSync(`${import.meta.dirname}/icons/${n}.txt`) ? `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="fill:currentColor;stroke:none">${LOGO[n][1]}</svg>` : `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${draw(n)}</svg>`;
  let uid = 0; const h = {
    esc, plain, time, span, and, icon, href, tel, sms, map, root, site, C, kind: K.kind, LIST: K.LIST, contrast: C.contrast, pageId: page.id, pages: K.pages, style: K.style, has, on: q => K.on(page.id).includes(q), page: at, uid: () => 'u' + ++uid, here: () => page.id, wants: k => W[k],
    head: (L, tag = 'h2', cls = 'hd') => arr(L).length ? `<${tag} class="${cls}">${arr(L).map(l => `<span>${esc(l)}</span>`).join(' ')}</${tag}>` : '',
    pic: (n, { alt, sizes = '100vw', cls = '', eager = 0, focus } = {}) => { const p = K.pic(n), a = K.about(n), big = p.set.at(-1); return `<img${cls ? ` class="${cls}"` : ''} src="${root}${(p.set.find(([, w]) => w >= 900) || big)[0]}"${p.set.length > 1 ? ` srcset="${p.set.map(([f, w]) => `${root}${f} ${w}w`).join(', ')}" sizes="${sizes}"` : ''} width="${p.w}" height="${p.h}" alt="${esc(alt ?? a.alt ?? '')}" data-full="${root}${big[0]}"${focus || a.focus ? ` style="object-position:${esc(focus || a.focus)}"` : ''}${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`; },
    shape: n => { const { w, h: q } = K.pic(n); return w / q > 1.15 ? 'wide' : w / q < .87 ? 'tall' : 'square'; }, tone: n => K.about(n).tone,
    label: id => site.actions?.[id]?.label || ACT[id]?.[0] || id, short: id => site.actions?.[id]?.short || (site.actions?.[id]?.label?.length < 11 && site.actions[id].label) || { book: 'Book', quote: 'Quote', text: 'Text', order: 'Order', people: 'Team', area: 'Towns' }[id] || ACT[id]?.[0] || h.label(id),
    act: (id, { cls = 'btn', label, icon: ic = 1, short = 0 } = {}) => { const u = href(id); if (!u) return ''; return `<a class="${cls}" href="${esc(u)}" data-act="${id}"${id == 'call' ? ' data-fact="phone"' : ''}${good(u) ? ' target="_blank" rel="noopener"' : ''}>${ic ? icon(typeof ic == 'string' ? ic : site.actions?.[id]?.icon || ACT[id]?.[1] || 'arrow-right') : ''}<span>${esc(label || (short ? h.short(id) : h.label(id)))}</span></a>`; },
    data: o => `<script type="application/json" class="data">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`, hoursText: d => site.hours?.[d] ? span(site.hours[d]) : '', file: f => root + K.file(f), bytes: f => K.bytes(f),
    mail: (body, subject) => `mailto:${site.email}${subject || body ? '?' + [subject && `subject=${encodeURIComponent(subject)}`, body && `body=${encodeURIComponent(body)}`].filter(Boolean).join('&') : ''}`,
    // days with the same hours together: [{ days, name, say }]
    week: () => { if (K.visits) return [{ days: ['visits'], name: 'Visits', say: K.visits }]; const R = []; for (const d of DAYS) { if (!site.hours?.[d]) continue; const say = span(site.hours[d]), l = R.at(-1); if (l && l.say == say && DAYS.indexOf(l.days.at(-1)) == DAYS.indexOf(d) - 1) l.days.push(d); else R.push({ days: [d], say }); } return R.map(r => ({ ...r, name: r.days.length == 7 ? 'Every day' : r.days.length == 1 ? LONG[r.days[0]] : r.days.length == 2 ? `${LONG[r.days[0]]} and ${LONG[r.days[1]]}` : `${LONG[r.days[0]]} to ${LONG[r.days.at(-1)]}` })); },
    openNow: (long = 0, cls = '') => site.hours ? `<a class="now ${cls}" href="${esc(href('hours') || '#hours')}" data-live><span class="dot" aria-hidden="true"></span><span data-open${long ? '="long"' : ''}>See our hours</span></a>` : '',
    place: () => site.at ? `${esc(site.at)}, ${esc(site.town)}` : esc(site.town || ''), name: () => site.logo?.file ? h.pic(site.logo.file, { alt: plain(site.name), cls: site.logo.plate ? 'logo on-plate' : 'logo', sizes: '200px', eager: 1 }) : `<span>${esc(site.name)}</span>`,
    piece: (o) => K.piece?.(h, o) || '', nav: () => K.pages.filter(p => p.id != 'home' && p.nav !== 0).map(p => `<a href="${url(p.id)}"${page.id == p.id ? ' aria-current="page"' : ''}>${esc(p.nav || p.id[0].toUpperCase() + p.id.slice(1))}</a>`).join(''),
    // one line of real facts for a button: how many photos, which towns, the first few things on the list
    hint: id => { const few = (L, n = 3) => { L = L.filter(Boolean).map(plain); return L.length <= n ? L.join(', ') : `${L.slice(0, n - 1).join(', ')} and ${L.length - n + 1} more`; }, S = site, things = arr(S.list).filter(g => g.name).length > 1 ? S.list.map(g => g.name) : arr(S.list).flatMap(g => arr(g.items).map(i => i.name || i)); return { call: S.phone, text: S.text, email: S.email, directions: S.at ? `${S.at}, ${S.town}` : '', book: S.book?.with ? `On ${S.book.with}` : '', order: S.order?.with ? `On ${S.order.with}` : '', quote: S.quote?.photos ? 'Send a photo' : '', services: few(things), menu: few(things), prices: few(things), photos: S.photos?.length ? `${S.photos.length} photos` : '', people: few(arr(S.people).map(p => p.name.split(' ')[0])), area: few(arr(S.area)), docs: few(arr(S.docs).map(d => d.name)), classes: few([...new Set(arr(S.classes).map(c => c.group || c.name))]) }[id] || ''; },
  };
  return h;
};
