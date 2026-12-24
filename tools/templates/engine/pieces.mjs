// Bundles moving pieces for a site:   await bundle(['pizza'], '<out>/pieces')   three.js is shared by all of them. Try one: node pieces.mjs <out folder> pizza pole …
// The pieces themselves are in tools/fronts/src, and a few made just for this in engine/pieces.
// In a folder shared by many samples it keeps the ones already there, so pages made earlier go on working.
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { pathToFileURL } from 'url';
const E = path.dirname(new URL(import.meta.url).pathname), SRC = path.resolve(E, '../../fronts/src'), OWN = E + '/pieces', has = f => fs.existsSync(f), NM = [process.env.ESBUILD && path.resolve(path.dirname(process.env.ESBUILD), '..'), process.env.NODE_PATH_3D, process.env.HOME + '/shop/node_modules'].find(d => d && has(d + '/three') && has(d + '/esbuild'));
const file = n => `${has(`${OWN}/${n}.js`) ? OWN : SRC}/${n}.js`;
export const catalog = () => JSON.parse(fs.readFileSync(E + '/pieces.json', 'utf8'));
// site.piece as it goes on the page: our settings for that piece, then the owner's
export const pick = site => { const p = typeof site.piece == 'string' ? { use: site.piece } : { ...site.piece }, k = p.use || p.file, all = catalog(), c = all[k]; if (!c) throw Error(`No moving piece called ${k}. There are: ${Object.keys(all).join(', ')}`); const tour = c.beats || [0, 1, 2], top = Math.max(...tour), beats = Array.isArray(p.beats) ? p.beats.filter(b => b <= top) : p.beats ? tour : undefined; return { ...p, use: k, file: undefined, photo: undefined, beats, scroll: p.beats == 'scroll' ? 1 : undefined, rest: p.rest ?? c.rest, what: p.what || c.what, hint: p.hint ?? c.hint, fit: c.fit, turn: p.turn ?? c.turn, opt: { ...c.opt, ...p.opt } }; };
const plug = all => ({ name: 'box', setup(b) {
  b.onResolve({ filter: /^\.\/kit\.js$/ }, a => a.importer.startsWith(SRC) || a.importer.startsWith(OWN) ? { path: E + '/piece-kit.js' } : null); b.onResolve({ filter: /^piece:/ }, a => ({ path: a.path.slice(6), namespace: 'piece' }));
  b.onLoad({ filter: /.*/, namespace: 'piece' }, a => ({ contents: `import make from '${file(all[a.path]?.file || a.path)}'; import { play } from '${E}/piece-kit.js'; export default (el, d) => play(el, make, d);`, resolveDir: E }));
  // "swap" in pieces.json takes a real shop's name off a piece. If the words have changed the build stops, so a name can't slip through
  b.onLoad({ filter: /(fronts\/src|engine\/pieces)\/\w+\.js$/ }, a => { if (a.path.endsWith('/kit.js')) return; let s = fs.readFileSync(a.path, 'utf8'); for (const [from, to] of all[path.basename(a.path, '.js')]?.swap || []) { if (!s.includes(from)) throw Error(`${path.basename(a.path)} no longer has ${from}`); s = s.replaceAll(from, to); } return { contents: s.replace(/import \{ THREE, /, "import * as THREE from 'three'; import { "), resolveDir: path.dirname(a.path) }; });
} });
export const bundle = async (names, out, { one, all = catalog() } = {}) => {
  if (!NM) throw Error('The moving piece needs esbuild and three (tools/shop/setup.sh), or set $ESBUILD'); const esbuild = createRequire(NM + '/x.js')('esbuild'); fs.mkdirSync(out, { recursive: true });
  const lock = out + '/.lock', t0 = Date.now(); for (; ;) { try { fs.mkdirSync(lock); break; } catch { if (Date.now() - t0 > 60000) fs.rmSync(lock, { recursive: true, force: true }); await new Promise(r => setTimeout(r, 200)); } }
  try {
    const old = one ? [] : fs.readdirSync(out).filter(f => /^\w+\.js$/.test(f)).map(f => f.slice(0, -3)).filter(n => all[n]), L = [...new Set([...old, ...names])].sort(), r = await esbuild.build({ entryPoints: L.map(n => ({ in: 'piece:' + n, out: n })), bundle: true, minify: true, splitting: true, format: 'esm', target: 'es2021', chunkNames: 'c-[hash]', outdir: out, write: false, nodePaths: [NM], logLevel: 'error', plugins: [plug(all)] }), keep = new Set(r.outputFiles.map(f => path.basename(f.path)));
    for (const f of [...r.outputFiles].sort((a, b) => path.basename(b.path).startsWith('c-') - path.basename(a.path).startsWith('c-'))) fs.writeFileSync(f.path, f.contents); for (const f of fs.readdirSync(out)) if (/\.js$/.test(f) && !keep.has(f)) fs.rmSync(path.join(out, f)); return [...keep];
  } finally { fs.rmSync(lock, { recursive: true, force: true }); }
};
if (process.argv[1] && import.meta.url == pathToFileURL(fs.realpathSync(process.argv[1])).href) { const [out, ...n] = process.argv.slice(2); console.log((await bundle(n, out)).map(f => `${f} ${Math.round(fs.statSync(path.join(out, f)).size / 1024)} kB`).join('\n')); }
