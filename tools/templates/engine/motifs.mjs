// A pattern from each trade, drawn in the site's colors. Styles use it as a strip or an edge through --motif. Every tile repeats both ways.
const svg = (w, h, x) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${x}</svg>`, bg = (w, h, f) => `<rect width="${w}" height="${h}" fill="${f}"/>`;
export default {
  plain: c => svg(24, 24, bg(24, 24, c.main)),
  // barber: the pole
  pole: c => svg(48, 48, bg(48, 48, '#fff') + `<path d="M0 48 48 0H32L0 32zM32 48 48 32v16z" fill="${c.main}"/><path d="M0 24 24 0H8L0 8zM8 48 48 8v16L24 48z" fill="${c.second}"/>`),
  // restaurant: tablecloth
  check: c => svg(32, 32, bg(32, 32, '#fff') + `<path d="M0 0h16v32H0z" fill="${c.main}" opacity=".5"/><path d="M0 0h32v16H0z" fill="${c.main}" opacity=".5"/>`),
  // cafe: beans
  beans: c => svg(48, 48, bg(48, 48, c.second) + `<g fill="${c.main}"><ellipse cx="12" cy="12" rx="7" ry="10" transform="rotate(35 12 12)"/><ellipse cx="36" cy="36" rx="7" ry="10" transform="rotate(-35 36 36)"/></g><g fill="none" stroke="${c.second}" stroke-width="2"><path d="M8 19c4-3 2-9 8-14M40 43c-4-3-2-9-8-14"/></g>`),
  // hair: strands
  waves: c => svg(48, 24, bg(48, 24, c.second) + `<g fill="none" stroke="${c.main}" stroke-width="3"><path d="M0 6c12 0 12 6 24 6S36 6 48 6M0 18c12 0 12 6 24 6s12-6 24-6M0-6c12 0 12 6 24 6S36-6 48-6"/></g>`),
  // nails: drops of polish
  drops: c => svg(48, 48, bg(48, 48, c.second) + `<g fill="${c.main}"><path d="M4 14a8 8 0 0 1 16 0v4a8 8 0 0 1-16 0zM28 38a8 8 0 0 1 16 0v2a8 8 0 0 1-16 0z"/></g>`),
  // garage: tread
  tread: c => svg(40, 40, bg(40, 40, c.main) + `<path d="M0 10 20 0v10L0 20zM40 10 20 0v10l20 10zM0 30l20-10v10L0 40zM40 30 20 20v10l20 10z" fill="${c.second}"/>`),
  // body shop: racing check
  race: c => svg(32, 32, bg(32, 32, c.second) + `<path d="M0 0h16v16H0zM16 16h16v16H16z" fill="${c.main}"/>`),
  // builder: running bricks
  bricks: c => svg(64, 32, bg(64, 32, c.second) + `<path d="M1.5 1.500h61v13h-61zM-30.500 17.500h61v13h-61zM33.500 17.500h61v13h-61z" fill="${c.main}"/>`),
  // plumber: pipe bends
  pipes: c => svg(48, 48, bg(48, 48, c.main) + `<g fill="none" stroke="${c.second}" stroke-width="7"><path d="M0 24a24 24 0 0 0 24-24M24 48a24 24 0 0 1 24-24"/></g>`),
  // electrician: bolts
  bolts: c => svg(40, 48, bg(40, 48, c.main) + `<path d="M24 4 9 27h9l-3 17 16-24h-9z" fill="${c.second}"/>`),
  // roofer: shingles
  shingles: c => svg(48, 48, bg(48, 48, c.main) + `<g fill="none" stroke="${c.second}" stroke-width="2.500"><path d="M0 24h48M0 48h48M0 0h48M12 0v24M36 0v24M0 24v24M24 24v24M48 24v24"/></g>`),
  // yard: mowed lawn
  lawn: (c, C) => svg(64, 32, bg(64, 32, c.main) + `<path d="M0 0h32v32H0z" fill="${C.mix(c.main, '#ffffff', .16)}"/><g stroke="${c.second}" stroke-width="2" stroke-linecap="round"><path d="m8 24 2-7M12 24l-1-6M40 14l2-7M44 14l-1-6M54 28l2-7"/></g>`),
  // cleaner: tiles with a shine
  tiles: c => svg(40, 40, bg(40, 40, c.main) + `<path d="M0 0h40v40H0z" fill="none" stroke="${c.second}" stroke-width="3"/><path d="m9 18 9-9M9 25l5-5" stroke="${c.second}" stroke-width="2.500" stroke-linecap="round"/>`),
  // office: the fine lines on a certificate
  guilloche: c => svg(48, 24, bg(48, 24, c.main) + `<g fill="none" stroke="${c.second}" stroke-width="1.200"><path d="M0 12C12-4 12-4 24 12s12 16 24 0M0 12c12 16 12 16 24 0S36-4 48 12M0 12c12-8 12-8 24 0s12 8 24 0M0 12c12 8 12 8 24 0s12-8 24 0"/></g>`),
  // accountant: ledger
  ledger: c => svg(48, 24, bg(48, 24, '#fff') + `<path d="M0 8h48M0 16h48M0 24h48" stroke="${c.main}" stroke-width="1.500" opacity=".55"/><path d="M36 0v24M39 0v24" stroke="${c.second}" stroke-width="1.500"/>`),
  // health: plus signs
  crosses: c => svg(40, 40, bg(40, 40, c.main) + `<path d="M8 4h4v4h4v4h-4v4H8v-4H4V8h4zM28 24h4v4h4v4h-4v4h-4v-4h-4v-4h4z" fill="${c.second}"/>`),
  // dentist: arches
  arches: c => svg(40, 24, bg(40, 24, c.main) + `<path d="M2 24V12a8 8 0 0 1 16 0v12zM22 24V12a8 8 0 0 1 16 0v12z" fill="${c.second}"/>`),
  // gym: knurled steel
  knurl: c => svg(24, 24, bg(24, 24, c.main) + `<path d="M0 0l24 24M24 0 0 24M-6 18l12 12M18-6l12 12" stroke="${c.second}" stroke-width="2"/>`),
  // dance: the barre and a turning ribbon
  ribbon: c => svg(64, 32, bg(64, 32, c.second) + `<path d="M0 16c8-18 24-18 32 0s24 18 32 0" fill="none" stroke="${c.main}" stroke-width="6"/>`),
  // homes: clapboard and gables
  gables: c => svg(48, 32, bg(48, 32, c.second) + `<path d="M0 32V18L12 6l12 12v14zM24 32V22l12-9 12 9v10z" fill="${c.main}"/><path d="M9 22h6v10H9zM33 25h6v7h-6z" fill="${c.second}"/>`),
  // daycare: blocks
  blocks: c => svg(48, 48, bg(48, 48, c.second) + `<path d="M0 0h24v24H0z" fill="${c.main}"/><circle cx="36" cy="12" r="8" fill="${c.main}"/><path d="M12 28 22 45H2z" fill="${c.main}"/><path d="M24 24h24v24H24z" fill="${c.main}"/><circle cx="12" cy="12" r="6" fill="${c.second}"/><path d="M30 30h12v12H30z" fill="${c.second}"/>`),
  // pets: paws
  paws: c => svg(56, 56, bg(56, 56, c.second) + `<g fill="${c.main}"><g id="p"><ellipse cx="14" cy="19" rx="6.500" ry="5"/><circle cx="5" cy="13" r="2.800"/><circle cx="11" cy="8" r="2.800"/><circle cx="18" cy="8" r="2.800"/><circle cx="24" cy="13" r="2.800"/></g><g transform="translate(28 28)"><ellipse cx="14" cy="19" rx="6.500" ry="5"/><circle cx="5" cy="13" r="2.800"/><circle cx="11" cy="8" r="2.800"/><circle cx="18" cy="8" r="2.800"/><circle cx="24" cy="13" r="2.800"/></g></g>`),
};
