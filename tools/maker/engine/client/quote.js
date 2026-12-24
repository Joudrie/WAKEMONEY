// Asking for a price: writes the message from the answers and keeps them if somebody comes back later.
import { sender, keep } from './send.js';
export const words = v => [`Hi${v.name ? `, this is ${v.name}` : ''}. Can I get a price?`, ...v.a.filter(([, a]) => a).map(([q, a]) => `${q} ${a}`), v.phone && `My number: ${v.phone}`, v.photos && 'Photos are with this message.'].filter(Boolean).join('\n');
export default (el, data, t) => {
  const { $ } = t, f = $('form', el); if (!f) return; const mem = keep('quote'), E = f.elements, val = n => { const e = E[n]; return e?.type == 'radio' ? e.checked ? e.value : '' : (e?.value || '').trim(); }, step = n => $(`[data-step=${n}]`, f), again = $('.p-quote-again', f), names = [...data.ask.map((_, i) => 'q' + i), 'name', 'phone'];
  const S = sender($('.send', el), data.to, { subject: () => `Asking for a price${val('name') ? ', ' + val('name') : ''}`, photos: () => E.photos?.checked, after: () => { again.hidden = true; } });
  const put = (n, x) => { const e = E[n]; if (!e) return; if (e instanceof RadioNodeList || e.type == 'radio') [].concat(e instanceof RadioNodeList ? [...e] : e).forEach(r => { r.checked = r.value == x; }); else e.value = x; };
  const draw = () => { const a = data.ask.map((q, i) => [q, val('q' + i)]), none = a.every(x => !x[1]), i = a.findIndex(x => !x[1]); S.set(words({ name: val('name'), a, phone: val('phone'), photos: E.photos?.checked }), none || (i >= 0 && i < 1) ? [step('q' + Math.max(0, i)), 'Fill this in first.'] : !val('name') ? [step('name'), 'What’s your name?'] : null); };
  const old = mem.get(); if (old && names.some(n => old[n])) { names.forEach(n => old[n] && put(n, old[n])); if (E.photos) E.photos.checked = !!old.photos; again.hidden = false; }
  f.addEventListener('input', () => { draw(); mem.set({ ...Object.fromEntries(names.map(n => [n, val(n)])), photos: E.photos?.checked }); }); f.addEventListener('submit', e => { e.preventDefault(); $('.send', el).scrollIntoView({ block: 'center', behavior: t.still ? 'instant' : 'smooth' }); });
  $('.p-quote-clear', f).addEventListener('click', () => { names.forEach(n => put(n, '')); if (E.photos) E.photos.checked = false; mem.clear(); again.hidden = true; draw(); (step('q0').querySelector('input,textarea') || f).focus(); }); draw();
};
