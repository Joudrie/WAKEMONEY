// The strip across the top of every page: what the owner wants to tell people right now, or else the next holiday (in its own words with say). Comes and goes by itself, and people can close it. Script: client/every.js.
import { yearly, add, dates, text, dayHours, reason, shut } from '../client/when.js';
import { fast, mail, opening } from './send.mjs';
// Which one shows is worked out by the few lines of script inside it, before anything is painted, so the page never jumps
const PICK = `(function(b){var d=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/New_York'}).format(new Date()),k='';[].some.call(b.querySelectorAll('[data-from]'),function(p){var a=p.dataset;if(d>=a.from&&d<=a.until){p.hidden=false;k=p.textContent}return k});try{if(localStorage.getItem('notice')==k)k=''}catch(e){}b.hidden=!k})(document.currentScript.parentNode)`;
// Sections, lines and buttons with from and until (marks in lib.mjs) come in hidden, and the ones it's time for show before anything is painted
const TIMED = `(function(){var d=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/New_York'}).format(new Date());function on(x){var p=x.split('|'),a=p[0],b=p[1],m=d.slice(5),k=a.slice(-5),l=b.slice(-5);return a.length==5||b.length==5?k&&l&&k>l?m>=k||m<=l:(!k||m>=k)&&(!l||m<=l):(!a||d>=a)&&(!b||d<=b)}function see(){[].forEach.call(document.querySelectorAll('[data-timed]'),function(e){if(on(e.getAttribute('data-timed'))){e.removeAttribute('data-timed');e.hidden=false}})}var o=new MutationObserver(see);o.observe(document.documentElement,{childList:true,subtree:true});addEventListener('load',function(){see();o.disconnect()})})()`;
const timed = site => /"(from|until)":"/.test(JSON.stringify([site.home, site.pages, site.actions])) ? `<script>${TIMED}</script>` : '';
// A shop that only wants to be asked: “Text us a picture” on a phone writes its own words, not a question about a price (links in send.js)
const asks = (site, h) => site.text && (site.quote?.type == 'ask' || site.quote && opening(site) != 'Can I get a price?') && !/^https?:/.test(site.quote.url || '') ? `<template data-asks>${h.esc(fast(site))}</template>` : '';
// when people can come (site.come), for the clock in the browser
const came = site => site.come?.label && site.come.hours ? `<script type="application/json" id="come">${JSON.stringify(site.come).replace(/</g, '\\u003c')}</script>` : '';
// what the box says when somebody taps the email address (links in send.js)
const post = (site, h) => { const M = mail(site, h); return M ? `<script type="application/json" id="mail">${JSON.stringify(M).replace(/</g, '\\u003c')}</script>` : ''; };
export const strip = (site, h) => timed(site) + came(site) + post(site, h) + asks(site, h) + notice(site, h);
const notice = (site, h) => {
  const path = u => String(u || '').split(/[?#]/)[0], form = h.href('quote'), about = u => u && form && !/for=/.test(u) && !/^[a-z]+:/i.test(form) && path(u) == path(form);
  // one that goes to the form takes its own words along: the job they name is picked there
  const line = (say, from, until, u, live) => `<${u ? `a href="${h.esc(u)}"${about(u) ? ' data-about' : ''}` : 'span'} class="n-say" data-from="${h.esc(from)}" data-until="${h.esc(until)}"${live ? ' data-live' : ''} hidden>${h.esc(say)}</${u ? 'a' : 'span'}>`;
  const N = [].concat(site.notice || []).filter(n => n.say).map(n => line(n.say, n.from || '2000-01-01', n.until || '2999-12-31', n.to && (h.href(n.to) || h.page(n.to) || (/^https?:/.test(n.to) ? n.to : ''))));
  const day = s => s.replace(/ (\d)/g, '\u00a0$1'), D = yearly(site.holidays).filter(x => x?.on && x.hours).sort((a, b) => a.on < b.on ? -1 : 1).map((x, i, A) => { const s = dayHours(site, x.on).spans, nx = A[i + 1], shutToo = !x.say && s.length && nx && nx.on == add(x.until || x.on, 1) && !dayHours(site, nx.on).spans.length && reason(nx) ? `. Closed ${reason(nx)}` : '', n = reason(x), more = x.until > x.on || !n; return line(x.say || (s.length ? `${n ? n + ', ' : ''}${day(shutToo && n && !(x.until > x.on) ? dates(x.on).split(',')[0] : dates(x.on, x.until))}: open ${text(s).replace(/^Open /, '').replace(/^Noon/, 'noon').replace(/(\d|noon) to (?=\d|noon)/g, '$1\u00a0to\u00a0')}${shutToo}` : more ? day(shut(site, x)) : day(shut(site, x)).replace(/\.$/, '')), add(x.on, more ? -14 : -7), x.until || x.on, h.href('hours'), 1); });
  return N.length + D.length ? `<aside class="notice" aria-label="Notice" hidden>${N.join('')}${D.join('')}<button type="button" class="n-shut" aria-label="Close this notice">${h.icon('x')}</button><script>${PICK}</script></aside>` : '';
};
