// ours, with their first button (Call) as the gold one in the box and Directions after it
import ours from '../engine/parts/hours.mjs';
export default { ...ours, html: (site, o, h) => ours.html(site, o, h).replace('<div class="row">', m => m + h.act('call', { cls: 'btn main' })) };
