// ours, with one line under its Call button: { "under": "…" }
import ours from '../engine/parts/insurance.mjs';
export default { ...ours, html: (site, o, h) => ours.html(site, o, h) + (o.under ? `<p class="under">${h.esc(o.under)}</p>` : '') };
