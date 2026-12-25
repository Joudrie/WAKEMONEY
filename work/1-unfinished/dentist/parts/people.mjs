// ours, without the line under these names: { "bare": ["Joanne"] }
import ours from '../engine/parts/people.mjs';
export default { ...ours, html: (site, o, h) => ours.html(o.bare ? { ...site, people: site.people.map(p => o.bare.includes(p.name) ? { ...p, say: '' } : p) } : site, o, h) };
