// Writes the small line on the hanging sign: "until 6 pm" or "opens Tuesday at 9 am".
export default t => { const go = () => { const o = t.open(); if (o) t.$$('[data-when]').forEach(e => e.textContent = o.on ? `until ${o.until}` : o.next ? `until ${o.today ? '' : o.day == 'tomorrow' ? 'tomorrow, ' : o.day.slice(0, 3) + ', '}${o.next}` : 'for now'); }; go(); setInterval(go, 60000); };
