// The end of every form that writes a message (book, quote, order): the button, the other ways to send it, and the exact words. Its script is client/send.js.
import { reach } from './lib.mjs';
// label = what the button says. how = the small line under it. first = the message before anything is filled in. ways = the other ways to send it. more = the words that open those, note = a field that goes in there too.
// Everything we add sits inside .b-how, so a style that knows where the button and .b-how go has a place for all of it
export const ends = (site, h, { label, how, first, ways = ['email', 'copy', 'call'], more = 'See the words, or send it another way', note = '' }) => {
  const T = site.text, M = site.email, C = site.phone, W = { text: T && `<a href="${h.sms(T)}" data-by="text">Text it instead</a>`, email: M && `<a href="mailto:${h.esc(M)}" data-by="email">${T ? 'Email it instead' : 'Email it'}</a>`, copy: (T || M) && '<button type="button" data-by="copy">Copy the words</button>', call: C && `<a href="${h.tel(C)}" data-by="call" data-fact="phone">Call ${h.esc(C)}</a>` }, L = ways.map(w => W[w]).filter(Boolean);
  return `<button class="btn main" type="submit">${h.esc(label)}</button><div class="b-how"><p class="b-told" role="status" data-live></p>${how ? `<p>${h.esc(how)}</p>` : ''}<details class="b-more"><summary>${h.esc(more)}</summary>${note}<p class="b-say" data-live>${h.esc(first)}</p>${L.length ? `<p class="b-ways">${L.join('')}</p>` : ''}</details><noscript>${C || T || M ? `<p>${C ? `Call <a href="${h.tel(C)}">${h.esc(C)}</a>` : T ? `Text <a href="${h.sms(T)}">${h.esc(T)}</a>` : `Email <a href="mailto:${h.esc(M)}">${h.esc(M)}</a>`} and we’ll set it up with you.</p>` : ''}</noscript></div>`;
};
// One labeled field. opt = small words that say it can be left empty
export const field = (h, n, k, label, { cls = 'b-' + k, type = 'text', auto = 'off', opt = '', rows = 0 } = {}) => `<p class="${cls}"><label for="${k}${n}">${h.esc(label)}${opt ? ` <span class="b-opt">${h.esc(opt)}</span>` : ''}</label>${rows ? `<textarea class="field" id="${k}${n}" name="${k}" rows="${rows}"></textarea>` : `<input class="field" id="${k}${n}" name="${k}" type="${type}" autocomplete="${auto}">`}</p>`;
// A list of things to pick one from. L = names, or [name, small words]. first = the first one is picked already
export const picks = (h, n, k, legend, L, cls = 'b-what', first = 1) => `<fieldset class="${cls}"><legend>${h.esc(legend)}</legend>${L.map((w, i) => { const [a, c] = Array.isArray(w) ? w : [w]; return `<label class="pick"><input type="radio" name="${k}${n}" value="${h.esc(a)}"${i || !first ? '' : ' checked'}><span>${h.esc(a)}${c ? `<b data-fact="price">${h.esc(c)}</b>` : ''}</span></label>`; }).join('')}</fieldset>`;
// The buttons when the shop already uses something: go there, or call
export const out = (site, h, id, label, how) => `<div class="row b-out">${h.act(id, { cls: 'btn main', label })}${site.phone ? h.act('call', { cls: 'btn', label: `Call ${site.phone}` }) : ''}</div>${how ? `<p class="b-how">${h.esc(how)}</p>` : ''}`;
// One link that asks about one thing (a class, a house): a text on a phone, the words to copy on a computer
export const askLink = (site, h, { label, words, subject, cls = 'btn' }) => {
  const { text, email, call } = reach(site), href = text ? h.sms(text, words) : email ? `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(words)}` : call ? h.tel(call) : ''; if (!href) return '';
  return `<a class="${cls}" href="${h.esc(href)}"${text ? ` data-ask="${h.esc(words)}" data-subject="${h.esc(subject)}"` : ''}>${label}</a>`;
};
