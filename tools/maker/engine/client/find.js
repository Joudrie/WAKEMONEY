// The button that copies the address.
import { copy } from './send.js';
export default (el, data, t) => t.$$('[data-copy]', el).forEach(b => { const s = b.lastElementChild, was = s.textContent; let id; b.addEventListener('click', async () => { s.textContent = await copy(b.dataset.copy) ? 'Copied' : b.dataset.copy; clearTimeout(id); id = setTimeout(() => { s.textContent = was; }, 2500); }); });
