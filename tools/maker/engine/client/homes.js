// Homes: sort by status.
export default (el, data, t) => { const C = t.$$('.picks .chip', el); C.forEach(c => c.addEventListener('click', () => { C.forEach(x => x.setAttribute('aria-pressed', x == c)); t.$$('.homes>li', el).forEach(l => { l.hidden = !!c.dataset.in && l.dataset.in != c.dataset.in; }); })); };
