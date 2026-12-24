// Getting the finished words to the shop: a real text or email link on a phone, words to copy on a computer. Used by book, quote, order, classes and homes.
export const onPhone = () => /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const digits = n => { const d = String(n).replace(/\D/g, ''); return '+' + (d.length == 10 ? '1' + d : d); };
export const telTo = n => 'tel:' + digits(n);
// “?&body=” is the one spelling that iPhone and Android both fill in
export const smsTo = (n, words) => `sms:${digits(n)}?&body=${encodeURIComponent(words)}`;
export const mailTo = (to, subject, words) => `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(words.replace(/\n/g, '\r\n'))}`;
export const copy = async s => { try { await navigator.clipboard.writeText(s); return true; } catch { const a = document.createElement('textarea'), f = document.activeElement; a.value = s; a.className = 'vh'; (document.querySelector('dialog[open]') || document.body).append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch {} a.remove(); f?.focus?.(); return ok; } };
// Remembers what somebody typed, for two weeks unless told otherwise
export const keep = (id, days = 14) => { const k = 'keep-' + id; return { get: () => { try { const o = JSON.parse(localStorage.getItem(k)); return Date.now() - o.at < days * 864e5 ? o.v : null; } catch { return null; } }, set: v => { try { localStorage.setItem(k, JSON.stringify({ at: Date.now(), v })); } catch {} }, clear: () => { try { localStorage.removeItem(k); } catch {} } }; };
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

// send({ to: { text, email, call }, words, subject }): opens the text or the email. On a computer, a small box with the words, a copy button, the number and the email
export const send = ({ to, words, subject = 'From your website' }) => {
  if (typeof to == 'string') to = /@/.test(to) ? { email: to } : { text: to };
  if (onPhone()) { location.href = to.text ? smsTo(to.text, words) : to.email ? mailTo(to.email, subject, words) : telTo(to.call); return; }
  const d = el('dialog', 'send-pop'), x = el('button', 'send-x', '×'), say = el('p', 'send-say'), go = el('div', 'send-go'), c = el('button', 'btn main', 'Copy the words'), from = document.activeElement; d.setAttribute('aria-label', 'Your message'); d.dataset.live = ''; x.type = c.type = 'button'; x.setAttribute('aria-label', 'Close'); say.setAttribute('role', 'status');
  c.onclick = async () => { say.textContent = await copy(words) ? 'Copied.' : 'Select the words above and copy them.'; }; go.append(c); const link = (href, t) => { const a = el('a', 'btn', t); a.href = href; go.append(a); }; if (to.email) link(mailTo(to.email, subject, words), 'Email it'); if (to.call && to.call != to.text) link(telTo(to.call), 'Call ' + to.call);
  d.append(x, el('p', 'send-head', 'Your message'), el('p', 'send-words', words)); if (to.text) { const p = el('p', '', 'Text it to '); p.append(el('b', '', to.text), ' from your phone.'); d.append(p); } d.append(go, say); document.body.append(d);
  const shut = () => { d.close(); }; x.onclick = shut; d.onclick = e => { if (e.target == d) shut(); }; d.onclose = () => { d.remove(); from?.focus?.(); }; d.showModal();
};
// Every askLink in a section
export const asks = (box, to) => box.addEventListener('click', e => { const a = e.target.closest('[data-ask]'); if (!a || onPhone()) return; e.preventDefault(); send({ to, words: a.dataset.ask, subject: a.dataset.subject }); });

// Runs a send box (sendBox in parts/send.mjs). set(words, missing): missing = [element, what to say], or nothing when it’s ready to go
export const sender = (box, to, { subject, photos, after } = {}) => {
  const q = s => box.querySelector(s), shown = q('.send-words'), say = q('.send-say'), more = q('.send-photos'); let words = '', miss = null; box.classList.add(onPhone() ? 'is-phone' : 'is-pc');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, tell = s => { say.textContent = s; }, all = s => [...box.querySelectorAll(s)];
  const flip = on => { if (!more) return; more.hidden = !on; all('.send-go').forEach(g => { if (!more.contains(g)) g.hidden = on; }); if (on) { more.focus({ preventScroll: true }); more.scrollIntoView({ block: 'nearest' }); } };
  box.addEventListener('click', async e => {
    if (e.target.closest('[data-back]')) { flip(false); q('[data-by=text],[data-by=email]')?.focus(); return; }
    const a = e.target.closest('[data-by]'); if (!a) return; const by = a.dataset.by; if (by == 'call') return;
    if (miss) { e.preventDefault(); const [f, s] = miss, field = f.matches('input,select,textarea') ? f : f.querySelector('input:checked,input,select,textarea,button') || f; tell(s); f.classList.add('is-missing'); const ok = () => f.classList.remove('is-missing'); f.addEventListener('input', ok, { once: true }); f.addEventListener('change', ok, { once: true }); field.focus({ preventScroll: true }); f.scrollIntoView({ block: 'center', behavior: still ? 'instant' : 'smooth' }); return; }
    if (by == 'copy') { tell(await copy(words) ? to.text ? `Copied. Paste it in a text to ${to.text}.` : 'Copied.' : 'Select the words above and copy them.'); after?.(by); return; }
    if (more && !a.dataset.ok && photos?.()) { e.preventDefault(); const g = q('[data-ok]'); g.href = a.href; g.dataset.by = by; flip(true); return; }
    tell(by == 'text' ? 'Your text is filled in. Hit send in your messages.' : 'Your email is filled in. Hit send in your mail.'); if (a.dataset.ok) setTimeout(() => flip(false), 600); after?.(by);
  });
  return { tell, words: () => words, set: (w, m) => { words = w; miss = m || null; box.classList.toggle('is-ready', !miss); shown.textContent = w; tell(''); all('[data-by=text]').forEach(a => { a.href = smsTo(to.text, w); }); all('[data-by=email]').forEach(a => { a.href = mailTo(to.email, subject?.() || 'From your website', w); }); } };
};
