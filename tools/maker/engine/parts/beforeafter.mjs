// Before and after: drag the line, tap, or use the arrow keys. site.beforeAfter [{ before, after, say }]. Script: client/beforeafter.js.
import { size } from './lib.mjs';
export default { js: 1, html(site, o, h) {
  const B = (site.beforeAfter || []).filter(b => b?.before && b.after).slice(0, o.max || 99), sizes = `auto, (min-width: 900px) ${B.length > 1 ? 50 : 92}vw, 100vw`; if (!B.length) return '';
  return `<div class="bas n${Math.min(B.length, 4)}">${B.map(b => { const say = b.say ? ': ' + b.say : '', after = h.pic(b.after, { alt: 'After' + say, cls: 'ba-after', sizes }), [w, q] = size(after); return `<figure class="ba"><div class="ba-box" style="--r:${Math.max(.75, Math.min(1.9, w / q)).toFixed(3)}">${after}${h.pic(b.before, { alt: 'Before' + say, cls: 'ba-before', sizes })}<span class="ba-tag" aria-hidden="true">Before</span><span class="ba-tag b" aria-hidden="true">After</span><input type="range" min="0" max="100" value="50" aria-label="${h.esc('How much of the before photo shows' + (b.say ? ', ' + b.say : ''))}" data-live><i class="ba-line" aria-hidden="true"></i></div>${b.say ? `<figcaption>${h.esc(b.say)}</figcaption>` : ''}</figure>`; }).join('')}</div>`;
} };
