// What can be on every page: the strip across the top (a notice, or a holiday this week) and “Open now, until 5”. Not a section. Script: client/every.js.
import { clock } from './lib.mjs';
import { add, dates, text, dayHours } from '../client/when.js';
// Which one shows is worked out by the few lines of script inside it, before anything is painted, so the page never jumps
const PICK = `(function(b){var d=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/New_York'}).format(new Date()),k='',n={};[].forEach.call(b.querySelectorAll('[data-from]'),function(p){var a=p.dataset;if(!n[a.kind]&&d>=a.from&&d<=a.until){n[a.kind]=1;p.hidden=false;k+=p.textContent}});try{if(localStorage.getItem('strip')==k)k=''}catch(e){}b.hidden=!k})(document.currentScript.parentNode)`;
export const strip = (site, h) => {
  const N = [].concat(site.notice || []).filter(n => n.say).map(n => { const u = n.to && (h.href(n.to) || (/^https?:/.test(n.to) ? n.to : h.page(n.to))); return `<p hidden data-kind="notice" data-from="${h.esc(n.from || '2000-01-01')}" data-until="${h.esc(n.until || '2999-12-31')}">${h.esc(n.say)}${u ? ` <a href="${h.esc(u)}">${h.esc(n.label || 'More')}</a>` : ''}</p>`; });
  const D = [...(site.holidays || [])].filter(x => x.on && x.hours).sort((a, b) => a.on < b.on ? -1 : 1).map(x => { const s = dayHours(site, x.on).spans, n = h.esc(x.name || 'the holiday'); return `<p hidden data-live data-kind="holiday" data-from="${add(x.on, -7)}" data-until="${x.until || x.on}">${s.length ? `${n}, ${dates(x.on, x.until)}: open ${text(s).replace(/^Open /, '')}` : `Closed ${dates(x.on, x.until)}, for ${n}`}</p>`; });
  return N.length + D.length ? `<aside class="strip" aria-label="Notice" hidden><div class="strip-in">${N.join('')}${D.join('')}</div><button type="button" class="strip-x" aria-label="Close this notice">${h.icon('x')}</button><script>${PICK}</script></aside>` : '';
};
// “Open now, until 5”, a link to the hours. Says “See our hours” until the script has looked at the clock, and stays that way if we don’t know today’s hours
export const line = (site, h) => { if (!Object.keys(site.hours || {}).length) return ''; const u = h.href('hours'), t = u ? 'a' : 'span'; return `<${t} class="open-line"${u ? ` href="${h.esc(u)}"` : ''} data-live data-clock="${h.esc(JSON.stringify(clock(site)))}"><span>${u ? 'See our hours' : ''}</span></${t}>`; };
