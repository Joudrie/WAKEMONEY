// Where they are and how to get there, for a page that doesn't have the hours section (that one shows the address too).
import { onPage } from './lib.mjs';
import { where } from './hours.mjs';
export default { html: (site, o, h) => (onPage(h, site, 'hours') && (site.hours || site.at)) || !(site.at || site.area?.length || site.phone || site.email) ? '' : `<div class="visit">${where(site, h)}${o.photo ? `<div class="v-pic">${h.pic(o.photo, { sizes: 'auto, (min-width: 900px) 40vw, 100vw' })}</div>` : ''}</div>` };
