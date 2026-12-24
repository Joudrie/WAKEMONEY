// Colors: which words read on which background, and the full set a style and its sections get from the owner's two colors.
const hex = c => { const s = String(c).trim().replace('#', ''), l = s.length < 6 ? [...s.slice(0, 3)].map(x => x + x).join('') : s.slice(0, 6); if (!/^[0-9a-f]{6}$/i.test(l)) throw Error(`“${c}” isn’t a color. Write it like #ffc21a.`); return [0, 2, 4].map(i => parseInt(l.slice(i, i + 2), 16)); };
const to = a => '#' + a.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
export const css = c => to(hex(c)), mix = (a, b, t) => { const x = hex(a), y = hex(b); return to(x.map((v, i) => v + (y[i] - v) * t)); };
export const lum = c => { const [r, g, b] = hex(c).map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
export const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
export const far = (a, b) => Math.hypot(...hex(a).map((v, i) => v - hex(b)[i])), dark = c => lum(c) < .18;
// the first of these that reads on it, or else the one that reads best
export const reads = (bg, L, min = 4.5) => L.find(c => ratio(bg, c) >= min) || [...L].sort((a, b) => ratio(bg, b) - ratio(bg, a))[0];
// the same color, only as much darker or lighter as it takes to read on bg
export const push = (c, bg, min = 4.5) => { const end = dark(bg) ? '#ffffff' : '#000000'; for (let t = 0; t <= 1; t += .04) { const x = mix(c, end, t); if (ratio(x, bg) >= min) return x; } return end; };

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
// Makes every word readable by itself: moves the light box, the words or a link, never the owner's color on the big areas and buttons. Gives back one line for each thing it moved.
export const mend = T => Object.entries(T).flatMap(([n, v]) => {
  const said = [], pair = (a, b) => v[a] && v[b] && ratio(v[a], v[b]) < 4.5, moved = (k, to, what) => { if (v[k] != to) { said.push(`${what} on “${n}” went from ${v[k]} to ${to} so it can be read.`); v[k] = to; } };
  if (pair('--ink', '--bg')) moved('--ink', push(v['--ink'], v['--bg']), 'The words');
  if (pair('--ink', '--tint')) { const end = dark(v['--ink']) ? '#ffffff' : '#000000'; let x = v['--bg']; for (let t = 0; t < 1; t += .04) if (ratio(x = mix(v['--tint'], end, t), v['--ink']) >= 4.5 && far(x, v['--bg']) > 12) break; moved('--tint', x, 'The box'); }
  if (pair('--on', '--main')) v['--on'] = reads(v['--main'], ['#ffffff', v['--ink'], '#000000']);
  if (pair('--on2', '--second')) v['--on2'] = reads(v['--second'], ['#ffffff', v['--ink'], '#000000']);
  if (pair('--link', '--bg')) v['--link'] = push(v['--link'], v['--bg']);
  return said;
});
export const block = v => Object.entries(v).map(([k, x]) => `${k}:${x}`).join(';');
