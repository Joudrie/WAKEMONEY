// The box under every form: the words that will be sent, the button that sends them, and the other ways to reach the shop. Its script is client/send.js.
import { reach } from './lib.mjs';
// first = what the empty message says. note = one plain sentence under the buttons
export const sendBox = (site, h, { note = '', first = '', photos = 0 } = {}) => {
  const nm = h.esc(site.name), T = site.text, M = site.email, C = site.phone, call = main => C ? `<a class="btn${main ? ' main' : ''}" data-by="call" href="${h.tel(C)}">${h.icon('phone')}<span>Call <span data-fact="phone">${h.esc(C)}</span></span></a>` : '';
  const mail = (main, t) => M ? `<a class="btn${main ? ' main' : ''}" data-by="email" href="mailto:${h.esc(M)}">${h.icon('mail')}<span>${t}</span></a>` : '';
  return `<div class="send" data-live>
  <p class="send-head">${T || M ? 'Your message' : 'What to tell us'}</p>
  <p class="send-words">${h.esc(first)}</p>
  <div class="send-go for-phone">${T ? `<a class="btn main" data-by="text" href="${h.sms(T)}">${h.icon('message-circle')}<span>Text it to ${nm}</span></a>` : ''}${mail(!T, T ? 'Email it instead' : `Email it to ${nm}`)}${call(!T && !M)}</div>
  <div class="send-go for-pc">${mail(1, `Email it to ${nm}`)}<button type="button" class="btn${M ? '' : ' main'}" data-by="copy">${h.icon('copy')}<span>Copy the words</span></button>${T ? `<p>Then text them to <b data-fact="phone">${h.esc(T)}</b>${C && C != T ? `, or call <a href="${h.tel(C)}" data-fact="phone">${h.esc(C)}</a>` : ''}.</p>` : call()}</div>
  ${photos ? `<div class="send-photos" tabindex="-1" hidden><p class="send-head">Now add your photos</p><p>Your message opens filled in, but a website can’t put photos in it. Before you hit send, tap the <b>+</b> or the camera next to the words and pick them.</p><div class="send-go"><a class="btn main" data-by="" data-ok="1" href="#">${h.icon('images')}<span>OK, open my message</span></a><button type="button" class="btn quiet" data-back>Go back</button></div></div>` : ''}
  <p class="send-say" role="status"></p>
  ${note ? `<p class="send-note">${note}</p>` : ''}
</div>`;
};
// One button that asks about one thing (a class, a house): a text on a phone, the words to copy on a computer
export const askLink = (site, h, { label, words, subject, cls = 'btn' }) => {
  const { text, email, call } = reach(site), href = text ? h.sms(text, words) : email ? `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(words)}` : call ? h.tel(call) : ''; if (!href) return '';
  return `<a class="${cls}" href="${h.esc(href)}"${text ? ` data-ask="${h.esc(words)}" data-subject="${h.esc(subject)}"` : ''}>${label}</a>`;
};
