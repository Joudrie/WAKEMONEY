// Questions people call about. Plain <details>, so it opens without any script.
import { once } from './lib.mjs';
export default { prep: once, html(site, o, h) { const F = (o.items || site.faq || []).map(x => x?.q ? [x.q, x.a] : x).filter(x => x?.[0] && x[1]).slice(0, o.max || 99); return F.length ? `<div class="qs">${F.map(([q, a]) => `<details><summary>${h.esc(q)}</summary>${[].concat(a).map(p => `<p>${h.esc(p)}</p>`).join('')}</details>`).join('')}</div>` : ''; } };
