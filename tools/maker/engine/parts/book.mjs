// Book a time. With book.url: one button to what the shop already uses. Without: pick what, a day they’re open and a time, and it writes the text or email that asks for it. Script: client/book.js.
import { reach, clock, groups } from './lib.mjs';
import { sendBox } from './send.mjs';
export default { js: 1, html(site, o, h) {
  const B = site.book; if (!B) return '';
  if (/^https?:/.test(B.url || '')) return `<div class="go-out">${h.act('book', { cls: 'btn main', icon: true })}${site.phone ? `<a class="btn" data-act="call" href="${h.tel(site.phone)}">${h.icon('phone')}<span>Call <span data-fact="phone">${h.esc(site.phone)}</span></span></a>` : ''}${B.with ? `<p>Our calendar is on ${h.esc(B.with)}. Pick a time there and you’ll see right away if it’s yours.</p>` : ''}</div>`;
  if (!site.text && !site.email && !site.phone) return '';
  const own = [].concat(B.what || []), L = own.length ? own : groups(site).flatMap(g => g.items.map(x => x.name)), what = L.length && L.length <= 14 ? L : [], id = h.uid(), go = !site.at, by = site.text ? 'text' : site.email ? 'write' : 'call';
  return `<div class="ask"><form class="ask-steps" novalidate>
<fieldset data-step="what"><legend>${go ? 'What do you need done?' : 'What do you need?'}</legend>${what.length ? `<div class="row">${what.map(w => `<label class="chip"><input type="radio" name="what" value="${h.esc(w)}"><span>${h.esc(w)}</span></label>`).join('')}</div>` : `<label class="field"><span class="vh">What do you need?</span><input name="what" type="text" autocomplete="off"></label>`}</fieldset>
<fieldset data-step="day"><legend>Which day?</legend><div class="p-book-days" data-live></div></fieldset>
<fieldset data-step="time"><legend>What time?</legend><div class="row p-book-parts" data-live></div><label class="field p-book-exact" data-live><span>Or pick a time</span><select name="at"><option value="">Any time</option></select></label></fieldset>
<div class="ask-fields"><label class="field" data-step="name"><span class="ask-q">Your name</span><input name="name" type="text" autocomplete="name"></label>${go ? '<label class="field" data-step="where"><span class="ask-q">Where should we come?</span><input name="where" type="text" autocomplete="street-address"></label>' : ''}${site.text ? '' : '<label class="field"><span class="ask-q">Your phone number</span><input name="phone" type="tel" autocomplete="tel"></label>'}<label class="field"><span class="ask-q">Anything we should know? <span class="ask-or">You can skip this</span></span><textarea name="note" rows="2"></textarea></label></div>
</form>${sendBox(site, h, { first: go ? 'Hi. Can you come?' : 'Hi. Can I come in?', note: by == 'call' ? 'Call and tell us this. The time is set once we say yes.' : `This only asks for a time. It’s set once we ${by} back and say yes.` })}</div>${h.data({ ...clock(site), to: reach(site), lead: B.lead ?? 1, go, id })}`;
} };
