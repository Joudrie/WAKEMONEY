// The first picture for a place without photos and without a moving piece: the trade's own pattern, very big and in quiet tones of their color, with one of them lit up.
import * as C from './color.mjs';
const A = '#010203', B = '#040506', D = '#070809';
// draw = one pattern from motifs.mjs. Gives the address of an svg for css
export default (draw, { main, second }, W = 1600, H = 1200, size = 320) => {
  const s = draw({ main: A, second: B }, { ...C, mix: () => D }), w = +s.match(/width="([\d.]+)"/)[1], h = +s.match(/height="([\d.]+)"/)[1], ground = s.match(/<rect[^>]*fill="([^"]+)"/)?.[1] || A, inside = s.replace(/^<svg[^>]*>|<\/svg>$/g, '').replace(/<rect[^>]*\/>/, '');
  const field = main, dark = C.lum(field) < .4, tone = C.mix(field, dark ? '#ffffff' : '#000000', dark ? .11 : .08), tone2 = C.mix(field, dark ? '#ffffff' : '#000000', .06), lit = C.contrast(second, field) > 1.7 ? second : dark ? '#ffffff' : C.mix(field, '#000000', .55);
  const paint = (x, k) => x.replaceAll(ground, field).replaceAll('#fff"', `${field}"`).replaceAll(A, k).replaceAll(B, k).replaceAll(D, k == tone ? tone2 : k), z = size / Math.max(w, h), cols = Math.ceil(W / z / w), rows = Math.ceil(H / z / h), hx = Math.floor(cols * .62), hy = Math.floor(rows * .5), ids = x => x.replace(/id="(\w+)"/g, 'id="$1l"').replace(/href="#(\w+)"/g, 'href="#$1l"');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><defs><pattern id="t" width="${w}" height="${h}" patternUnits="userSpaceOnUse" patternTransform="scale(${z.toFixed(3)})">${paint(inside, tone)}</pattern><clipPath id="c"><path d="M0 0h${w}v${h}H0z"/></clipPath></defs><path fill="${field}" d="M0 0h${W}v${H}H0z"/><path fill="url(#t)" d="M0 0h${W}v${H}H0z"/><g transform="scale(${z.toFixed(3)}) translate(${hx * w} ${hy * h})" clip-path="url(#c)"><path fill="${field}" d="M0 0h${w}v${h}H0z"/>${ids(paint(inside, lit))}</g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};
