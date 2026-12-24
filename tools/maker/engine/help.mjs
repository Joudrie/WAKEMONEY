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

// site = site.json with the gaps filled in. K = what the build knows (see build.mjs)
export default (site, K, page) => {
  const h = { esc, plain, site, pageId: page.id, root: page.id == 'home' ? '' : page.id == '404' ? '/' : '../', has: p => !!K.where(p), kind: K.kind, style: K.style, pages: K.pages };
  let n = 0; h.uid = () => `${page.id}-${++n}`;
  // Every line knows how wide it is (--z = the size, in % of the box, that fills it), so a style can stretch it with plain CSS and nothing jumps
  h.head = (L, tag = 'h2', cls = '') => {
    if (L == null || !L.length) return ''; if (!Array.isArray(L)) L = [L]; const q = L.map(l => 99 / K.wide(plain(l)));
    return `<${tag} class="hd${cls && ' ' + cls}" style="--s:${q.reduce((a, b) => a + Math.min(b, 42), 0).toFixed(2)};--m:${Math.min(...q).toFixed(2)};--n:${L.length}">${L.map((l, i) => `<span style="--z:${q[i].toFixed(2)}">${words(l)}</span>`).join(' ')}</${tag}>`;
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
      case 'services': case 'menu': case 'prices': { const p = K.pages.find(p => p.id == id && K.on(p.id).includes('list')); if (p) return p.id == page.id ? '#list' : h.page(p.id); break; }
    }
    if (L.social?.[id]) return L.social[id]; const p = K.pages.find(p => p.id == id && K.on(p.id).length); if (p) return p.id == page.id ? '#main' : h.page(p.id); // the page with that name
    for (const part of PART[id] || []) { const u = at(part); if (u) return u; }
    if (id == 'hours' && Object.keys(L.hours || {}).length || id == 'contact') return '#foot'; if (id == 'order' && L.order?.how == 'call' && L.phone) return h.tel(); return '';
  };
  h.say = (id, short) => { const a = site.actions?.[id] || {}, d = ACT[id] || [LOGO[id]?.[0] || id, LOGO[id]?.[0] || id, 'arrow-up-right']; return short ? a.short || (a.label && a.label.length < 10 ? a.label : d[1]) : a.label || d[0]; };
  h.act = (id, o = {}) => { const u = h.href(id); if (!u) return ''; const t = o.label || h.say(id, o.short), out = /^https?:/.test(u), ic = o.icon === true ? site.actions?.[id]?.icon || ACT[id]?.[2] || 'arrow-up-right' : o.icon; return `<a class="${o.cls ?? 'btn'}" href="${esc(u)}" data-act="${id}"${out ? ' rel="noopener"' : ''}${o.style ? ` style="${o.style}"` : ''}>${ic ? LOGO[id] && o.icon === true ? h.logo(id, 'ico') : h.icon(ic) : ''}${o.raw || (ic ? `<span>${esc(t)}</span>` : esc(t))}</a>`; };
  return h;
};
// the drawing of an icon: ours, or any one from the Lucide set
export const draw = name => { if (LINE[name]) return LINE[name]; const f = path.resolve('node_modules/lucide-static/icons', name + '.svg'); if (!/^[a-z0-9-]+$/.test(name) || !fs.existsSync(f)) throw Error(`There is no icon called “${name}”. The names are the files in node_modules/lucide-static/icons.`); return fs.readFileSync(f, 'utf8').replace(/<!--.*?-->/gs, '').replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, '').replace(/\s*\n\s*/g, '').trim(); };
