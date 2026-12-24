// Writes today's hours on the plate, holidays included.
export default t => { const H = t.hoursOn(t.now()), say = x => { const m = t.mins(x) % 1440; return m ? t.clock(m) : 'midnight'; }; if (H) t.$$('[data-today]').forEach(e => e.textContent = H.length ? 'Today ' + H.map(s => s.split('-').map(say).join(' to ')).join(', ') : 'Closed today'); };
