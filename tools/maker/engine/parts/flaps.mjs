// The list as a departures board, ["list", { as: "board" }]: every name in letters on flaps, for a barber, a bar, a bakery, a theater. Names, notes and prices come from site.list. Used by list.mjs, looks in list.css, client/list.js lets them flip when somebody gets there
import { tell } from './lib.mjs';
import { jobLink } from './send.mjs';
const MOST = 16;   // letters in a row that still read on a phone. A longer name goes on in the row under it
export const fold = (name, n = MOST) => name.split(/\s+/).reduce((L, w) => { const a = L.at(-1); if (a && a.length + 1 + w.length <= n) L[L.length - 1] = `${a} ${w}`; else L.push(w); return L; }, []);
export const flaps = (site, L, h, top) => {
  const all = L.flatMap(g => g.items), long = all.find(x => x.name.split(/\s+/).some(w => w.length > MOST)); if (!all.length || long) { if (long) tell(`list: as: "board" has no room for “${long.name}” (${MOST} letters a word at most), so it’s the plain list.`); return ''; }
  const n = Math.max(...all.flatMap(x => fold(x.name).map(r => r.length))); let r = 0;
  const row = (x, g) => {
    const to = jobLink(site, h, x), say = `${x.note ? `<span>${h.esc(x.note)}</span>` : ''}${x.p.some(Boolean) ? `<span class="fb-p">${x.p.map((p, k) => !p ? '' : `<b class="i-price" data-fact="price">${x.p.length > 1 && g.cols?.[k] ? `${h.esc(g.cols[k])} ` : ''}${h.esc(p)}</b>`).join(' ')}</span>` : ''}${(to.match(/<span class="i-to">[\s\S]*?<\/span>/) || [''])[0]}`;
    const inner = `<span class="i-name sr">${h.esc(x.name)}</span>${fold(x.name).map(t => { const d = Math.min(r++, 9) * 90; return `<span class="fl" aria-hidden="true">${[...t.toUpperCase().padEnd(n)].map((c, i) => `<i style="--d:${d + i * 28}ms">${h.esc(c.trim())}</i>`).join('')}</span>`; }).join('')}${say ? `<span class="fb-say">${say}</span>` : ''}`;
    return `<li>${to ? `${to.match(/^<a[^>]*>/)[0]}${inner}</a>` : inner}</li>`;
  };
  return `<div class="fb" style="--n:${n}">${L.map(g => `<div class="fb-g" id="${g.id}">${top(g) ? `<h3>${h.esc(g.name)}</h3>` : ''}${g.note ? `<p class="fb-note">${h.esc(g.note)}</p>` : ''}<ul>${g.items.map(x => row(x, g)).join('')}</ul></div>`).join('')}</div>`;
};
