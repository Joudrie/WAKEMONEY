// A piece of plain HTML that was made for this one site.   { file: 'parts/thing.html' }
import fs from 'fs';
export default { html(site, o) { if (!o.file) return ''; if (!fs.existsSync(o.file)) throw Object.assign(Error(`The section html wants “${o.file}”, which isn’t in this folder.`), { known: 1 }); return fs.readFileSync(o.file, 'utf8'); } };
