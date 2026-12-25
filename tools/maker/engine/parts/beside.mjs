// On a computer a form leaves half the page empty, so this goes next to it: a photo, or the hours and the number. Phones don't get it. beside: a photo's name, 'hours' or 0
import { table, nowLine, note, known } from './hours.mjs'; import { soft } from './lib.mjs';
export const beside = (site, o, h, x, photo) => {
  // a style that puts the form in its first screen, or fills the other half itself, gets the form alone
  if (!x || !o.tone || o.form || o.beside === 0 || h.style == 'photo') return x;
  const here = h.pages?.find(p => p.id == h.here())?.photo, own = typeof o.beside == 'string' && o.beside != 'hours' ? o.beside : o.beside == 'hours' ? '' : photo, K = known(site), taken = h.on('hours') || h.on('find');
  const img = f => h.pic(f, { sizes: 'auto, (min-width: 900px) 40vw, 1px' }), pic = f => { try { return img(f); } catch (e) { const b = String(f).replace(/^photo-/, ''); if (b == f) throw e; return img(b); } }, all = (site.photos || []).filter(p => !p?.hide).map(p => p.file || p).filter(f => f != here && f != site.home?.photo), any = all.find(f => !soft(site, f)) || all[0];
  const hours = () => `${K ? nowLine + table(site, h) + (site.hoursNote ? `<p class="h-note">${h.esc(site.hoursNote)}</p>` : '') : note(site, h)}${site.phone ? `<p class="v-tel">${h.act('call', { cls: 'tel', label: site.phone, icon: 0 })}</p>` : ''}`;
  const time = !own && (o.beside == 'hours' || !taken) && (K || site.hoursNote), side = own ? pic(own) : time ? hours() : any ? pic(any) : '';
  return side ? `<div class="beside">${x}<aside class="b-side" aria-label="${time ? 'Hours and phone' : 'Photo'}">${side}</aside></div>` : x;
};
