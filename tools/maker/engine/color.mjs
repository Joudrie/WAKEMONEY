// Works out readable colors from the owner's two. The first part is what styles get as C.
const known = h => { const s = String(h).trim().replace('#', ''), l = s.length == 3 || s.length == 4 ? [...s.slice(0, 3)].map(c => c + c).join('') : s.slice(0, 6); return /^[0-9a-f]{6}$/i.test(l) ? '#' + l.toLowerCase() : ''; };
export const rgb = h => { h = known(h); if (!h) throw Error('That isn’t a color. Write it like #ffc21a.'); return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); };
export const hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };   // t = how much of b
export const lum = h => { const [r, g, b] = rgb(h).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
// words on this color: dark or light, whichever reads better. A light answer wins when it's good enough, it looks better on strong colors
export const on = (bg, dark = '#111111', light = '#ffffff') => contrast(bg, light) >= 4.5 ? light : contrast(bg, dark) >= 4.5 ? dark : contrast(bg, '#000000') > contrast(bg, '#ffffff') ? '#000000' : '#ffffff';
// push a color toward black or white until it can be read on bg
export const read = (c, bg, need = 4.5) => { const to = lum(bg) > .18 ? '#000000' : '#ffffff'; for (let t = 0; t <= 1; t += .04) { const m = mix(c, to, t); if (contrast(m, bg) >= need) return m; } return to; };
export const alpha = (c, a) => `rgb(${rgb(c).join(' ')} / ${a})`;

// ---------- the build's own ----------
const NAMES = { black: '#111111', white: '#ffffff', red: '#c8281e', green: '#1f7a3d', blue: '#1d4fb8', navy: '#17306b', yellow: '#ffd21f', gold: '#d9a520', orange: '#f07c1a', pink: '#e6478f', 'hot pink': '#e6007a', purple: '#6b2fa0', brown: '#6b4226', gray: '#6b7078', grey: '#6b7078', silver: '#b8bcc2', teal: '#0f7f86', maroon: '#7a1f2b', tan: '#c9a87c', lime: '#a6f000' };
// what the owner wrote → #rrggbb, or '' when nobody can tell
// "navy", { set: 'navy', second: '#…' } or their own { main, second, third } -> the colors themselves. sets = colors.json
export const named = (c, sets = {}) => { const s = typeof c == 'string' ? c : c?.set, own = typeof c == 'string' ? {} : Object.fromEntries(Object.entries(c || {}).filter(([n, v]) => n != 'set' && v)); if (!s) return own; const k = s.trim().toLowerCase(), { name, ...x } = sets[k] || Object.values(sets).find(v => v.name.toLowerCase() == k) || {}; return { ...(x.main ? x : clean(s) ? { main: s } : {}), ...own }; };
export const clean = c => known(c || '') || NAMES[String(c || '').trim().toLowerCase()] || '';
// #rrggbb → the word a person would say for it
const SAY = { black: '111111 1c1c20', 'dark gray': '3a3d42 45484d', gray: '6b7078 8a8d92 a8abb0', 'light gray': 'd4d6d9 c3c6ca', white: 'ffffff f7f7f5', cream: 'fbf3df f4e8c8 faf0e0', tan: 'c9a87c d8c0a0 b89a72', brown: '6b4226 7d5233 8a5a34 54341f', 'dark brown': '3b2417 2e1c12', red: 'c8281e e0301e d8392b b3201a', 'dark red': '8e1b16 7a1712', maroon: '6a1a28 7a1f2b 541420 800000', pink: 'e6478f f075a8 d94f8a', 'hot pink': 'e6007a ff1493 f0148c', 'dark pink': 'c2215f b02a63', 'light pink': 'f7bfd0 f9d5df', coral: 'f2796b ff7f5c f4866e', orange: 'f07c1a e8641b f58a2c ff8c1a', rust: 'a8431c b24a22', gold: 'd9a520 f4b45f e0b354 c8963a f3b84a e2c08a', yellow: 'ffd21f ffc527 ffe14a f6c445', olive: '6b6b2a 7c7a35 565a22', lime: 'a6f000 b8e62e 9ad94a', green: '1f7a3d 2f9a4f 3fae5a 1d8a45', 'light green': 'a8dcb0 c4e8c4', 'forest green': '1b5e38 14503a 17423a 1d3b2a 1d5a3f 103a28', mint: 'b8ecd4 9fe3c4', teal: '0f7f86 0b6f78 23505a 1a9a98', turquoise: '2ec4c0 40d0cc', 'light blue': '9ccbee bcdcf4 7fb8e6', blue: '1d4fb8 1f66e5 2468dc 3a7be0', 'dark blue': '0f4c6b 124a70 1f4e79', 'blue gray': '5b7083 6f8496', navy: '17306b 14284b 1b2a5e 1c2d4b 1b2f5c 0f1c3a', purple: '6b2fa0 7d3fb8 5a2d8c', lavender: 'c0a8e8 d4c4f0', plum: '4b2348 5a2a62 5f2a6e 4b2142 6e2a5c 3a1836' };
const lab = h => { const [r, g, b] = rgb(h).map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4), l = Math.cbrt(.4122 * r + .5363 * g + .0515 * b), m = Math.cbrt(.2119 * r + .6807 * g + .1074 * b), s = Math.cbrt(.0883 * r + .2817 * g + .6300 * b); return [.2105 * l + .7936 * m - .0041 * s, 2 * (1.978 * l - 2.4286 * m + .4506 * s), 2 * (.026 * l + .7828 * m - .8087 * s)]; };
export const called = c => { const h = clean(c); if (!h) return ''; const p = lab(h); let best = ['', 9]; for (const [n, L] of Object.entries(SAY)) for (const x of L.split(' ')) { const d = Math.hypot(...lab('#' + x).map((v, i) => v - p[i])); if (d < best[1]) best = [n, d]; } return best[0]; };
const color = x => /^#[0-9a-f]{3,8}$/i.test(x || '');
// the pairs every page uses. Moves the words or the light band until they read, never the owner's color. One line for each thing it moved
export const mend = v => [['--ink', '--bg', 'The words'], ['--ink', '--tint', 'The light band'], ['--on', '--main', 'The words on the main color'], ['--on2', '--second', 'The words on the second color']].flatMap(([a, b, what]) => {
  if (!color(v[a]) || !color(v[b]) || contrast(v[a], v[b]) >= 4.5) return []; const k = b == '--tint' ? b : a, was = v[k]; if (k == '--tint') { const end = lum(v[a]) < .18 ? '#ffffff' : '#000000'; for (let t = 0; t <= 1 && contrast(v[a], v[k]) < 4.5; t += .05) v[k] = mix(was, end, t); } else v[k] = a == '--ink' ? read(was, v[b]) : on(v[b]); return [`${what} went from ${was} to ${v[k]} so it can be read.`];
});

const css = c => clean(c) || '#222222', ratio = contrast, far = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i])), dark = c => lum(c) < .18, push = read, reads = (bg, L, min = 4.5) => L.find(c => ratio(bg, c) >= min) || [...L].sort((a, b) => ratio(bg, b) - ratio(bg, a))[0];
// One background and everything that can stand on it.
export const tone = (bg, ink, m, s, soft = .08) => {
  const box = ratio(mix(bg, ink, soft), ink) >= 4.5 ? mix(bg, ink, soft) : mix(bg, dark(ink) ? '#ffffff' : '#000000', soft * 1.3), main = ratio(m, bg) >= 1.35 && far(m, bg) > 60 ? m : ink, on = reads(main, ['#ffffff', bg, ink, '#141414']), second = far(s, bg) > 60 && far(s, main) > 40 ? s : main == ink ? mix(bg, ink, .2) : ink;
  return { '--bg': bg, '--ink': ink, '--tint': box, '--main': main, '--on': on, '--second': second, '--on2': reads(second, [ink, '#ffffff', '#141414', bg]), '--link': push(main, bg), '--line': mix(bg, ink, .2) };
};
// { plain, tint, main, ink }: what a section gets with each `tone`
export const tones = ({ main, second }) => {
  const m = css(main), ink = mix(m, '#0b0b0e', dark(m) ? .78 : .9), s = css(second || (dark(m) ? mix(m, '#ffffff', .8) : ink)), light = mix(m, '#ffffff', dark(m) ? .92 : .84);
  return { plain: { ...tone('#ffffff', ink, m, s), '--tint': light }, tint: { ...tone(light, ink, m, s), '--tint': '#ffffff' }, main: tone(m, reads(m, ['#ffffff', ink, '#000000']), m, s, .12), ink: tone(ink, '#ffffff', m, s, .1) };
};
