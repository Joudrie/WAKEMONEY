// One big sentence and a button.   { say: 'one big sentence', act: 'call' }
export default { say: 1, html(site, o, h) { const s = o.say; return s || o.act && o.head ? `${s ? h.head([].concat(s), 'p', 'big') : ''}${o.act ? `<div class="go">${h.act(o.act, { cls: 'btn main', icon: true })}</div>` : ''}` : ''; } };
