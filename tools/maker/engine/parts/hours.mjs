// Hours, address, phone and directions together: the thing people come for. Open now, today and the holidays are painted by client/every.js.
import { week, guess } from './lib.mjs';
import { dates, text, dayHours } from '../client/when.js';
const cap = s => s[0].toUpperCase() + s.slice(1);
// Where they are and how to reach them. Used here and in find
export const where = (site, h) => {
  const city = [site.town, [site.state || 'MA', site.zip].filter(Boolean).join(' ')].filter(Boolean).join(', '), ask = !site.at && !site.area?.length;
  return `<div class="v-find">${site.at ? `<address data-fact="address"><b>${h.esc(site.at)}</b><br>${h.esc(city)}</address>` : ask ? '' : `<p class="v-area"><b>We come to you</b><br>${h.esc(h.and(site.area))}</p>`}${site.spot ? `<p class="spot">${h.esc(site.spot)}</p>` : ''}${site.at ? `<button type="button" class="v-copy" data-copy="${h.esc(`${site.at}, ${city}`)}">Copy the address</button>` : ''}${site.phone ? `<p class="v-tel">${h.act('call', { cls: 'tel', label: site.phone, icon: 0 })}</p>` : ''}${site.email ? `<p class="v-mail"><a href="mailto:${h.esc(site.email)}" data-act="email" data-fact="email">${h.esc(site.email).replace('@', '<wbr>@')}</a></p>` : ''}<div class="row">${h.act('directions', { cls: 'btn' })}${site.text ? h.act('text', { cls: 'btn' }) : ''}</div></div>`;
};
// The holidays, for a style that draws its own hours too. client/every.js shows each one two weeks before
export const holidays = (site, h) => (site.holidays || []).filter(x => x.on).sort((a, b) => a.on < b.on ? -1 : 1).map(x => { const s = x.hours ? dayHours(site, x.on).spans : null; return `<p class="holiday" data-on="${h.esc(x.on)}" data-until="${h.esc(x.until || x.on)}" data-live hidden><b>${h.esc(cap(x.name || 'Holiday'))}, ${dates(x.on, x.until)}:</b> ${s ? text(s).replace(/^(Closed|Open|Noon)/, c => c.toLowerCase()) : site.phone ? 'call to check' : 'ask us'}</p>`; }).join('');
export default { html(site, o, h) {
  const W = week(site), known = W.some(d => d.spans), ask = site.phone ? 'Call to check' : 'Ask us'; if (!known && !site.hoursNote && !site.at) return '';
  return `<div class="visit">${known || site.hoursNote ? `<div class="v-hours"${guess(site.hours, 'hours', h)}>${known ? `<p class="now" data-live><span class="dot" aria-hidden="true"></span><span data-open="long">Hours</span></p>${holidays(site, h)}<table class="week" data-fact="hours"><caption class="sr">Opening hours</caption>${W.map(d => `<tr data-days="${d.days.join(' ')}"><th scope="row">${d.name}</th><td>${d.spans ? text(d.spans) : ask}</td></tr>`).join('')}</table>` : ''}${site.hoursNote ? `<p class="h-note">${h.esc(site.hoursNote)}</p>` : ''}</div>` : ''}${where(site, h)}${o.photo ? `<div class="v-pic">${h.pic(o.photo, { sizes: 'auto, (min-width: 900px) 40vw, 100vw' })}</div>` : ''}</div>`;
} };
