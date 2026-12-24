// Where they are, how to get there, and every way to reach them. A place without an address shows the towns it goes to.
import { and } from './lib.mjs';
import { line } from './every.mjs';
export default { js: 1, html(site, o, h) {
  const area = site.area || [], city = [site.town, [site.state, site.zip].filter(Boolean).join(' ')].filter(Boolean).join(', '), T = site.text && site.text != site.phone, full = [site.at, city].filter(Boolean).join(', ');
  const at = site.at ? `<div class="p-find-at"><address data-fact="address">${h.esc(site.at)}<br>${h.esc(city)}</address>${site.spot ? `<p class="p-find-spot">${h.esc(site.spot)}</p>` : ''}<div class="row">${h.act('directions', { cls: 'btn main', icon: true })}<button type="button" class="btn" data-copy="${h.esc(full)}">${h.icon('copy')}<span>Copy the address</span></button></div></div>`
    : area.length ? `<div class="p-find-at"><p class="p-find-go">We come to you</p><p class="p-find-spot">${h.esc(and(area))}</p></div>` : '';
  const ways = [site.phone && ['Call', `<a href="${h.tel(site.phone)}" data-act="call" data-fact="phone">${h.esc(site.phone)}</a>`], T && ['Text', `<a href="${h.sms(site.text)}" data-act="text" data-fact="phone">${h.esc(site.text)}</a>`], site.email && ['Email', `<a href="mailto:${h.esc(site.email)}" data-act="email" data-fact="email">${h.esc(site.email).replace('@', '<wbr>@')}</a>`], line(site, h) && ['Hours', line(site, h)]].filter(Boolean);
  return at || ways.length ? `<div class="p-find-in">${at}${ways.length ? `<dl class="p-find-ways">${ways.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>` : ''}</div>` : '';
} };
