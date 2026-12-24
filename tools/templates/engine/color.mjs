// Works out readable colors from the owner's two.
export const rgb = h => { h = h.replace('#', ''); if (h.length == 3) h = [...h].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
export const hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };   // t = how much of b
export const lum = h => { const [r, g, b] = rgb(h).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
// words on this color: dark or light, whichever reads better. A light answer wins when it's good enough, it looks better on strong colors
export const on = (bg, dark = '#111111', light = '#ffffff') => contrast(bg, light) >= 4.5 ? light : contrast(bg, dark) >= 4.5 ? dark : contrast(bg, '#000000') > contrast(bg, '#ffffff') ? '#000000' : '#ffffff';
// push a color toward black or white until it can be read on bg
export const read = (c, bg, need = 4.5) => { const to = lum(bg) > .18 ? '#000000' : '#ffffff'; for (let t = 0; t <= 1; t += .04) { const m = mix(c, to, t); if (contrast(m, bg) >= need) return m; } return to; };
export const alpha = (c, a) => `rgb(${rgb(c).join(' ')} / ${a})`;
