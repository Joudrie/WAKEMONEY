// The strip across the top of every page: what the owner wants to tell people right now, or else the next holiday. Comes and goes by itself, and people can close it. Script: client/every.js.
import { yearly, add, dates, text, dayHours } from '../client/when.js';
// Which one shows is worked out by the few lines of script inside it, before anything is painted, so the page never jumps
const PICK = `(function(b){var d=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/New_York'}).format(new Date()),k='';[].some.call(b.querySelectorAll('[data-from]'),function(p){var a=p.dataset;if(d>=a.from&&d<=a.until){p.hidden=false;k=p.textContent}return k});try{if(localStorage.getItem('notice')==k)k=''}catch(e){}b.hidden=!k})(document.currentScript.parentNode)`;
export const strip = (site, h) => {
  const line = (say, from, until, u, live) => `<${u ? `a href="${h.esc(u)}"` : 'span'} class="n-say" data-from="${h.esc(from)}" data-until="${h.esc(until)}"${live ? ' data-live' : ''} hidden>${h.esc(say)}</${u ? 'a' : 'span'}>`;
  const N = [].concat(site.notice || []).filter(n => n.say).map(n => line(n.say, n.from || '2000-01-01', n.until || '2999-12-31', n.to && (h.href(n.to) || h.page(n.to) || (/^https?:/.test(n.to) ? n.to : ''))));
  const day = s => s.replace(/ (\d)/g, '\u00a0$1'), D = yearly(site.holidays).filter(x => x?.on && x.hours).sort((a, b) => a.on < b.on ? -1 : 1).map(x => { const s = dayHours(site, x.on).spans, n = x.name || 'the holiday'; return line(s.length ? `${n}, ${day(dates(x.on, x.until))}: open ${text(s).replace(/^Open /, '').replace(/^Noon/, 'noon')}` : `Closed ${day(dates(x.on, x.until))}, for ${n}`, add(x.on, -7), x.until || x.on, h.href('hours'), 1); });
  return N.length + D.length ? `<aside class="notice" aria-label="Notice" hidden>${N.join('')}${D.join('')}<button type="button" class="n-shut" aria-label="Close this notice">${h.icon('x')}</button><script>${PICK}</script></aside>` : '';
};
