// The end of every form that writes a message (book, quote, order): the button, the other ways to send it, and the exact words. Its script is client/send.js.
import { reach } from './lib.mjs';
// label = what the button says. how = the small line under it. first = the message before anything is filled in
export const ends = (site, h, { label, how, first }) => {
  const T = site.text, M = site.email, C = site.phone, tel = C ? `<a href="${h.tel(C)}" data-by="call" data-fact="phone">Call ${h.esc(C)}</a>` : '';
  return `<button class="btn main" type="submit">${h.esc(label)}</button><p class="b-told" role="status" data-live></p>${how ? `<p class="b-how">${h.esc(how)}</p>` : ''}<p class="b-ways">${T ? `<noscript><a href="${h.sms(T)}">Text ${h.esc(T)}</a></noscript>` : ''}${M ? `<a href="mailto:${h.esc(M)}" data-by="email">${T ? 'Email it instead' : 'Email it'}</a>` : ''}${T || M ? '<button type="button" data-by="copy">Copy the words</button>' : ''}${tel}</p><details class="b-words"><summary>What it will say</summary><p class="b-say" data-live>${h.esc(first)}</p></details>`;
};
// One labeled field. opt = small words that say it can be left empty
export const field = (h, n, k, label, { cls = 'b-' + k, type = 'text', auto = 'off', opt = '', rows = 0 } = {}) => `<p class="${cls}"><label for="${k}${n}">${h.esc(label)}${opt ? ` <span class="b-opt">${h.esc(opt)}</span>` : ''}</label>${rows ? `<textarea class="field" id="${k}${n}" name="${k}" rows="${rows}"></textarea>` : `<input class="field" id="${k}${n}" name="${k}" type="${type}" autocomplete="${auto}">`}</p>`;
// A list of things to pick one from. L = names, or [name, small words]
export const picks = (h, n, k, legend, L, cls = 'b-what') => `<fieldset class="${cls}"><legend>${h.esc(legend)}</legend>${L.map((w, i) => { const [a, c] = Array.isArray(w) ? w : [w]; return `<label class="pick"><input type="radio" name="${k}${n}" value="${h.esc(a)}"${i ? '' : ' checked'}><span>${h.esc(a)}${c ? `<b data-fact="price">${h.esc(c)}</b>` : ''}</span></label>`; }).join('')}</fieldset>`;
// The buttons when the shop already uses something: go there, or call
export const out = (site, h, url, label, how) => `<div class="row b-out"><a class="btn main" href="${h.esc(url)}" rel="noopener">${h.esc(label)}</a>${site.phone ? `<a class="btn" href="${h.tel(site.phone)}" data-act="call" data-fact="phone">${h.icon('phone')}<span>Call ${h.esc(site.phone)}</span></a>` : ''}</div>${how ? `<p class="b-how">${h.esc(how)}</p>` : ''}`;
// One link that asks about one thing (a class, a house): a text on a phone, the words to copy on a computer
export const askLink = (site, h, { label, words, subject, cls = 'btn' }) => {
  const { text, email, call } = reach(site), href = text ? h.sms(text, words) : email ? `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(words)}` : call ? h.tel(call) : ''; if (!href) return '';
  return `<a class="${cls}" href="${h.esc(href)}"${text ? ` data-ask="${h.esc(words)}" data-subject="${h.esc(subject)}"` : ''}>${label}</a>`;
};
