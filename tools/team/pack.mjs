// Shared by split.mjs and the site. A town's list is stored one column at a time, which sends in about half the size.
export const slug = n => n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 44).replace(/-$/, '') || 'x';
const columns = L => { const K = [...new Set(L.flatMap(o => Object.keys(o)))]; return Object.fromEntries(K.map(k => [k, L.map(o => k in o ? o[k] : null)])); };
export const pack = L => {
  const { S, ...top } = columns(L), s = columns(S);
  s.v = s.v[0].map((_, i) => s.v.map(v => v[i])); s.pt = s.pt[0].map((_, i) => s.pt.map(v => v[i]));
  return { n: L.length, top, s };
};
export const unpack = ({ n, top, s }) => Array.from({ length: n }, (_, i) => {
  const o = {}, S = {}; for (const k in top) if (top[k][i] !== null) o[k] = top[k][i];
  for (const k in s) { if (k == 'v' || k == 'pt') S[k] = s[k].map(c => c[i]); else if (s[k][i] !== null) S[k] = s[k][i]; }
  o.S = S; return o;
});
// Did a person look this one up, and is it worth a call? 2 is ready: open, no good website, a phone number that checked out. 1 is looked up, but something's off. 0 is nobody has looked yet.
export const checked = b => { if (!/^Yes/.test(b.k || '')) return 0; const open = b.vo ? /^(yes|probably)$/.test(b.vo) : /^Yes, (triple checked|searched online|listed as active|looked up)/.test(b.k) && b.c != 'RED'; return open && b.p && b.ph != 2 && !/^(fine|ask)$/.test(b.q || '') && b.S.t > 0 ? 2 : 1; };
// The short name each business is saved under on a phone. It has to come out the same as the old site made it, or the marks get lost.
export const tail = a => { let h = 7; for (const c of (a.a || '') + a.n) h = h * 31 + c.charCodeAt(0) >>> 0; return h.toString(36).slice(-4); };
export const keysFor = (all, lead) => {
  const G = new Map(), K = new Array(all.length);
  all.forEach((a, i) => { const s = slug(a.n) + '-' + (a.tn || 0); G.has(s) ? G.get(s).push(i) : G.set(s, [i]); });
  for (const [s, L] of G) for (const i of L) { let k = s; if (L.length > 1) k += '-' + (all[i].hk || tail(all[i])); K[i] = all[i].ky || lead.get(i) || k; }
  return K;
};
