// Homes: sort by status, and ask about one.
import { asks } from './send.js';
export default (el, data, t) => { asks(el, t); const C = t.$$('.picks .chip', el); C.forEach(c => c.addEventListener('click', () => { C.forEach(x => x.setAttribute('aria-pressed', x == c)); t.$$('.homes>li', el).forEach(l => { l.hidden = !!c.dataset.in && l.dataset.in != c.dataset.in; }); })); };
