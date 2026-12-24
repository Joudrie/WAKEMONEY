// Hours: open right now or not, holidays in the next two weeks, and the week with today marked. Script: client/hours.js.
import { clock } from './lib.mjs';
import { DAY, NAME, dates, text, dayHours, hoursText } from '../client/when.js';
export { line } from './every.mjs';
export default { js: 1, html(site, o, h) {
  const H = site.hours || {}, known = DAY.some(d => H[d]), ask = site.phone ? 'Call to check' : 'Ask us'; if (!known && !site.hoursNote) return '';
  const off = (site.holidays || []).filter(x => x.on).sort((a, b) => a.on < b.on ? -1 : 1);
  return `${known ? `<p class="p-hours-now" data-live><span></span></p>` : ''}
${off.length ? `<ul class="p-hours-off" hidden>${off.map(x => `<li hidden data-on="${h.esc(x.on)}" data-until="${h.esc(x.until || x.on)}" data-live><b>${h.esc(x.name || 'Holiday')}</b><span>${dates(x.on, x.until)}</span><span data-fact="hours">${x.hours ? text(dayHours(site, x.on).spans) : ask}</span></li>`).join('')}</ul>` : ''}
${known ? `<table class="p-hours-week"><caption class="vh">Our hours, day by day</caption><tbody>${[1, 2, 3, 4, 5, 6, 0].map(i => `<tr data-day="${i}"><th scope="row">${NAME[i]}</th><td data-fact="hours">${hoursText(site, DAY[i]) || ask}</td></tr>`).join('')}</tbody></table>` : ''}
${site.hoursNote ? `<p class="p-hours-note">${h.esc(site.hoursNote)}</p>` : ''}${known ? h.data(clock(site)) : ''}`;
} };
