// A pattern from each trade, drawn in the site's colors. Styles use it as a strip or an edge through --motif.
const svg = (w, h, x) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${x}</svg>`;
export default {
  plain: c => svg(24, 24, `<rect width="24" height="24" fill="${c.main}"/>`),
  pole: c => svg(48, 48, `<rect width="48" height="48" fill="#fff"/><path d="M0 48 48 0h-16L0 32z" fill="${c.main}"/><path d="M16 48 48 16v16L32 48z" fill="${c.main}"/><path d="M0 24 24 0H8L0 8z" fill="${c.second}"/><path d="M0 48h-0M24 48 48 24v16l-8 8z" fill="${c.second}"/>`),
  check: c => svg(32, 32, `<rect width="32" height="32" fill="#fff"/><path d="M0 0h16v16H0zM16 16h16v16H16z" fill="${c.main}"/>`),
};
