// One big sentence and one or two buttons, to end a page. { line: 'one big sentence', act: 'call' }. Never a button to the page people are already on: then it's the next one that goes somewhere
import { same } from './lib.mjs';
const goes = (h, id) => { const u = id && h.href(id); return u && u[0] != '#' ? u : ''; };
const turn = (site, o, h) => { if (o.act != 'none' && !goes(h, o.act)) o.act = [site.first, site.second, 'call', 'text', 'book', 'quote', 'email', 'directions'].find(a => goes(h, a)) || 'none'; return o.act; };
export default { say: 1, mine: (site, o, h) => turn(site, o, h) == 'none', html(site, o, h) {
  const one = turn(site, o, h), line = o.line || o.say, a = one == 'none' ? '' : h.act(one, { cls: 'btn main' }), b = a && [site.second, site.first].find(x => x && goes(h, x) && !same(site, x, one, h)), two = b ? h.act(b, { cls: 'btn' }) : '';
  return line || a ? `${line ? `<p class="big">${h.esc(line)}</p>` : ''}${a ? `<div class="row">${a}${two}</div>` : ''}` : '';
} };
