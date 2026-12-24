// The chosen what, day and time slide into the button. Book and Add in a list carry their line along to the picker.
export default t => {
  // a pale cut-out logo can't be seen on white: look at its pixels, give it a dark plate
  t.$$('.mark:not(.own,.pale) img').forEach(m => m.decode().then(() => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 40; x.drawImage(m, 0, 0, 40, 40); const p = x.getImageData(0, 0, 40, 40).data; let n = 0, l = 0; for (let i = 0; i < p.length; i += 4) { n += p[i + 3]; l += p[i + 3] * (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11); } m.parentNode.classList.toggle('pale', n > 0 && l / n > 205); }).catch(() => { }));
  const { $, $$ } = t, now = t.now();
  $$('form.book').forEach(f => {
    const b = $('button[type=submit]', f), ask = b.textContent.trim(), days = $('.days', f), times = $('.times', f), Q = [];
    const when = () => { const x = $('input:checked', days), y = $('input:checked', times)?.value || '', n = +x.parentNode.querySelector('b').textContent, w = x.parentNode.querySelector('i').textContent; let q = now; for (let i = 0; i < 29; i++) { q = t.plus(now, i); if (q.getDate() == n && (w == 'Today' ? !i : t.LONG[q.getDay()].startsWith(w))) break; }
      const day = w == 'Today' ? 'today' : q - t.plus(now, 0) < 6.5 * 864e5 ? t.LONG[q.getDay()] : q.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); return /\d/.test(y) ? `${day} at ${/^(7|8|9|10|11)(:\d+)? pm/.test(y) ? y : y.replace(/ [ap]m/, '').replace(/^\d+$/, '$&:00')}` : `${day}, ${y.toLowerCase()}`; };
    const say = () => { const s = [$('.b-what input:checked', f)?.value, when()].filter(Boolean).join(', '); return s[0].toUpperCase() + s.slice(1); };
    b.innerHTML = '<span class="sum"></span><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"/></svg>'; b.classList.add('bar'); const box = $('.sum', b); let last = '';
    const put = move => { const s = say(); if (s == last) return; last = s; b.setAttribute('aria-label', `${ask}: ${s}`); const n = document.createElement('span'), old = Q.splice(0); n.textContent = s; box.append(n); Q.push(n);
      old.forEach(o => { if (!move || t.still) return o.remove(); o.animate([{ transform: 'none' }, { transform: 'translateY(160%)' }], { duration: 260, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' }).onfinish = () => o.remove(); });
      if (move && !t.still) n.animate([{ transform: 'translateY(-180%)' }, { transform: 'none' }], { duration: 420, delay: 90, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'backwards' }); };
    put(); f.addEventListener('change', () => put(1));
    f.take = v => { const i = $$('.b-what input', f).find(x => x.value == v); if (!i) return 0; i.checked = true; i.dispatchEvent(new Event('change', { bubbles: true })); i.parentNode.scrollIntoView({ block: 'nearest', inline: 'start' }); return 1; };
  });
  const [, k, v] = decodeURIComponent(location.hash).match(/^#(pick|add)=(.+)$/) || [], F = $('form.book');
  if (k == 'pick') F?.take(v);
  if (k == 'add') { const I = $$('.o-item').filter(i => i.dataset.n == v || $('span', i)?.firstChild.textContent.trim() == v); if (I.length == 1) $('[data-d="1"]', I[0]).click(); if (I[0]) { I.forEach(i => i.classList.add('look')); requestAnimationFrame(() => I[0].scrollIntoView({ block: 'center', behavior: 'instant' })); } }
  if (k) history.replaceState(null, '', location.pathname);
  if (F) $$('a[data-pick]').forEach(a => a.addEventListener('click', e => { if (F.take(a.dataset.pick)) { e.preventDefault(); F.scrollIntoView({ block: 'center', behavior: t.still ? 'auto' : 'smooth' }); $('.b-what input:checked', F).focus({ preventScroll: true }); } }));
};
