// The helpers every part gets as `h`, and where each button goes.
import fs from 'fs'; import path from 'path';
import { LINE, LOGO } from './icons.mjs';
import * as W from './client/when.js';
export const esc = s => String(s ?? '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const words = s => esc(s).replace(/&lt;(\/?b)&gt;/g, '<$1>'); // a headline may have <b> in it
export const plain = s => String(s ?? '').replace(/<[^>]+>/g, '');
// how big a picture is, without opening it
export const size = f => { const b = fs.readFileSync(f), k = b.toString('latin1', 12, 16); if (b.toString('latin1', 0, 4) == 'RIFF') { if (k == 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1]; if (k == 'VP8L') { const v = b.readUInt32LE(21); return [(v & 16383) + 1, (v >> 14 & 16383) + 1]; } return [b.readUInt16LE(26) & 16383, b.readUInt16LE(28) & 16383]; } if (b[0] == 0x89) return [b.readUInt32BE(16), b.readUInt32BE(20)]; if (b[0] == 0xff) for (let i = 2; i < b.length;) { if (b[i] != 0xff) { i++; continue; } const m = b[i + 1]; if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + b.readUInt16BE(i + 2); } throw Error(`Can’t read the size of ${f}. Run photo.py on it first.`); };

// What each button says when nobody changed it: [label, short, icon]
export const ACT = {
  call: ['Call', 'Call', 'phone'], text: ['Text us', 'Text', 'message-circle'], email: ['Email us', 'Email', 'mail'], directions: ['Directions', 'Find us', 'map-pin'], hours: ['Hours', 'Hours', 'clock'],
  book: ['Book a time', 'Book', 'calendar-days'], quote: ['Get a quote', 'Quote', 'file-text'], order: ['Order online', 'Order', 'shopping-bag'], services: ['Services', 'Services', 'clipboard-list'], menu: ['Menu', 'Menu', 'book-open'], prices: ['Prices', 'Prices', 'tag'],
  photos: ['Photos', 'Photos', 'images'], classes: ['Classes', 'Classes', 'calendar-days'], about: ['About us', 'About', 'users'], contact: ['Contact', 'Contact', 'message-circle'], people: ['Who you’ll meet', 'People', 'users'], faq: ['Questions', 'Questions', 'circle-help'], area: ['Where we go', 'Towns', 'map'], homes: ['Homes', 'Homes', 'house'], docs: ['Forms', 'Forms', 'file-text'],
};
// which parts answer which button
const PART = { hours: ['hours', 'find'], book: ['book'], quote: ['quote'], order: ['order'], services: ['list'], menu: ['list'], prices: ['list'], photos: ['photos', 'beforeafter'], classes: ['classes'], about: ['about', 'people'], contact: ['find', 'quote'], people: ['people'], faq: ['faq'], area: ['area'], homes: ['homes'], docs: ['docs'], directions: [] };
export const digits = n => String(n || '').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
export const SOCIAL = Object.keys(LOGO);
const good = u => /^https?:\/\//.test(u || '');

// The best way to break a headline in a box of W by H pixels, at most `max` lines and `cap` big. The owner’s own lines win when they’re nearly as good.
const BOX = { h1: { p: { W: 362, H: 210, cap: 66, max: 4 }, d: { W: 620, H: 350, cap: 118, max: 4 } }, h2: { p: { W: 362, H: 150, cap: 46, max: 3 }, d: { W: 620, H: 190, cap: 72, max: 2 } } };
const WEAK = /^(a|an|and|the|in|on|of|or|to|for|by|at|with|your|our|we|no|&|&amp;)$/i;
const lay = (L, K, { W, H, cap, max }, own) => {
  const T = L.flatMap(l => l.split(' ')), lh = parseFloat(K.letters.lh) || 1, ends = []; L.reduce((a, l) => (ends.push(a += l.split(' ').length), a), 0); let best;
  const seg = (a, b) => K.wide(T.slice(a, b).join(' ')), rate = cuts => { let a = 0, w = 0, bad = 0; for (const c of [...cuts, T.length]) { w = Math.max(w, seg(a, c)); if (c < T.length && WEAK.test(T[c - 1])) bad += .1; if (c == T.length && c - a == 1 && T[a].length < 4 && cuts.length) bad += .1; a = c; } const n = cuts.length + 1, size = Math.min(cap, W * .985 / w, H / n / lh), mine = cuts.length == ends.length - 1 && cuts.every((c, i) => c == ends[i]); const score = size * (1 - .035 * (n - 1) - bad + (mine ? own ? .14 : .05 : 0)) - w * .01; if (!best || score > best.score) best = { score, cuts, fit: +Math.min(98.5 / w, 100 * H / n / lh / W).toFixed(2) }; };
  const go = (from, cuts) => { rate(cuts); if (cuts.length < max - 1) for (let c = from + 1; c < T.length; c++) go(c, [...cuts, c]); };
  if (T.length <= 14) go(0, []); else rate(ends.slice(0, -1)); return { at: new Set(best.cuts), fit: best.fit };
};

// site = site.json with the gaps filled in. K = what the build knows (see build.mjs)
export default (site, K, page) => {
  const h = { esc, plain, site, pageId: page.id, root: page.id == 'home' ? '' : page.id == '404' ? '/' : '../', has: p => !!K.where(p), kind: K.kind, style: K.style, pages: K.pages };
  let n = 0; h.uid = () => `${page.id}-${++n}`;
  // A headline. It’s broken into lines twice, once for a phone (br.bp) and once for a computer (br.bd), so the words get as big as they can: --p and --d are the size that just fits, in % of the box, --h1 and --h2 are the most it may be.
  // Every line the owner wrote is also a span that knows its own width (--z), for a style that wants to stretch each line. cls 'fill' does that
  h.head = (L, tag = 'h2', cls = '', box) => {
    if (L == null || !L.length) return ''; if (!Array.isArray(L)) L = [L]; const q = L.map(l => 99 / K.wide(plain(l))), P = lay(L.map(plain), K, box?.p || BOX[tag]?.p || BOX.h2.p, 0), D = lay(L.map(plain), K, box?.d || BOX[tag]?.d || BOX.h2.d, 1); let n = 0;
    const last = L.length - 1, body = L.map((l, i) => `<span style="--z:${q[i].toFixed(2)}">${words(l).split(' ').map(w => { n++; return w + (P.at.has(n) ? '<br class="bp">' : '') + (D.at.has(n) ? '<br class="bd">' : ''); }).join(' ')}</span>`).join(' ');
    return `<${tag} class="hd${cls && ' ' + cls}" style="--s:${q.reduce((a, b) => a + Math.min(b, 42), 0).toFixed(2)};--m:${Math.min(...q).toFixed(2)};--n:${L.length};--p:${P.fit};--d:${D.fit}"><span class="w">${body}</span></${tag}>`;
  };
  h.icon = name => { K.icon(name); return `<svg class="ico" aria-hidden="true"><use href="#i-${name}"/></svg>`; };
  h.logo = (name, cls = '') => LOGO[name] ? `<svg${cls && ` class="${cls}"`} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${LOGO[name][1]}</svg>` : '';
  h.pic = (name, o = {}) => {
    const p = K.pic(name), alt = o.alt ?? site.photos?.find(x => x.file == name)?.alt ?? ''; const S = p.set.length > 1 ? ` srcset="${p.set.map(([f, w]) => `${h.root}${f} ${w}w`).join(', ')}" sizes="${o.sizes || '(min-width:900px) 50vw, 100vw'}"` : '';
    return `<img${o.cls ? ` class="${o.cls}"` : ''} src="${h.root}${p.set.at(-1)[0]}"${S} width="${p.w}" height="${p.h}" alt="${esc(alt)}"${o.eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async" draggable="false">`;
  };
  h.still = k => K.still?.(k); h.file = f => h.root + K.file(f); h.bytes = f => K.bytes(f);
  h.data = o => `<script type="application/json" class="data">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
  h.tel = x => 'tel:+1' + digits(x || site.phone); h.sms = (x, body) => `sms:+1${digits(x || site.text)}${body ? `?&body=${encodeURIComponent(body)}` : ''}`;
  h.mail = (body, subject) => `mailto:${site.email}${subject || body ? '?' + [subject && `subject=${encodeURIComponent(subject)}`, body && `body=${encodeURIComponent(body)}`].filter(Boolean).join('&') : ''}`;
  h.time = W.time; h.hoursText = d => W.hoursText(site, d); h.place = [site.at, site.town, [site.state, site.zip].filter(Boolean).join(' ')].filter(Boolean).join(', ');
  h.map = site.at ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${plain(site.full || site.name)}, ${h.place}`)}` : '';
  h.page = id => { if (id == 'home') return h.root || './'; if (id == page.id) return '#main'; return K.pages.some(p => p.id == id) ? `${h.root}${id}/` : ''; };
  const at = part => { const p = K.where(part, page.id); return !p ? '' : p == page.id ? '#' + part : `${h.page(p)}#${part}`; };
  h.href = id => {
    const own = site.actions?.[id]?.url; if (own) return own; const L = site;
    switch (id) {
      case 'call': return L.phone ? h.tel() : ''; case 'text': return L.text ? h.sms() : ''; case 'email': return L.email ? h.mail() : ''; case 'directions': return h.map;
      case 'book': if (good(L.book?.url)) return L.book.url; break; case 'quote': if (good(L.quote?.url)) return L.quote.url; break; case 'order': if (good(L.order?.url)) return L.order.url; break; case 'classes': if (good(L.classesUrl) && !K.where('classes')) return L.classesUrl; break;
      case 'services': case 'menu': case 'prices': { const p = K.pages.find(p => p.id == id && K.on(p.id).includes('list')); if (p) return p.id == page.id ? '#list' : h.page(p.id); const w = K.where('list', page.id); if (w && w != page.id && w != 'home' && K.on(w)[0] == 'list') return h.page(w); break; }
    }
    if (L.social?.[id]) return L.social[id]; const p = K.pages.find(p => p.id == id && K.on(p.id).length); if (p) return p.id == page.id ? '#main' : h.page(p.id); // the page with that name
    for (const part of PART[id] || []) { const u = at(part); if (u) return u; }
    if (id == 'hours' && Object.keys(L.hours || {}).length || id == 'contact') return '#foot'; if (id == 'order' && L.order?.how == 'call' && L.phone) return h.tel(); return '';
  };
  h.say = (id, short) => { const a = site.actions?.[id] || {}, d = ACT[id] || [LOGO[id]?.[0] || id, LOGO[id]?.[0] || id, 'arrow-up-right']; return short ? a.short || (a.label && a.label.length < 10 ? a.label : d[1]) : a.label || d[0]; };
  h.act = (id, o = {}) => { const u = h.href(id); if (!u) return ''; const t = o.label || h.say(id, o.short), out = /^https?:/.test(u), ic = o.icon === true ? site.actions?.[id]?.icon || ACT[id]?.[2] || 'arrow-up-right' : o.icon; return `<a class="${o.cls ?? 'btn'}" href="${esc(u)}" data-act="${id}"${out ? ' rel="noopener"' : ''}${o.style ? ` style="${o.style}"` : ''}>${ic ? LOGO[id] && o.icon === true ? h.logo(id, 'ico') : h.icon(ic) : ''}${o.raw || (ic ? `<span>${esc(t)}</span>` : esc(t))}</a>`; };
  // One line of real facts for a button: how many photos, which towns, the first few things on the list
  const few = (L, n = 3) => { L = L.filter(Boolean).map(plain); return L.length <= n ? L.join(', ') : `${L.slice(0, n - 1).join(', ')} and ${L.length - n + 1} more`; };
  h.hint = id => { const S = site, things = (S.list || []).filter(g => g.name).length > 1 ? S.list.map(g => g.name) : (S.list || []).flatMap(g => (g.items || []).map(i => i.name || i)); return { call: S.phone, text: S.text, email: S.email, directions: [S.at, S.town].filter(Boolean).join(', '), hours: '', book: S.book?.with ? `On ${S.book.with}` : '', order: S.order?.with ? `On ${S.order.with}` : '', quote: S.quote?.photos ? 'Send a photo' : '', services: few(things), menu: few(things), prices: few(things), photos: S.photos?.length ? `${S.photos.length} photos` : '', people: few((S.people || []).map(p => p.name.split(' ')[0])), area: few(S.area || []), docs: few((S.docs || []).map(d => d.name)), classes: few([...new Set((S.classes || []).map(c => c.group || c.name))]), faq: S.faq?.[0]?.[0] || '', about: '' }[id] || ''; };
  return h;
};
// the drawing of an icon: ours, or any one from the Lucide set
export const draw = name => { if (LINE[name]) return LINE[name]; const f = path.resolve('node_modules/lucide-static/icons', name + '.svg'); if (!/^[a-z0-9-]+$/.test(name) || !fs.existsSync(f)) throw Error(`There is no icon called “${name}”. The names are the files in node_modules/lucide-static/icons.`); return fs.readFileSync(f, 'utf8').replace(/<!--.*?-->/gs, '').replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, '').replace(/\s*\n\s*/g, '').trim(); };
