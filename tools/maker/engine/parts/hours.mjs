// Hours, address, phone and directions together: the thing people come for. Open now, today and the holidays are painted by client/every.js.
import { week, guess, noHours, callWho } from './lib.mjs';
import { dates, text, dayHours, appt, DAY } from '../client/when.js';
const cap = s => s[0].toUpperCase() + s.slice(1);
// Another number they want people to call, and whose it is. site.phones: [{ number, label: 'Northgate Towing', say }]. A plain number in there may be on the page, but isn't shown here
export const phones = (site, o, h) => { const L = [].concat(site.phones || []).filter(x => x?.number && x.label); return L.length ? `<div class="v-also">${L.map(x => `<p>${x.say ? `<span>${h.esc(x.say)}</span>` : ''}<a class="btn" href="${h.tel(x.number)}" data-fact="phone">${h.icon('phone')}<span>${h.esc(callWho(site, x.number))}</span></a><span class="v-num2">${h.esc(x.number)}</span></p>`).join('')}</div>` : ''; };
// Where they are and how to reach them. Used here and in find
export const where = (site, h) => {
  const city = [site.town, [site.state || 'MA', site.zip].filter(Boolean).join(' ')].filter(Boolean).join(', '), ask = !site.at && !site.area?.length;
  return `<div class="v-find">${site.at ? `<address data-fact="address"><b>${h.esc(site.at)}</b><br>${h.esc(city)}</address>` : ask ? '' : `<p class="v-area"><b>We come to you</b><br>${h.esc(h.and(site.area))}</p>`}${site.spot ? `<p class="spot">${h.esc(site.spot)}</p>` : ''}${site.at ? `<button type="button" class="v-copy" data-copy="${h.esc(`${site.at}, ${city}`)}">Copy the address</button>` : ''}${site.phone ? `<p class="v-tel">${h.act('call', { cls: 'tel', label: site.phone, icon: 0 })}</p>` : ''}${phones(site, {}, h)}${site.email ? `<p class="v-mail"><a href="mailto:${h.esc(site.email)}" data-act="email" data-fact="email">${h.esc(site.email).replace('@', '<wbr>@')}</a></p>` : ''}<div class="row">${h.act('directions', { cls: 'btn' })}${site.text ? h.act('text', { cls: 'btn' }) : ''}</div></div>`;
};
// The holidays, for a style that draws its own hours too. client/every.js shows each one two weeks before
export const holidays = (site, h) => (site.holidays || []).filter(x => x.on).sort((a, b) => a.on < b.on ? -1 : 1).map(x => { const d = x.hours ? dayHours(site, x.on) : {}, s = d.spans; return `<p class="holiday" data-on="${h.esc(x.on)}" data-until="${h.esc(x.until || x.on)}" data-live hidden><b>${h.esc(cap(x.name || 'Holiday'))}, ${dates(x.on, x.until)}:</b> ${d.appt ? 'by appointment' : s ? text(s).replace(/^(Closed|Open|Noon)/, c => c.toLowerCase()) : site.phone ? 'call to check' : 'ask us'}</p>`; }).join('');
// The days in a table. Used in the hours section and next to a form
export const table = (site, h) => { const ask = site.phone ? 'Call to check' : 'Ask us'; return `<table class="week" data-fact="hours"><caption class="sr">Opening hours</caption>${week(site).map(d => `<tr data-days="${d.days.join(' ')}"><th scope="row">${d.name}</th><td>${d.appt ? 'By appointment' : d.spans ? text(d.spans) : ask}</td></tr>`).join('')}</table>`; };
export const nowLine = '<p class="now" data-live><span class="dot" aria-hidden="true"></span><span data-open="long">Hours</span></p>';
// Only a note and no hours: the note is the headline, and what’s after its first sentence goes under it
export const note = (site, h) => { const n = String(site.hoursNote || '').trim(), m = /^(.{4,64}?)[.!]\s+(\S.*)$/s.exec(n), big = m ? m[1] : n.length < 70 ? n.replace(/\.$/, '') : noHours(site) || 'Hours'; return `<p class="v-big">${h.esc(big)}</p>${m || big != n.replace(/\.$/, '') ? `<p class="h-note">${h.esc(m ? m[2] : n)}</p>` : ''}`; };
export const known = site => week(site).some(d => d.spans);
// mine: hours that only this one can say, so a style that draws its own steps aside (photo only wraps this one). after: what goes under a style's own
export default { mine: (site, o, h) => h?.style != 'photo' && (DAY.some(d => appt(site.hours?.[d])) || (!known(site) && !!site.hoursNote)), after: phones, html(site, o, h) {
  const K = known(site); if (!K && !site.hoursNote && !site.at) return ''; const act = K ? '' : [site.first, 'book', 'quote', 'call', 'text', 'email'].find(a => ['book', 'quote', 'call', 'text', 'email'].includes(a) && h.href(a));
  return `<div class="visit">${K || site.hoursNote ? `<div class="v-hours${K ? '' : ' no-hours'}"${guess(site.hours, 'hours', h)}>${K ? `${nowLine}${holidays(site, h)}${table(site, h)}${site.hoursNote ? `<p class="h-note">${h.esc(site.hoursNote)}</p>` : ''}` : `${note(site, h)}${holidays(site, h)}${act ? `<div class="row">${h.act(act, { cls: 'btn main' })}</div>` : ''}`}</div>` : ''}${where(site, h)}${o.photo ? `<div class="v-pic">${h.pic(o.photo, { sizes: 'auto, (min-width: 900px) 40vw, 100vw' })}</div>` : ''}</div>`;
} };
