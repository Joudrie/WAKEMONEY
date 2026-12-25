// Small drawings for the pick part, in one style: dogs in five sizes, cars in three. The collar and the stripe take the shop's second color
const dog = ({ c, d, w, legs = 0, pointy, curly, big = 0, nose = '#1d1a1c' }) => {
  const g = 100, top = 36 + legs, leg = (x, f, y = top + 26) => `<rect x="${x}" y="${y}" width="${11 + big}" height="${g - y}" rx="5" fill="${f}"/>`;
  const puff = (L, f) => L.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`).join('');
  const H = legs, eye = `<circle cx="96" cy="${15 + H}" r="2.4" fill="${nose}"/><rect x="107" y="${15 + H}" width="9" height="7" rx="3.5" fill="${nose}"/>`;
  const collar = `<path d="M72 ${37 + H}q11 7 24 2" fill="none" stroke="var(--second)" stroke-width="5.5" stroke-linecap="round"/><circle cx="88" cy="${46 + H}" r="4" fill="var(--second)"/>`;
  const body = `<path fill="${c}" d="M16 ${top + 18}q-1-19 17-19h42q19 0 19 17v${10 + big}q0 11-12 11-22-5-40 1-26 5-26-20z"/><path fill="${c}" d="M66 ${top + 8}L76 ${18 + H}l21 6-2 ${26}z"/>`;
  const head = `<rect x="73" y="${3 + H}" width="31" height="28" rx="13" fill="${c}"/><rect x="90" y="${13 + H}" width="25" height="16" rx="8" fill="${curly ? c : d}"/>`;
  const tail = curly ? puff([[14, top + 6, 7], [9, top - 4, 8], [8, top - 14, 9]], c) : `<path d="M20 ${top + 12}C7 ${top + 6} 3 ${top - 8} 9 ${top - 18}" fill="none" stroke="${c}" stroke-width="${pointy ? 11 : 8}" stroke-linecap="round"/>`;
  const ear = pointy ? `<path fill="${d}" d="M75 ${11 + H}L74 ${-7 + H}q1-4 5-1l11 11zM92 ${6 + H}l5-13q2-3 4 0l2 16z"/>` : curly ? puff([[76, 14 + H, 8], [73, 23 + H, 9], [74, 32 + H, 8]], d) : `<path fill="${d}" d="M75 ${6 + H}q8-3 11 3 1 14-7 22-8 3-10-4-2-14 6-21z"/>`;
  const fluff = curly ? puff([[22, top + 6, 10], [36, top + 1, 11], [51, top, 11], [65, top + 2, 11], [20, top + 20, 10], [30, top + 28, 9], [46, top + 29, 9], [62, top + 29, 9], [78, top + 26, 11], [88, top + 14, 9], [80, 5 + H, 9], [91, 3 + H, 9], [100, 9 + H, 8], [27, 80, 8], [85, 80, 8], [27, 92, 8], [85, 92, 8], [40, 92, 7], [73, 92, 7]], c) : pointy ? `<path fill="${c}" d="M20 ${top + 28}l5 12 5-10 6 11 6-11 6 11 6-11 6 11 6-11 6 10 7-14z"/>` : '';
  return `<svg viewBox="0 ${-9} 118 109" aria-hidden="true">${leg(37, d)}${leg(69, d)}${tail}${body}${leg(20, c)}${leg(80, c)}${fluff}${collar}${head}${ear}${eye}</svg>`;
};
// size = how wide it stands next to the others, in percent
const at = (svg, w) => svg.replace('<svg ', `<svg style="--z:${w}%" `), WHEEL = (x, r = 12) => `<circle cx="${x}" cy="${88}" r="${r}" fill="#1f2126"/><circle cx="${x}" cy="88" r="${r * .45}" fill="#c9ced6"/>`;
const car = (c, d, body, glass, low, W) => `<svg viewBox="0 0 150 101" aria-hidden="true"><path fill="${c}" d="${body}"/><path fill="#cfe3ee" d="${glass}"/><path fill="${d}" d="${low}"/>${W.map(x => WHEEL(x)).join('')}</svg>`;
export const art = {
  'dog-small': at(dog({ c: '#cf9150', d: '#8b5a30', pointy: 1 }), 62), 'dog-medium': at(dog({ c: '#8d949c', d: '#5f666e' }), 74), 'dog-large': at(dog({ c: '#e6b566', d: '#b97f35' }), 87), 'dog-giant': at(dog({ c: '#5d4638', d: '#3c2c23', big: 3 }), 100), 'dog-doodle': at(dog({ c: '#7b4b31', d: '#5a3421', curly: 1 }), 87),
  'car-small': at(car('#c8553d', 'var(--second)', 'M6 84V66q0-7 8-8l22-4 20-17q4-3 9-3h28q6 0 10 4l16 17 18 4q8 2 8 9v16q0 4-4 4H10q-4 0-4-4z', 'M47 54l14-12q2-2 5-2h10v14zM82 40h11q3 0 5 2l11 12H82z', 'M6 70h138v6H6z', [36, 112]), 84), 'car-suv': at(car('#54788f', 'var(--second)', 'M5 84V60q0-7 8-8l16-3 15-22q3-4 8-4h66q6 0 8 5l9 24 6 3q4 2 4 7v22q0 4-4 4H9q-4 0-4-4z', 'M40 49l11-17q1-2 4-2h16v19zM77 30h20v19H77zM103 30h14q3 0 4 3l6 16h-24z', 'M5 66h140v6H5z', [35, 114]), 92), 'car-truck': at(car('#5b6b4e', 'var(--second)', 'M3 84V58q0-6 7-7l14-3 14-23q3-4 8-4h30q5 0 5 5v24h62q5 0 5 5v29q0 4-4 4H7q-4 0-4-4z', 'M35 48l11-18q1-2 4-2h8v20zM63 28h10q2 0 2 2v18H63z', 'M3 65h145v6H3z', [32, 119]), 100),
};
// The drawing for each name. “Over 80 lb” is the giant, what says nothing takes the next one up. how = "dogs", "cars" or { name: drawing }
const WORD = { dogs: [['dog-doodle', /doodle|poodle|curl|bichon/i], ['dog-giant', /\b(over|giant|xl|x-large|extra)\b|\+/i], ['dog-large', /\b(large|big)\b/i], ['dog-medium', /\b(medium|mid)\b/i], ['dog-small', /\b(small|little|tiny|toy|puppy|puppies)\b/i]], cars: [['car-suv', /\b(suvs?|crossovers?|wagons?|medium|mid)\b/i], ['car-truck', /\b(trucks?|vans?|minivans?|pickups?|large|big|3 rows?|third row)\b/i], ['car-small', /\b(cars?|sedans?|coupes?|small|compact)\b/i]] };
export const drawing = (names, how) => {
  if (typeof how == 'object') return names.map(n => art[how[n]] ? how[n] : ''); const W = WORD[/car/i.test(how) ? 'cars' : /dog/i.test(how) ? 'dogs' : '']; if (!W) return names.map(() => '');
  const D = names.map(n => W.find(([, r]) => r.test(n))?.[0] || ''), free = W.map(w => w[0]).reverse().filter(d => !D.includes(d)); return D.map(d => d || free.shift() || '');
};
