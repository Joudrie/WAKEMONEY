// Homes: sort by status, and ask about one.
import { asks } from './send.js';
export default (el, data, t) => { asks(el, data.to); const C = t.$$('.p-homes-in .chip', el); C.forEach(c => c.addEventListener('click', () => { C.forEach(x => x.setAttribute('aria-pressed', x == c)); t.$$('.p-homes-one', el).forEach(l => { l.hidden = !!c.dataset.in && l.dataset.in != c.dataset.in; }); })); };
