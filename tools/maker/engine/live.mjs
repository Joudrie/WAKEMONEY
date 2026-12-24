// Puts a finished website online, takes it offline, puts it back and hands it over, one step at a time. From the customer's folder: node engine/live.mjs
import fs from 'node:fs'; import os from 'node:os'; import net from 'node:net'; import http from 'node:http'; import zlib from 'node:zlib';
import { join, dirname, resolve, basename } from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawn, spawnSync } from 'node:child_process'; import { tones } from './color.mjs'; import { WHERE } from './live-where.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..'), SITE = join(ROOT, 'site'), OUT = join(ROOT, 'live'), BREAK = join(OUT, 'break'), STATE = join(ROOT, 'live.json');
const KEY = process.env.CLOUDFLARE_API_TOKEN || '', PRETEND = process.env.LIVE_PRETEND || '';   // LIVE_PRETEND = a pretend Cloudflare on this computer, for practicing
const API = (PRETEND || 'https://api.cloudflare.com') + '/client/v4', DASH = 'https://dash.cloudflare.com/?to=/:account/workers-and-pages';
const argv = process.argv.slice(2), flag = n => { const i = argv.indexOf('--' + n); return i < 0 ? '' : argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : true };
const words = argv.filter((a, i) => !a.startsWith('--') && !['--ok', '--paid', '--name', '--seen'].includes(argv[i - 1])), cmd = words[0] || 'help', arg = words[1] || '';

const say = (...l) => console.log(l.filter(x => x !== false).join('\n')), stop = (...l) => { say('', 'Stopped. ' + l.join('\n')); process.exit(1) }, need = (ok, ...why) => ok || stop(...why);
const list = (head, l) => say('', head, ...l.filter(Boolean).map((s, i) => `  ${i + 1}. ${s}`));
const now = () => new Date().toLocaleString('sv-SE', { timeZone: 'America/New_York' }).slice(0, 16), wait = ms => new Promise(r => setTimeout(r, ms));
const slug = s => s.normalize('NFKD').replace(/[’'`\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), json = f => fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null;
const walk = (d, p = '') => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1).flatMap(e => e.isDirectory() ? walk(join(d, e.name), p + e.name + '/') : p + e.name) : [];

// ---- what we know: site.json and live.json
const F = json(join(ROOT, 'site.json')) || {}, S = json(STATE) || { stage: 'new', dates: {}, log: [] };
const NAME = slug(F.name || basename(ROOT)), web = F.web ? new URL(F.web).hostname.replace(/^www\./, '') : '', bare = web.split('.').slice(-2).join('.'), SUB = web.split('.').slice(0, -2).join('.') || 'www', isSub = SUB != 'www', HOST = web && `${SUB}.${bare}`;
const save = what => { if (what) S.log.push([now(), what]); const t = JSON.stringify(S, null, 1); if (KEY.length > 15 && t.includes(KEY)) stop('The key almost ended up in live.json. Nothing was saved.'); fs.writeFileSync(STATE, t + '\n') };
const stage = s => { S.stage = s; if (s == 'off' || !S.dates[s]) S.dates[s] = now().slice(0, 10); };
const plain = u => u.replace(/^https?:\/\//, '').replace(/\/.*$/, ''), byHand = () => !KEY || flag('by-hand') || S.stage == 'handed over';

// ---- a zip with nothing to install
function zip(out, files) {
  const parts = [], dir = [], d = new Date(), day = (d.getFullYear() - 1980) << 9 | (d.getMonth() + 1) << 5 | d.getDate(); let at = 0;
  for (const [name, data] of files) {
    const n = Buffer.from(name), z = zlib.deflateRawSync(data, { level: 9 }), h = Buffer.alloc(30), c = Buffer.alloc(46);
    h.writeUInt32LE(0x04034b50); [20, 0x800, 8, 0, day].forEach((v, i) => h.writeUInt16LE(v, 4 + i * 2)); [zlib.crc32(data), z.length, data.length].forEach((v, i) => h.writeUInt32LE(v, 14 + i * 4)); h.writeUInt16LE(n.length, 26);
    c.writeUInt32LE(0x02014b50); c.writeUInt16LE(20, 4); h.copy(c, 6, 4, 30); c.writeUInt32LE(at, 42);
    parts.push(h, n, z); dir.push(c, n); at += 30 + n.length + z.length }
  const cd = Buffer.concat(dir), e = Buffer.alloc(22); e.writeUInt32LE(0x06054b50); e.writeUInt16LE(files.length, 8); e.writeUInt16LE(files.length, 10); e.writeUInt32LE(cd.length, 12); e.writeUInt32LE(at, 16);
  fs.mkdirSync(dirname(out), { recursive: true }); fs.writeFileSync(out, Buffer.concat([...parts, cd, e])) }
const pack = (dir, out, under = '', more = []) => zip(join(OUT, out), [...more, ...walk(dir).map(f => [under + f, fs.readFileSync(join(dir, f))])]);

// ---- the page people see while the website is off
function breakPage() {
  const v = tones({ main: F.colors?.main || '#1f2937', second: F.colors?.second }).main, tel = (F.phone || '').replace(/\D/g, '').slice(-10);
  const page = `<!doctype html><html lang="en" data-break><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(F.name || '')}</title><style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;min-height:100svh;display:grid;align-content:center;gap:24px;padding:24px max(24px,8vw);background:${v['--bg']};color:${v['--ink']};font:400 20px/1.4 system-ui,sans-serif}
h1{margin:0;font-weight:900;font-size:clamp(44px,11vw,120px);line-height:.95;letter-spacing:-.02em;overflow-wrap:anywhere}p{margin:0}a{justify-self:start;display:inline-flex;align-items:center;min-height:56px;padding:0 28px;background:${v['--ink']};color:${v['--bg']};font-weight:700;text-decoration:none;border-radius:8px}a:focus-visible{outline:3px solid ${v['--ink']};outline-offset:3px}</style></head>
<body><h1>${esc(F.name || '')}</h1><p>This website is taking a break.</p>${tel.length == 10 ? `<a href="tel:+1${tel}">Call ${esc(F.phone)}</a>` : ''}</body></html>\n`;
  fs.mkdirSync(BREAK, { recursive: true }); for (const f of ['index.html', '404.html']) fs.writeFileSync(join(BREAK, f), page);
  fs.writeFileSync(join(BREAK, '_headers'), ['https://:project.pages.dev/*', 'https://:version.:project.pages.dev/*'].map(u => `${u}\n  X-Robots-Tag: noindex\n`).join('\n')) }

// ---- wrangler, Cloudflare's own program. It serves a folder here the way they do, and it uploads
const W = [process.env.WRANGLER, join(ROOT, 'node_modules/.bin/wrangler')].find(p => p && fs.existsSync(p)), wr = a => W ? [W, a] : ['npx', ['--yes', 'wrangler@4', ...a]];
const quiet = { ...process.env, WRANGLER_HIDE_BANNER: 'true', WRANGLER_SEND_METRICS: 'false', NO_COLOR: '1', CI: '1' }, empty = () => fs.mkdtempSync(join(os.tmpdir(), 'live-'));
const get = (port, path, host) => new Promise(r => http.get({ port, path, host: '127.0.0.1', headers: host ? { host } : {} }, s => { const c = []; s.on('data', d => c.push(d)).on('end', () => r({ code: s.statusCode, head: s.headers, body: Buffer.concat(c).toString() })) }).on('error', () => r({ code: 0, head: {}, body: '' })));
async function serve(dir) {
  const port = await new Promise(r => { const s = net.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)) }) }), cwd = empty();
  const [c, a] = wr(['pages', 'dev', dir, '--ip', '127.0.0.1', '--port', String(port), '--show-interactive-dev-session=false']), p = spawn(c, a, { cwd, env: quiet, detached: true, stdio: ['ignore', 'pipe', 'pipe'] });
  let gone; const s = { port, out: '', end() { if (gone != 2) { try { process.kill(-p.pid) } catch { } gone = 2; fs.rmSync(cwd, { recursive: true, force: true, maxRetries: 3 }) } } };
  p.on('error', e => { gone ||= 1; s.out += e.message }).on('exit', () => gone ||= 1); for (const o of [p.stdout, p.stderr]) o.on('data', d => s.out += d);
  process.on('exit', s.end); for (const g of ['SIGINT', 'SIGTERM']) process.once(g, () => process.exit());
  for (let i = 0; i < 480 && !gone; i++) { if ((await get(port, '/')).code) return s; await wait(250) }
  s.end(); stop('Cloudflare’s program (wrangler) didn’t start here:', s.out.trim().split('\n').slice(-6).join('\n')) }

async function tryOut(dir, keep) {
  const files = walk(dir), found = new Set(), note = new Set(), bad = s => found.add(s), isBreak = dir == BREAK, pages = files.filter(f => f.endsWith('.html') && !f.endsWith('404.html'));
  if (!files.includes('index.html')) stop(`There’s no finished website in ${dir}. Run: node engine/build.mjs`);
  for (const f of ['404.html', '_headers']) if (!files.includes(f)) bad(`${f} is missing`);
  for (const f of files) { const n = fs.statSync(join(dir, f)).size;
    if (n > 25 * 2 ** 20) bad(`${f} is ${Math.ceil(n / 2 ** 20)} MB. Cloudflare takes 25 at most`);
    if (/(^|\/)(\.(?!well-known)|node_modules\/|functions\/|_worker\.js|(site|live)\.json|answers\.txt|ASK\.md|times\.txt)|\.(map|psd|env|log)$/i.test(f)) bad(`${f} shouldn’t be online`);
    if (/\.(mp4|mov|webm|m4v)$/i.test(f)) note.add(`${f} is a video. Cloudflare sends it in one piece, and iPhones may not play that. Use pictures, or a link to the video`) }
  if (files.length > 20000) bad(`${files.length} files. Cloudflare takes 20,000`); else if (files.length > 1000) note.add(`${files.length} files. By hand Cloudflare takes 1,000, so this one needs the key`);

  const s = await serve(dir); for (const [, why, line] of s.out.replace(/\x1b\[[\d;]*m/g, '').matchAll(/▶︎ (.+)\n\s*at .*?((?:_headers|_redirects):.*)/g)) bad(`${line.replace(/:(\d+) \|/, ' line $1:')} (${why})`);
  const seen = new Map(), look = async (path, from) => { if (!seen.has(path)) { let r = await get(s.port, path); if (r.code > 300 && r.code < 400) r = await get(s.port, new URL(r.head.location, 'http://x').pathname); seen.set(path, r); if (r.code != 200) bad(`${path} doesn’t open (${r.code}). It’s linked on ${from}`) } return seen.get(path) };
  for (const f of pages) {
    const path = '/' + f.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, ''), r = await look(encodeURI(path), f), h = r.body; if (r.code != 200) continue;
    if (!/^text\/html/.test(r.head['content-type'])) bad(`${path} comes as ${r.head['content-type']}`);
    if (+(/max-age=(\d+)/.exec(r.head['cache-control'])?.[1] || 0) > 0) bad(`${path} is kept on people’s phones (${r.head['cache-control']}), so a change or “off” wouldn’t show`);
    if (!F.sample && /<meta[^>]+robots[^>]+noindex/i.test(h)) bad(`${path} tells Google to stay away`);
    if (/pages\.dev|localhost|127\.0\.0\.1/.test(h)) bad(`${path} mentions the practice address`);
    const canon = /<link[^>]+canonical[^>]+href="([^"]+)"/i.exec(h)?.[1]; if (canon && HOST && plain(canon) != HOST) bad(`${path} says its address is ${plain(canon)}, but it will be ${HOST}`);
    for (const [, k, val] of h.matchAll(/\s(href|src|srcset|poster|content)="([^"]*)"/g)) for (const u of k == 'srcset' ? val.split(',').map(x => x.trim().split(/\s/)[0]) : [val]) {
      if (k == 'content' && !/^https?:/.test(u)) continue; if (k == 'src' && /^http:/.test(u)) bad(`${path} loads ${u} without a lock`);
      let t; try { t = new URL(u, 'https://here.test' + path) } catch { bad(`${path} has a broken link: ${u}`); continue }
      if (!/^https?:$/.test(t.protocol) || ![HOST, 'here.test'].includes(t.host)) continue; const q = await look(t.pathname, f);
      if (/\.css$/.test(t.pathname) && !q.css) { q.css = 1; for (const [, c] of q.body.matchAll(/url\(["']?(?!data:|#)([^"')]+)/g)) { const x = new URL(c, 'https://here.test' + t.pathname); if (x.host == 'here.test') await look(x.pathname, t.pathname) } } } }
  const lost = await get(s.port, '/no-such-page-here'); if (lost.code != 404) bad(`A wrong address doesn’t show the 404 page (${lost.code})`);
  const robots = async host => /noindex/.test((await get(s.port, '/', host)).head['x-robots-tag'] || '');
  if (!await robots('any-name.pages.dev') || !await robots('ab12.any-name.pages.dev')) bad('Google could list the practice address. _headers needs X-Robots-Tag: noindex for https://:project.pages.dev/* and https://:version.:project.pages.dev/*');
  if (await robots(HOST || 'www.example.com')) bad('_headers tells Google to stay away from their real address');
  say(`Tried ${isBreak ? 'the break page' : 'the website'} the way Cloudflare serves it: ${pages.length} page${pages.length == 1 ? '' : 's'}, ${seen.size} links and files, ${(files.reduce((n, f) => n + fs.statSync(join(dir, f)).size, 0) / 2 ** 20).toFixed(1)} MB.`, ...[...note].map(n => '  note: ' + n), ...[...found].map(b => '  bad: ' + b), `${found.size} bad`);
  if (keep) { say('', `It’s open at http://127.0.0.1:${s.port} until you stop this.`); await new Promise(() => { }) } s.end(); return found.size }

function checked() {
  const f = join(ROOT, 'engine/check.mjs'); need(fs.existsSync(f), 'engine/check.mjs isn’t here, so nobody checked this website. It can’t go live.');
  say('Running the check. This can take a few minutes.'); const r = spawnSync('node', [f], { cwd: ROOT, encoding: 'utf8', timeout: 6e5 }), t = (r.stdout + r.stderr).trim();
  if (r.status || !/(^|\D)0 bad/.test(t.split('\n').slice(-3).join('\n'))) stop('The check isn’t at 0 bad:', t.split('\n').slice(-12).join('\n')); say('The check says 0 bad.') }

// ---- looking at the outside. Only reading
const curl = (a, input) => spawnSync('curl', ['-sS', '-m', '25', '-A', 'website-check/1.0', ...a], { encoding: 'utf8', input, maxBuffer: 2 ** 26 });
function see(url) { const u = new URL(url), h = join(empty(), 'h'), r = curl(['-D', h, ...PRETEND ? ['-H', 'Host: ' + u.host, PRETEND + u.pathname] : [url]]), head = fs.existsSync(h) ? fs.readFileSync(h, 'utf8').trim().split(/\r?\n\r?\n/).pop() : ''; fs.rmSync(dirname(h), { recursive: true, force: true });
  return r.status ? { code: 0, why: r.stderr.trim().replace(/^curl: \(\d+\) /, ''), body: '' } : { code: +head.split(' ')[1], to: /^location: *(\S+)/im.exec(head)?.[1], body: r.stdout.trim() } }
const title = h => /<title>([^<]*)/.exec(h)?.[1];
function shows(url) { const r = see(url), i = join(SITE, 'index.html'), mine = fs.existsSync(i) ? fs.readFileSync(i, 'utf8').trim() : '';
  return !r.code ? { is: 'nothing', say: `doesn’t open (${r.why})` } : r.code >= 500 ? { is: 'error', say: `shows an error (${r.code})` } : r.code >= 300 && r.code < 400 ? { is: 'moved', say: `sends people to ${r.to}` } : /<html[^>]+data-break/.test(r.body) ? { is: 'break', say: 'shows the break page' }
    : r.body == mine ? { is: 'site', say: 'shows the website, the newest version' } : mine && title(r.body) == title(mine) ? { is: 'site', say: 'shows the website, but not the version in this folder' } : { is: 'other', say: `shows something else (${r.code}${title(r.body) ? ', “' + title(r.body) + '”' : ''})` } }
async function until(url, is, secs = 60) { let r; for (let i = 0; i <= secs / 5; i++) { r = shows(url); if (r.is == is || PRETEND) break; await wait(5000) } return r }
const TYPE = { A: 1, NS: 2, CNAME: 5, MX: 15, TXT: 16, AAAA: 28, CAA: 257 };
function ask(list) { // [[name, type], …], all at once. For each: what's there, or null when nobody could tell us
  const dir = empty(), out = list.map(() => null);
  for (const u of PRETEND ? [PRETEND + '/dns-query'] : ['https://dns.google/resolve', 'https://cloudflare-dns.com/dns-query']) { const left = list.map((_, i) => i).filter(i => !out[i]); if (!left.length) break;
    curl(['-Z', '--parallel-max', '12', '-H', 'accept: application/dns-json', '-K', '-'], left.map(i => `url = "${u}?name=${list[i][0]}&type=${list[i][1]}"\noutput = "${join(dir, String(i))}"`).join('\n'));
    for (const i of left) try { const j = JSON.parse(fs.readFileSync(join(dir, String(i)), 'utf8')); if (j.Status == 0 || j.Status == 3) out[i] = (j.Answer || []).map(a => ({ name: a.name.replace(/\.$/, '').toLowerCase(), type: a.type, ttl: a.TTL, is: a.type == 16 ? a.data.replace(/"\s*"/g, '').replace(/^"|"$/g, '') : a.data.replace(/\.$/, '').toLowerCase() })) } catch { } }
  fs.rmSync(dir, { recursive: true, force: true }); return out }
const pointsAt = name => { const [a] = ask([[name, 'A']]); const c = a?.find(x => x.name == name); return { known: !!a, type: c && (c.type == 5 ? 'CNAME' : 'A'), is: c?.is || '', ttl: c?.ttl || 0 } };
// Everything the public can see of an address's settings: { 'www CNAME': […], '@ MX': […] }. '?' lists what nobody could tell us
const MAILY = ['mail', 'webmail', 'email', 'smtp', 'imap', 'pop', 'autodiscover', 'autoconfig'], OTHERS = [...MAILY, 'cpanel', 'ftp', 'shop', 'store', 'order', 'menu', 'book', 'blog', 'm'], KEYS = ['google', 'selector1', 'selector2', 'k1', 'k2', 'k3', 's1', 's2', 'default', 'dkim', 'mail', 'zoho', 'pm', 'fm1'].map(k => k + '._domainkey');
function settings(d) {
  const q = [...['NS', 'MX', 'TXT', 'CAA', 'A', 'AAAA'].map(t => ['@', t]), ['_dmarc', 'TXT'], ...[...new Set(['www', SUB, ...OTHERS])].map(h => [h, 'A']), ...KEYS.map(k => [k, 'TXT'])], full = n => n == '@' ? d : `${n}.${d}`, r = ask(q.map(([n, t]) => [full(n), t])), o = {};
  q.forEach(([n, t], i) => { if (!r[i]) return (o['?'] ||= []).push(`${n} ${t}`); const own = r[i].filter(a => a.name == full(n)), c = own.find(a => a.type == 5), v = own.filter(a => a.type == TYPE[t]).map(a => a.is).sort(); if (c) o[`${n} CNAME`] = [c.is]; else if (v.length) o[`${n} ${t}`] = v }); return o }
const where = ns => ns && (Object.keys(WHERE).find(k => ns.some(n => WHERE[k].ns.test(n))) || 'other');
const MAILS = { Google: /google|gmail/, Microsoft: /outlook\.com|microsoft/, GoDaddy: /secureserver/, Namecheap: /registrar-servers|privateemail/, Zoho: /zoho/, Titan: /titan/, Porkbun: /porkbun/, Yahoo: /yahoo/, Apple: /icloud/, 'Network Solutions': /netsol|networksolutions|worldnic/ };
const mx = s => (s['@ MX'] || []).filter(m => !/^0\s*$/.test(m)), mailAt = (s, d) => { const m = mx(s).join(' '); return !m ? '' : Object.keys(MAILS).find(k => MAILS[k].test(m)) || (m.includes(d) ? 'the company that runs their old website' : m.split(' ')[1]) };
// What of their email hangs on a name we're about to change. Then that name is hands off
function hangs(s, n, d) { const full = n == '@' ? d : `${n}.${d}`, l = MAILY.filter(k => s[`${k} CNAME`]?.[0] == full); if (mx(s).some(m => m.split(' ')[1] == full)) l.unshift('MX');
  const spf = (s['@ TXT'] || []).find(t => /^v=spf1/i.test(t)) || ''; if (n == '@' && /\s\+?a(\s|$)/i.test(spf) && !(s['@ A'] || []).some(a => spf.includes(a)) && !/google|outlook/i.test(spf)) l.push('SPF'); return l }
// What changed that isn't ours. all = also www and the plain address
const diff = (a, b, all) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => k != '?' && !b['?']?.includes(k) && !a['?']?.includes(k) && !b['?']?.includes(k.replace('CNAME', 'A')) && (all || ![`${SUB} CNAME`, `${SUB} A`, '@ A', '@ AAAA'].includes(k)) && (a[k] || []).join() != (b[k] || []).join()).map(k => ({ k, was: a[k] || [], now: b[k] || [] }));
const rows = l => l.flatMap(({ k, was, now }) => { const [n, t] = k.split(' '); return [...now.filter(v => !was.includes(v)).map(v => `Take out: type ${t}, name ${n}, value ${v}`), ...was.filter(v => !now.includes(v)).map(v => { const [, pri, host] = t == 'MX' ? /^(\d+)\s+(.*)$/.exec(v) || [] : []; return `Put back: type ${t}, name ${n}, value ${host || v}${pri ? `, priority ${pri}` : ''}` })] });
// Who sold an address, since when and until when. { free: 1 } = nobody has it
function sold(d) {
  const tld = d.split('.').pop(), r = curl(['-L', '-w', '\n%{http_code} %{url_effective}', PRETEND ? `${PRETEND}/rdap/${d}` : /^(com|net)$/.test(tld) ? `https://rdap.verisign.com/${tld}/v1/domain/${d}` : 'https://rdap.org/domain/' + d]).stdout, i = r.lastIndexOf('\n'), [code, u] = r.slice(i + 1).split(' ');
  if (code == 404 && !/^https:\/\/rdap\.org/.test(u)) return { free: 1 }; try { const j = JSON.parse(r.slice(0, i)), by = j.entities?.find(e => e.roles?.includes('registrar'))?.vcardArray?.[1].find(v => v[0] == 'fn')?.[3], day = w => j.events?.find(e => e.eventAction == w)?.eventDate.slice(0, 10); if (!by) return {};
    return { by, at: Object.keys(WHERE).find(k => WHERE[k].sold.test(by)) || by, since: day('registration'), until: day('expiration'), off: j.status?.some(x => /hold|redemption|pending delete/.test(x)) } } catch { return {} } }
const soon = d => d && new Date(d) - Date.now() < 45 * 864e5;

// ---- Cloudflare, with the key
let ACC = process.env.CLOUDFLARE_ACCOUNT_ID;
function api(method, path, body) { const r = curl(['-X', method, '-K', '-', '-H', 'content-type: application/json', ...body ? ['--data-binary', JSON.stringify(body)] : [], API + path], `header = "Authorization: Bearer ${KEY}"\n`);
  try { return JSON.parse(r.stdout) } catch { return { success: false, errors: [{ message: r.stderr.trim() || 'no answer' }] } } }
const must = r => r.success ? r.result : stop('Cloudflare said no: ' + (r.errors || []).map(e => `${e.message}${e.code ? ` (${e.code})` : ''}`).join(', '), 'The key needs one permission, Cloudflare Pages: Edit, and CLOUDFLARE_ACCOUNT_ID has to be the account it belongs to. Or do it by hand: add --by-hand');
const proj = (rest = '') => `/accounts/${ACC}/pages/projects/${S.project}${rest}`;
function account() { if (!ACC) { const a = must(api('GET', '/accounts')); need(a.length == 1, 'I need CLOUDFLARE_ACCOUNT_ID too. It’s on the Workers & Pages page, under Account Details'); ACC = a[0].id } }
function send(dir, what) { const cwd = empty(), [c, a] = wr(['pages', 'deploy', dir, '--project-name', S.project, '--branch', 'main', '--commit-dirty=true', '--commit-message', `${what}, ${now()}`]);
  const r = spawnSync(c, a, { cwd, encoding: 'utf8', timeout: 5e5, env: { ...quiet, CLOUDFLARE_ACCOUNT_ID: ACC, ...PRETEND ? { CLOUDFLARE_API_BASE_URL: API } : {} } }); fs.rmSync(cwd, { recursive: true, force: true });
  if (r.status !== 0) stop('The upload didn’t work:', `${r.stdout}${r.stderr}`.replaceAll(KEY, '(key)').trim().split('\n').slice(-12).join('\n')); return must(api('GET', proj())).canonical_deployment?.id }
const same = () => zlib.crc32(fs.readFileSync(join(BREAK, 'index.html'))), newBreak = () => { S.break = send(BREAK, 'Taking a break page'); S.breakIs = same(); save() };
const doing = (...l) => { list('What this does:', l); if (!flag('yes')) { say('', 'Nothing has happened yet. To do it, run the same thing again with --yes'); process.exit(0) } say('') };

@@JOBS@@
function readme(at) {
  return [`${F.name || HOST}: your website`, '', new Date().toLocaleDateString('en-US', { timeZone: 'America/New_York', dateStyle: 'long' }), '', 'It’s all yours: the website, these files, the web address and the account.', '', 'YOUR ADDRESS', HOST || 'The .pages.dev address in your Cloudflare account', '',
    'WHERE THINGS ARE', 'The website is in your own free Cloudflare account (cloudflare.com), under your email.', ...HOST ? [`Your web address is with ${at}, in your name and on your card. It’s the one bill that keeps coming. If it runs out, the website stops, and so does any email that ends in it. Keep automatic renewal on.`] : [], '',
    'DON’T CHANGE THESE', ...HOST ? ['- Where your web address is, anything marked MX. That’s your email.', '- In the same place, www. It points at your website.'] : [], '- The website’s project in Cloudflare. If you delete it, the website is gone.', '',
    'KEEP SAFE', '- Your passwords. Turn on two-step login for both accounts.', '- This zip. It’s a full copy of the website. Save it somewhere besides your email.', '',
    'IF SOMETHING LOOKS WRONG', '1. Look at it on another phone that isn’t on your wifi.', '2. Check that your web address didn’t run out.', '3. Did somebody change the website? Sign in to Cloudflare, open Workers & Pages, then your website, then Deployments. Tap the three dots next to the last good one, then “Rollback to this deployment.”', '4. Still wrong? Call or text Sean, who made it.', '',
    'TO CHANGE SOMETHING', 'Ask Sean, or any web person. The pages are plain files, and the folder called “website” has all of them.', 'To put a changed copy online: Workers & Pages, your website, Create a new deployment, Production. Drag in the whole “website” folder, not one file. The upload replaces everything.', '',
    'YOUR PAGES', ...walk(SITE).filter(f => f.endsWith('.html') && !f.endsWith('404.html')).sort((a, b) => (b == 'index.html') - (a == 'index.html')).map(f => `${f}: ${(title(fs.readFileSync(join(SITE, f), 'utf8')) || '').replace(/&amp;/g, '&')}`), '', 'Website by Sean Joudrie', ''].join('\r\n') }

need(!/\/WAKEMONEY(\/|$)/i.test(ROOT) || cmd == 'help', 'This is the WAKEMONEY folder, and anybody can see it. Every customer has a private folder of their own.');
need(Object.hasOwn(DO, cmd), `I don’t know “${cmd}”. Run: node engine/live.mjs help`); await DO[cmd](); process.exit();
