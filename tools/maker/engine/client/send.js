// Getting the finished words to the shop: a real text or email on a phone, a box with the words to copy on a computer. Used by book, quote, order, classes and homes.
export const onPhone = () => /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const digits = n => { const d = String(n).replace(/\D/g, ''); return '+' + (d.length == 10 ? '1' + d : d); }, esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const telTo = n => 'tel:' + digits(n);
// “?&body=” is the one spelling that iPhone and Android both fill in
export const smsTo = (n, words) => `sms:${digits(n)}?&body=${encodeURIComponent(words)}`;
export const mailTo = (to, subject, words) => `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(words.replace(/\n/g, '\r\n'))}`;
export const copy = async s => { try { await navigator.clipboard.writeText(s); return true; } catch { const a = document.createElement('textarea'), f = document.activeElement; a.value = s; a.className = 'sr'; (document.querySelector('dialog[open]') || document.body).append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch {} a.remove(); f?.focus?.(); return ok; } };
// Remembers what somebody typed, for two weeks unless told otherwise
export const keep = (id, days = 14) => { const k = 'keep-' + id; return { get: () => { try { const o = JSON.parse(localStorage.getItem(k)); return Date.now() - o.at < days * 864e5 ? o.v : null; } catch { return null; } }, set: v => { try { localStorage.setItem(k, JSON.stringify({ at: Date.now(), v })); } catch {} }, clear: () => { try { localStorage.removeItem(k); } catch {} } }; };
const go = href => { const a = document.createElement('a'); a.href = href; a.hidden = true; document.body.append(a); a.click(); a.remove(); };

// send({ words, subject, to, photos }, t): opens the text or the email, says what it did ('text', 'email' or 'box'). to = { text, email, call }, or left out for the shop itself
export const send = ({ to, words, subject = 'From your website', photos }, t) => {
  const s = t.site || {}; to = !to ? { text: s.text, email: s.email, call: s.phone } : typeof to == 'string' ? /@/.test(to) ? { email: to } : { text: to, call: s.phone } : to;
  const by = to.text ? 'text' : to.email ? 'email' : '', href = by == 'text' ? smsTo(to.text, words) : by ? mailTo(to.email, subject, words) : '', phone = onPhone() && by, name = d => { d.setAttribute('aria-label', 'Your message'); return d; };
  if (phone && !photos) { go(href); return by; }
  if (phone) { // a website can't put pictures in a text, so say so before the text opens
    const d = name(t.dialog(`<h2>Now add your photos</h2><p>Your ${by} opens filled in, but a website can’t put photos in it. Before you send it, tap the <b>${by == 'text' ? '+' : 'paper clip'}</b> or the camera next to the words and pick them.</p><div class="row"><a class="btn main" autofocus href="${esc(href)}">Open my ${by}</a></div>`, 'sendit')); t.$('.btn.main', d).addEventListener('click', () => setTimeout(() => d.close(), 600)); return 'box';
  }
  // on a computer: where it goes, big and with its own button to copy it, then the words
  const at = (say, x, what) => `<p class="s-to"><span>${say}</span> <b>${esc(x).replace('@', '<wbr>@')}</b> <button class="btn" type="button" data-at="${esc(x)}">Copy the ${what}</button></p>`;
  const d = name(t.dialog(`<h2>${by ? 'Your message is ready' : 'What to tell us'}</h2>${to.text ? at('Text it to', to.text, 'number') : ''}${to.email ? at(to.text ? 'Or email it to' : 'Email it to', to.email, 'address') : ''}${by ? '' : `<p>Call <b>${esc(to.call)}</b> and tell us this.</p>`}${photos ? '<p>Add your photos before you send it.</p>' : ''}<textarea class="field" rows="6" readonly aria-label="Your message"></textarea><div class="row">${by ? '<button class="btn main" type="button" autofocus>Copy the message</button>' : `<a class="btn main" autofocus href="${telTo(to.call)}">Call ${esc(to.call)}</a>`}${to.email ? `<a class="btn" href="${esc(mailTo(to.email, subject, words))}">Open it in my email</a>` : ''}${by && to.call && to.call != to.text ? `<a class="btn" href="${telTo(to.call)}">Call ${esc(to.call)}</a>` : ''}</div><p class="b-told" role="status"></p>`, 'sendit')), box = t.$('textarea', d), told = s => { t.$('.b-told', d).textContent = s; };
  box.value = words; t.$('button.main', d)?.addEventListener('click', async () => { const ok = await copy(words); if (!ok) box.select(); told(ok ? where(to) : 'Copy the words above.'); });
  t.$$('[data-at]', d).forEach(b => b.addEventListener('click', async () => told(await copy(b.dataset.at) ? `Copied ${b.dataset.at}.` : 'Copy it by hand, from the line above.'))); return 'box';
};
const where = to => `Copied. Paste it in ${to.text ? `a text to ${to.text}` : `an email to ${to.email}`}.`;
// Every askLink in a section
export const asks = (box, t) => box.addEventListener('click', e => { const a = e.target.closest('[data-ask]'); if (!a || onPhone()) return; e.preventDefault(); send({ words: a.dataset.ask, subject: a.dataset.subject }, t); });

// Runs the end of a form (ends in parts/send.mjs). words() and subject() give the message as it is now, missing() gives [the part of the form, what to say] when something has to be filled in first
export const finish = (f, t, { to = { text: t.site.text, email: t.site.email, call: t.site.phone }, words, subject, missing, photos, sent }) => {
  const { $, $$ } = t, say = $('.b-say', f), told = $('.b-told', f); let m = null; f.noValidate = true;
  const clear = () => { if (!m) return; m[0].classList.remove('is-miss'); m[1].remove(); m[2].removeAttribute('aria-describedby'); m[2].removeAttribute('aria-invalid'); m = null; };
  const stop = () => { clear(); const x = missing?.(); if (!x) return false; const [box, s] = x, e = document.createElement('span'), field = $('input:checked', box) || $('input,textarea,button', box) || box; e.className = 'b-miss'; e.id = 'miss' + Math.random().toString(36).slice(2, 7); e.setAttribute('role', 'alert'); e.textContent = s; box.append(e); box.classList.add('is-miss'); field.setAttribute('aria-describedby', e.id); if (field.matches('.field')) field.setAttribute('aria-invalid', 'true'); m = [box, e, field]; field.focus({ preventScroll: true }); box.scrollIntoView({ block: 'center', behavior: t.still ? 'instant' : 'smooth' }); return true; };
  const draw = () => { const w = words(); say.textContent = w; $$('[data-by=email]', f).forEach(a => { a.href = mailTo(t.site.email, subject(), w); }); $$('[data-by=text]', f).forEach(a => { a.href = smsTo(t.site.text, w); }); };
  const SAY = { text: 'Now send the text that opens.', email: 'Now send the email that opens.', box: '' };
  f.addEventListener('submit', e => { e.preventDefault(); if (stop()) return; draw(); told.textContent = SAY[send({ to, words: words(), subject: subject(), photos: photos?.() }, t)]; sent?.(); });
  f.addEventListener('click', async e => { const a = e.target.closest('[data-by]'); if (!a || a.dataset.by == 'call') return; if (stop()) return e.preventDefault(); draw(); if (a.dataset.by == 'copy') told.textContent = await copy(words()) ? where(to) : 'Hold your finger on the words to copy them.'; else told.textContent = SAY[a.dataset.by]; sent?.(); });
  const change = () => { if (m && missing()?.[0] != m[0]) clear(); told.textContent = ''; draw(); }; f.addEventListener('input', change); f.addEventListener('change', change); draw(); return { draw, clear };
};
