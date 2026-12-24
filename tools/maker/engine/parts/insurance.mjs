// Do you take my insurance? One line per plan with the answer next to it. site.insurance { takes: ['Delta Dental'], some: [['MassHealth', 'Kids only']], no: [], else: ['Anything else', 'Call and we’ll look it up'] }
import { once } from './lib.mjs';
export default { prep: once, head: ['Do you take my insurance?'], html(site, o, h) {
  const i = site.insurance || {}, L = x => [].concat(x || []).filter(Boolean), pair = x => Array.isArray(x) ? x : [x, ''], takes = L(i.takes), some = L(i.some), no = L(i.no), last = i.else && (Array.isArray(i.else) ? i.else : ['Anything else', i.else]); if (!takes.length && !some.length) return '';
  const row = (a, b, cls = '') => `<li${cls && ` class="${cls}"`}><b>${h.esc(a)}</b><span>${b}</span></li>`, act = o.act ?? (last && ['call', 'text', 'email'].find(k => h.href(k)));
  return `<ul class="plain-rows plans">${takes.map(x => row(x, `${h.icon('check')}Yes`, 'is-yes')).join('')}${some.map(pair).map(([a, b]) => row(a, h.esc(b || 'Ask us'))).join('')}${no.map(x => row(x, 'No')).join('')}${last ? row(last[0], h.esc(last[1]), 'else') : ''}</ul>${act ? `<div class="row">${h.act(act, { cls: 'btn main', ...(o.label && { label: o.label }) })}</div>` : ''}`;
} };
