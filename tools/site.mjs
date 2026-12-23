// Locks everything in private/ into docs/ so the public site is unreadable without the key.
//   node tools/site.mjs lock            build docs/ from private/ and print the link
//   node tools/site.mjs unlock <link>   rebuild private/ from docs/
import { webcrypto as c, randomBytes } from 'node:crypto';
import { gzipSync, gunzipSync } from 'node:zlib';
import { readFileSync as rd, writeFileSync as wr, readdirSync as ls, mkdirSync, existsSync, rmSync } from 'node:fs';
import { join, basename } from 'node:path';
const root = join(import.meta.dirname, '..'), P = join(root, 'private'), O = join(root, 'docs'), K = join(P, 'key.txt');
const SITE = 'https://joudrie.github.io/WAKEMONEY/';
const keyOf = k => c.subtle.importKey('raw', Buffer.from(k, 'base64url'), 'AES-GCM', false, ['encrypt', 'decrypt']);
const enc = async (k, buf) => { const iv = randomBytes(12); return Buffer.concat([iv, Buffer.from(await c.subtle.encrypt({ name: 'AES-GCM', iv }, k, gzipSync(buf, { level: 9 })))]); };
const dec = async (k, b) => gunzipSync(Buffer.from(await c.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12) }, k, b.subarray(12))));
const J = f => JSON.parse(rd(join(P, f), 'utf8')), LISTS = ['batch', 'all', 'prices', 'script', 'calls'], APP = ['app.css', 'app.html', 'maker.js', 'app.js'], CUT = '\n//--- app.js\n', TABS = ['documents', 'scripts', 'instructions'];
const [cmd, arg] = process.argv.slice(2);
if (cmd === 'lock') {
  if (!existsSync(K)) wr(K, randomBytes(16).toString('base64url'), { mode: 0o600 });
  const raw = rd(K, 'utf8').trim(), k = await keyOf(raw), files = ls(join(P, 'files')).sort();
  const D = { app: (([c, h, m, a]) => [c, h, m + CUT + a])(APP.map(f => rd(join(P, 'app', f), 'utf8'))), files, docs: TABS.flatMap(g => existsSync(join(P, 'docs', g)) ? ls(join(P, 'docs', g)).filter(f => f.endsWith('.md')).sort().map(f => ({ g, f, md: rd(join(P, 'docs', g, f), 'utf8') })) : []) };
  for (const n of LISTS) D[n] = J(n + '.json');
  rmSync(join(O, 'files'), { recursive: true, force: true }); mkdirSync(join(O, 'files'), { recursive: true });
  const text = JSON.stringify(D), out = await enc(k, text);
  if ((await dec(k, out)).toString() !== text) throw new Error('check failed');
  wr(join(O, 'data.bin'), out);
  for (const [i, f] of files.entries()) wr(join(O, 'files', i + '.bin'), await enc(k, rd(join(P, 'files', f))));
  console.log(`${SITE}#k=${raw}`);
} else if (cmd === 'unlock' && arg) {
  const raw = arg.split('k=').pop().trim(), k = await keyOf(raw), D = JSON.parse(await dec(k, rd(join(O, 'data.bin'))));
  for (const d of ['app', 'files', ...TABS.map(g => join('docs', g))]) mkdirSync(join(P, d), { recursive: true });
  const parts = [D.app[0], D.app[1], ...D.app[2].split(CUT)]; APP.forEach((f, i) => wr(join(P, 'app', f), parts[i]));
  for (const d of D.docs) if (TABS.includes(d.g)) wr(join(P, 'docs', d.g, basename(d.f)), d.md);
  for (const n of LISTS) wr(join(P, n + '.json'), JSON.stringify(D[n], null, 1));
  for (const [i, f] of D.files.entries()) wr(join(P, 'files', basename(f)), await dec(k, rd(join(O, 'files', i + '.bin'))));
  wr(K, raw, { mode: 0o600 }); console.log('Unlocked into private/');
} else { console.log('Use: lock, or unlock <link>'); process.exit(1); }
