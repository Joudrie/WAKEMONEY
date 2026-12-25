// One big sentence and one or two buttons, to end a page. { line: 'one big sentence', act: 'call' }. Never a button to the page people are already on: then it's the next one that goes somewhere
import { same, me } from './lib.mjs';
const goes = (h, id) => { const u = id && h.href(id); return u && u[0] != '#' ? u : ''; };
const turn = (site, o, h) => { if (o.act != 'none' && !goes(h, o.act)) o.act = [site.first, site.second, 'call', 'text', 'book', 'quote', 'email', 'directions'].find(a => goes(h, a)) || 'none'; return o.act; };
// Our own line follows its button: “Something not working? Call” over “Text me” says “Text me” too, and over any other button only asks. What the owner wrote, and a number to call, stays
const arr = x => Array.isArray(x) ? x : [], flat = t => String(t).toLowerCase().replace(/\b(me|us|i|we)\b|[^a-z0-9]+/g, '');
export const follow = (site, line, act, ours) => { if (typeof line != 'string' || !ours || flat(line) != flat(ours) || act == 'call' || act == 'none' || /\d/.test(line) || !/\bCall\b/.test(line)) return line; return act == 'text' ? line.replace(/\bCall$/, me(site, 'Text us')).replace(/\bCall\b/, 'Text') : line.replace(/\s*\bCall\b.*$/, ''); };
export default { say: 1, prep: (site, o, h) => { const a = turn(site, o, h); if (o.line) o.line = follow(site, o.line, a, [...arr(h.kind?.home), ...arr(h.kind?.pages).flatMap(p => arr(p?.parts))].find(x => x?.[0] == 'note' && x[1]?.line)?.[1].line); return site; }, mine: (site, o, h) => turn(site, o, h) == 'none', html(site, o, h) {
  const one = turn(site, o, h), line = o.line || o.say, a = one == 'none' ? '' : h.act(one, { cls: 'btn main' }), b = a && [site.second, site.first].find(x => x && goes(h, x) && !same(site, x, one, h)), two = b ? h.act(b, { cls: 'btn' }) : '';
  return line || a ? `${line ? `<p class="big">${h.esc(line)}</p>` : ''}${a ? `<div class="row">${a}${two}</div>` : ''}` : '';
} };
