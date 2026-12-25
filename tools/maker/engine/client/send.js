// Getting the finished words to the shop: a real text or email on a phone, a box with the words to copy on a computer. Used by every form, and by every link that texts.
export const onPhone = () => /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) || (navigator.maxTouchPoints > 0 && innerWidth < 600 && matchMedia('(pointer:coarse)').matches);
const digits = n => { const d = String(n).replace(/\D/g, ''); return '+' + (d.length == 10 ? '1' + d : d); }, esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const telTo = n => 'tel:' + digits(n);
// “?&body=” is the one spelling that iPhone and Android both fill in
export const smsTo = (n, words) => `sms:${digits(n)}?&body=${encodeURIComponent(words)}`;
export const mailTo = (to, subject, words) => `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(words.replace(/\n/g, '\r\n'))}`;
export const copy = async s => { try { await navigator.clipboard.writeText(s); return true; } catch { const a = document.createElement('textarea'), f = document.activeElement; a.value = s; a.className = 'sr'; (document.querySelector('dialog[open]') || document.body).append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch {} a.remove(); f?.focus?.(); return ok; } };
// The button says it for a moment, right where they tapped
const did = (b, s = 'Copied') => { b.dataset.was ??= b.textContent; b.style.minWidth ||= b.offsetWidth + 'px'; b.textContent = s; clearTimeout(b.wait); b.wait = setTimeout(() => { b.textContent = b.dataset.was; }, 3000); };
// Remembers what somebody typed, for two weeks unless told otherwise
export const keep = (id, days = 14) => { const k = 'keep-' + id; return { get: () => { try { const o = JSON.parse(localStorage.getItem(k)); return Date.now() - o.at < days * 864e5 ? o.v : null; } catch { return null; } }, set: v => { try { localStorage.setItem(k, JSON.stringify({ at: Date.now(), v })); } catch {} }, clear: () => { try { localStorage.removeItem(k); } catch {} } }; };
// A line that ends open ('My town:', 'The car is a ') still has to be filled in
export const open = (w, start) => !w.trim() || /:[ \t]*$/m.test(w) || w === start && / $/.test(w);
const go = href => { const a = document.createElement('a'); a.href = href; a.hidden = true; document.body.append(a); a.click(); a.remove(); };

// send({ words, subject, to, photos }, t): opens the text or the email, says what it did ('text', 'email' or 'box'). to = { text, email, call }, or left out for the shop itself
export const send = ({ to, words, subject = 'From your website', photos, form = '', warn = [] }, t) => {
  const s = t.site || {}; to = !to ? { text: s.text, email: s.email, call: s.phone } : typeof to == 'string' ? /@/.test(to) ? { email: to } : { text: to, call: s.phone } : to;
  const by = to.text ? 'text' : to.email ? 'email' : '', href = by == 'text' ? smsTo(to.text, words) : by ? mailTo(to.email, subject, words) : '', phone = onPhone() && by, name = d => { d.setAttribute('aria-label', 'Your message'); return d; };
  // only a phone number: call. On a computer the number is on the button already
  if (!by && words) { if (onPhone()) go(telTo(to.call)); return onPhone() ? 'call' : 'dial'; }
  if (phone && by == 'text' && !photos) { go(href); return by; }
  if (phone && by == 'text') { // a website can't put pictures in a text, so say so before the text opens
    const d = name(t.dialog(`<h2>Now add your photos</h2><p>Your text opens filled in, but a website can’t put photos in it. Before you send it, tap the <b>+</b> or the camera next to the words and pick them.</p><div class="row"><a class="btn main" autofocus href="${esc(href)}">Open my text</a>${to.call ? `<a class="btn" href="${telTo(to.call)}">Or call ${esc(to.call)}</a>` : ''}</div>`, 'sendit')); t.$('.btn.main', d).addEventListener('click', () => setTimeout(() => d.close(), 600)); return 'box';
  }
  // on a computer, and for every email (plenty of phones have no mail program set up): where it goes, big and with its own button to copy it, then the words
  const at = (say, x, what) => `<p class="s-to"><span>${say}</span> <b>${esc(x).replace('@', '<wbr>@')}</b> <button class="btn" type="button" data-at="${esc(x)}">Copy the ${what}</button></p>`;
  // an email from somebody else's program, or pasted by hand: the shop wants a number to answer to
  const mine = words && by == 'email' && !onPhone() && !/\d{3}\D{0,3}\d{3}\D?\d{4}/.test(words) && !/^My (email|number):/m.test(words);
  words ||= ''; const far = photos && to.text && !to.email && !onPhone();   // the pictures are on their phone
  const top = warn.length, d = name(t.dialog(`<h2${top ? ' tabindex="-1" autofocus' : ''}></h2>${warn.map(x => `<p class="s-warn">${esc(x)}</p>`).join('')}${form ? `<p><a class="btn main s-form" href="${esc(form)}">Use the short form</a></p>` : ''}${to.text ? at('Text it to', to.text, 'number') : ''}${to.email ? at(to.text || form ? 'Or email it to' : 'Email it to', to.email, 'address') : ''}${photos ? `<p>${far ? 'Put these words in the text and add your pictures.' : 'Add your photos before you send it.'}</p>` : ''}${mine ? '<p class="s-num"><label for="mynum">Your phone number, so they can answer</label><input class="field" id="mynum" type="tel" inputmode="tel" autocomplete="tel"></p>' : ''}<textarea class="field" rows="${words ? 6 : 4}" aria-label="Your message"></textarea><div class="row">${to.email && onPhone() ? `<a class="btn${form ? '' : ' main'}"${top ? '' : ' autofocus'} href="${esc(mailTo(to.email, subject, words))}">Open it in my email</a><button class="btn copy" type="button">Copy the message</button>` : `<button class="btn${form ? '' : ' main'} copy" type="button"${top ? '' : ' autofocus'}>Copy the message</button>${to.email ? `<a class="btn" href="${esc(mailTo(to.email, subject, words))}">Open it in my email</a>` : ''}`}${to.call ? `<a class="btn" href="${telTo(to.call)}">Or call ${esc(to.call)}</a>` : ''}</div><p class="b-told" role="status"></p>`, 'sendit')), box = t.$('textarea', d), told = s => { t.$('.b-told', d).textContent = s; }, mail = t.$('a[href^="mailto:"]', d), title = () => { t.$('h2', d).textContent = far ? 'Do this one on your phone' : open(box.value, words) ? 'Write your message' : 'Your message is ready'; if (mail) mail.href = mailTo(to.email, subject, box.value); };
  box.value = words; title(); box.addEventListener('input', () => { title(); told(''); });
  t.$('#mynum', d)?.addEventListener('input', e => { const v = e.target.value.trim(); box.value = box.value.replace(/\nMy number: .*$/, '') + (v ? `\nMy number: ${v}` : ''); title(); told(''); });
  t.$('.s-form', d)?.addEventListener('click', e => { if (toForm(t)) e.preventDefault(); d.close(); });
  // an open line: the cursor goes there, and nothing is copied yet
  const gap = () => { const m = /:[ \t]*$/m.exec(box.value), i = m ? m.index + m[0].length : box.value.length; box.focus(); box.setSelectionRange(i, i); }; if (top) { t.$('h2', d).focus({ preventScroll: true }); d.scrollTop = 0; } else if (open(words, words) && !form) gap();
  t.$('button.copy', d)?.addEventListener('click', async () => { if (open(box.value, words)) { gap(); return told(box.value.trim() ? 'Fill in the empty line first.' : 'Write your message first.'); } const ok = await copy(box.value); ok ? did(t.$('button.copy', d)) : box.select(); told(ok ? where(to) : 'Copy the words above.'); });
  copies(d, t); return 'box';
};
// The form on this page, if there is one: go there
const toForm = t => { const f = t.$('form.quote:not(.q-try)'); if (!f || !f.getClientRects().length) return false; t.$('dialog[open]')?.close(); f.scrollIntoView({ block: 'start', behavior: t.still ? 'instant' : 'smooth' }); t.$('input,textarea', t.$('.b-what,.q-one,.b-name', f) || f)?.focus({ preventScroll: true }); return true; };
const copies = (d, t) => t.$$('[data-at]', d).forEach(b => b.addEventListener('click', async () => { const ok = await copy(b.dataset.at); if (ok) did(b); t.$('.b-told', d).textContent = ok ? `Copied ${b.dataset.at}.` : 'Copy it by hand, from the line above.'; }));
const where = to => !to.text && !to.email ? 'Copied. The words stay here too.' : `Copied. Paste it in ${to.text ? `a text to ${to.text}` : `an email to ${to.email}`}.`;
// A phone number somebody can call back, and an email
export const realPhone = s => (s.match(/\d/g) || []).length > 9, realMail = s => /^\S+@\S+\.\S+$/.test(s.trim());
// '+17815550131' → '(781) 555-0131'
export const pretty = n => String(n).replace(/^(?:sms|tel):|[?&].*$/g, '').replace(/^\+?1?(\d{3})(\d{3})(\d{4})$/, '($1) $2-$3');
// A link that texts does nothing on a computer without a texting app, and one that emails does nothing anywhere without a mail program, so they open the box. One that calls shows the number
export const links = t => document.addEventListener('click', e => {
  // “Text us a picture” on a button to the form: on a phone it does what it says
  const p = t.site.text && onPhone() && e.target.closest('a[data-act=quote]'); if (p && !e.defaultPrevented && /^\s*text\b/i.test(p.textContent)) { e.preventDefault(); const pic = /photo|picture|\bpics?\b/i.test(p.textContent), w = t.$('template[data-asks]')?.content.textContent || 'Hi. Can I get a price? Photos are with this message.'; return go(smsTo(t.site.text, pic ? w : w.replace(' Photos are with this message.', ''))); }
  const a = e.target.closest('a[data-ask],a[href^="sms:"],a[href^="tel:"],a[href^="mailto:"]'); if (!a || e.defaultPrevented || a.closest('.sendit')) return; const u = a.getAttribute('href'), mail = u.startsWith('mailto:'); if (onPhone() && !mail) return;
  if (u.startsWith('tel:')) { const n = pretty(u), s = t.$('span', a) || a; if (!/\d{4}/.test(a.textContent)) { const was = s.textContent.trim(), b = a.getBoundingClientRect(); if (was) { a.setAttribute('aria-label', `${was}, ${n}`); a.style.minWidth = b.width + 'px'; a.style.minHeight = b.height + 'px'; } s.style.whiteSpace = 'nowrap'; s.textContent = n; } return; }
  e.preventDefault(); const n = u.startsWith('sms:') ? pretty(u) : '', q = new URLSearchParams(u.split('?')[1] || ''), w = (a.dataset.ask || q.get('body') || '').replace(/\r/g, ''), ours = !n || digits(n) == digits(t.site.text || '');
  // nothing written yet, and there's a form that writes it: go there
  if (!w && ours && !mail && !a.dataset.by) { if (toForm(t)) return; if (t.site.form && t.site.form[0] != '#') { location.href = t.site.form; return; } }
  const to = mail ? { email: decodeURIComponent(u.slice(7).split('?')[0]), call: t.site.phone } : ours ? { text: t.site.text, call: t.site.phone, ...(a.dataset.ask && { email: t.site.email }) } : { text: n };
  const M = mail && !w && to.email == t.site.email && JSON.parse(t.$('#mail')?.textContent || 'null'); if (M) return send({ ...M, to }, t);
  send({ words: a.dataset.by ? w || t.$('.b-say', a.closest('form'))?.textContent : w, subject: a.dataset.subject || q.get('subject') || undefined, photos: 'photos' in a.dataset, to }, t);
});

// Came from a button about one thing (?for=Stone walls|Walls): that choice is picked, when exactly one of them fits. meant(['Mowing', 'Patio or wall'], ['Ask about a wall']) → 'Patio or wall'
const SMALL = 'the and our your you what with for from get ask about price prices this that need how can use let see send text call picture photo photos work job'.split(' '), stems = s => s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/ +/).filter(w => w.length > 2 && !SMALL.includes(w)).map(w => w.replace(/s$/, '').replace(/(ing|er)$/, '').replace(/e$/, ''));
export const meant = (names, asked) => { for (const a of asked) { const k = names.filter(n => n.toLowerCase() == a.toLowerCase()); if (k.length == 1) return k[0]; const A = stems(a), S = names.map(n => stems(n).filter(w => A.includes(w)).length), m = Math.max(0, ...S); if (m && S.filter(x => x == m).length == 1) return names[S.indexOf(m)]; } return ''; };
const choose = (box, q) => { const R = [...box.querySelectorAll('input[type=radio],input[type=checkbox]')], n = meant(R.map(r => r.value), q.split('|')), r = n && R.find(r => r.value == n); if (r) r.checked = true; return r; };
// The picked one is on the screen, not behind the bar at the bottom of a phone or off the side of a sliding row
const show = (r, still = 1) => { const e = r.closest('.pick') || r, b = e.getBoundingClientRect(), bar = [...document.querySelectorAll('.dock.on,.tbar.on')].map(x => x.getBoundingClientRect()).find(x => x.height && x.top > innerHeight / 2), end = bar ? bar.top : innerHeight, row = e.parentElement.getBoundingClientRect(), off = b.top < 90 || b.bottom > end - 8; if (b.height && (off || b.left < row.left - 1 || b.right > row.right + 1)) e.scrollIntoView({ block: off ? 'center' : 'nearest', inline: 'center', behavior: still ? 'instant' : 'smooth' }); };
export const carry = (box, t) => {
  if (!box) return; const q = new URLSearchParams(location.search).get('for');
  if (q) { const r = choose(box, q), go = () => setTimeout(() => show(r), 60); if (r) document.readyState == 'complete' ? go() : addEventListener('load', go, { once: true }); history.replaceState(history.state, '', location.pathname + location.hash); }
  // a link on this page that's about one job: no new page, only the pick
  document.addEventListener('click', e => { const a = e.target.closest('a[href*="for="],a[data-about]'); if (!a || e.defaultPrevented || a.origin != location.origin || a.pathname != location.pathname) return; const r = choose(box, new URLSearchParams(a.search).get('for') || a.textContent); if (!r) return; e.preventDefault(); r.dispatchEvent(new Event('change', { bubbles: true })); show(r, t?.still); r.focus({ preventScroll: true }); });
};
// A row of choices that slides sideways: words inside it would slide away
export const slides = e => /auto|scroll/.test(getComputedStyle(e).overflowX);
// Runs the end of a form (ends in parts/send.mjs). words() and subject() give the message as it is now, missing() gives [the part of the form, what to say] when something has to be filled in first. wrong() is the same for an answer that can't be: that stops a call too, an empty box doesn't
export const finish = (f, t, { to = { text: t.site.text, email: t.site.email, call: t.site.phone }, words, subject, missing, wrong, photos, sent, need }) => {
  const { $, $$ } = t, say = $('.b-say', f), told = $('.b-told', f), talk = !to.text && !to.email, line = $('.b-line', f); let m = null; f.noValidate = true;
  // “A text opens, filled in” isn't what happens on a computer
  if (line && to.text && !onPhone()) line.textContent = 'On a computer you get the words to copy, and the number to text them to.';
  const clear = () => { if (!m) return; m[0].classList.remove('is-miss'); m[1].remove(); m[2].removeAttribute('aria-describedby'); m[2].removeAttribute('aria-invalid'); m = null; };
  const stop = () => { clear(); const x = !talk || need ? missing?.() : wrong?.(); if (!x) return false; const [box, s] = x, e = document.createElement('span'), field = $('input:checked', box) || $('input,textarea,button', box) || box; e.className = 'b-miss'; e.id = 'miss' + Math.random().toString(36).slice(2, 7); e.setAttribute('role', 'alert'); e.textContent = s; slides(box) ? box.after(e) : box.append(e); box.classList.add('is-miss'); if (!box.getClientRects().length) box.style.display = 'block'; field.setAttribute('aria-describedby', e.id); if (field.matches('.field')) field.setAttribute('aria-invalid', 'true'); m = [box, e, field]; field.focus({ preventScroll: true }); box.scrollIntoView({ block: 'center', behavior: t.still ? 'instant' : 'smooth' }); return true; };
  const draw = () => { const w = words(); say.textContent = w; $$('[data-by=email]', f).forEach(a => { a.href = mailTo(t.site.email, subject(), w); }); $$('[data-by=text]', f).forEach(a => { a.href = smsTo(t.site.text, w); }); };
  const only = $('.b-only', f), tell = () => { if (only) only.textContent = $$('.b-what:not(.q-one) input:checked', f).map(r => r.dataset.only).filter(Boolean).join(' '); }; tell(); f.addEventListener('change', tell);
  const SAY = { text: 'Now send the text that opens.', email: 'Now send the email that opens.', box: '', call: 'What to say is right above.', dial: `Call ${pretty(telTo(to.call || ''))} and say this.` };
  f.addEventListener('submit', e => { e.preventDefault(); if (stop()) return; draw(); told.textContent = SAY[send({ to, words: words(), subject: subject(), photos: photos?.() }, t)]; sent?.(); });
  f.addEventListener('click', async e => { const a = e.target.closest('[data-by]'); if (!a || a.dataset.by == 'call') return; if (stop()) return e.preventDefault(); draw(); if (a.dataset.by == 'copy') { const ok = await copy(words()); if (ok) did(a); told.textContent = ok ? where(to) : 'Hold your finger on the words to copy them.'; } else told.textContent = a.dataset.by == 'text' && onPhone() ? SAY.text : ''; sent?.(); });
  const change = () => { if (m && missing()?.[0] != m[0]) clear(); told.textContent = ''; draw(); }; f.addEventListener('input', change); f.addEventListener('change', change); draw(); return { draw, clear };
};
