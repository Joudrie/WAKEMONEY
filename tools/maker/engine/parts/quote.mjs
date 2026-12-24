// Ask for a price, or with type: 'ask' a plain "get back to me" form, with type: 'try' a class to try (try.mjs). Made from site.quote: it writes the text or email, and says when to add the photos. With quote.url: a button to the shop's own form. Script: client/quote.js.
import { ends, field, picks, out, askLink } from './send.mjs';
import { beside } from './beside.mjs';
import { tryForm } from './try.mjs';
import { me } from './lib.mjs';
// Only a question that wants a story gets a big box
const LONG = /happen|describe|tell (us|me)|problem|details|wrong|project|need done|explain|going on/i;
export default { js: 1, html(site, o, h) {
  const q = site.quote; if (!q) return ''; if (/^https?:/.test(q.url || '')) return out(site, h, 'quote', q.with ? `Ask on ${q.with}` : h.label('quote'), q.how);
  if (!site.text && !site.email && !site.phone) return ''; if (q.type == 'try') { const f = tryForm(site, h); return f && beside(site, o, h, f, q.photo); }
  const n = h.uid(), plain = q.type == 'ask', to = site.text || site.email, W = [].concat(q.what || []).filter(Boolean), A = [].concat(q.ask || []).filter(Boolean).map(a => typeof a == 'string' ? { ask: a } : a), L = A.length || plain ? A : [{ ask: 'What do you need done?' }];
  // what it's about: quote.about, or catering when that's what its button or page is called
  const about = q.about ?? (/cater/i.test([h.label?.('quote'), ...(h.pages || []).filter(p => p.parts?.some(x => (x[0] || x) == 'quote')).map(p => p.nav)].join(' ')) ? 'catering' : ''), price = `Can I get a price${about ? ` for ${about}` : ''}?`;
  const how = me(site, to ? `This writes ${site.text ? 'a text' : 'an email'} to us. You send it yourself.` : '');
  // the choices, and what it says when somebody picks one the shop doesn't take
  const sorry = site.declines?.text || 'Please look for somebody who does that work.', no = W.some(x => x?.no) ? `<div class="q-no" role="status" data-sorry="${h.esc(me(site, 'Sorry, we don’t do that.'))}" data-say="${h.esc(sorry)}"></div>` : '';
  const kinds = W.length ? picks(h, n, 'what', q.whatAsk || (plain ? 'What is it about?' : 'What do you need?'), W, 'b-what', o.pick || 0, no) : '';
  const asks = L.map((a, i) => { const s = h.esc(a.ask); return a.pick?.length ? picks(h, n, 'q' + i, a.ask, a.pick, 'b-what q-one', 0).replace('<fieldset', `<fieldset data-q="${s}"`) : (a.date ?? (q.notice && /\b(what|which) (day|date)\b|^when\b/i.test(a.ask))) ? field(h, n, 'q' + i, a.ask, { cls: 'q-one q-day', type: 'date' }).replace('class="field"', `class="field" data-q="${s}" data-notice="${+q.notice || 0}"`).replace('</p>', '<span class="q-soon" role="status" data-live></span></p>') : field(h, n, 'q' + i, a.ask, { cls: 'q-one', rows: a.long ?? LONG.test(a.ask) ? 3 : 0 }).replace('class="field"', `class="field" data-q="${s}"`); }).join('');
  // a text or a call brings their number along
  const who = field(h, n, 'name', 'Your name', { auto: 'name' }) + (site.text || !site.email ? '' : plain ? field(h, n, 'reach', 'Your phone number or email', { cls: 'b-name b-reach', auto: 'tel', opt: 'one is enough' }) : field(h, n, 'phone', 'Your phone number', { opt: 'if you want', cls: 'b-name b-phone', type: 'tel', auto: 'tel' }));
  const msg = plain && (q.message ?? !W.length) ? field(h, n, 'note', typeof q.message == 'string' ? q.message : W.length ? 'Anything else' : 'What is it about?', { rows: 3, opt: W.length ? 'if you want' : '' }) : '';
  const pics = q.photos && to ? `<p class="q-pics"><input class="sr" type="checkbox" id="ph${n}" name="photos"><label class="btn" for="ph${n}">${h.icon('camera')}<span>I have photos</span></label><span class="q-add">Add them to the ${site.text ? 'text' : 'email'} right before you send it.</span></p>` : '';
  // most people only want to send the pictures. A form in the first screen has no room for it
  const fast = q.photos && to && o.tone ? `<div class="q-fast">${askLink(site, h, { label: `${h.icon('camera')}<span>${site.text ? 'Text' : 'Email'} your photos to <span class="q-to">${h.esc(to).replace('@', '<wbr>@')}</span></span>`, words: `Hi. ${price} Photos are with this message.`, subject: 'Photos, for a price', cls: 'btn main', photos: 1 })}<p>Or fill this in</p></div>` : '';
  const end = ends(site, h, { label: to ? q.label || `Write the ${site.text ? 'text' : 'email'}` : `Call ${site.phone}`, how: q.how || how, first: `Hi. ${plain ? q.words || 'Can you get back to me?' : price}`, off: plain ? '.' : undefined, ...(fast && { ways: ['copy'], more: 'See the words' }) });
  const again = plain ? '' : '<p class="q-again" hidden>This is what you typed last time. <button type="button" class="b-clear">Start over</button></p>';
  return beside(site, o, h, `<form class="quote${plain ? ' q-plain' : ''}"${plain ? ` data-first="${h.esc(q.words || 'Can you get back to me?')}"` : about ? ` data-price="${h.esc(price)}"` : ''}>${fast}${kinds}${asks}${who}${msg}${pics}${end}${again}</form>`, q.photo);
} };
