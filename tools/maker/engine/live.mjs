// Puts a finished website online, takes it offline, puts it back and hands it over. From the customer's folder: node engine/live.mjs
import fs from 'node:fs'; import os from 'node:os'; import net from 'node:net'; import http from 'node:http'; import zlib from 'node:zlib';
import { join, dirname, resolve, basename } from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawn, spawnSync } from 'node:child_process'; import { tones } from './color.mjs';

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
const NAME = slug(F.name || basename(ROOT)), bare = F.web ? new URL(F.web).hostname.replace(/^www\./, '') : '', isSub = bare.split('.').length > 2, HOST = bare && (isSub ? bare : 'www.' + bare);
const save = what => { if (what) S.log.push([now(), what]); const t = JSON.stringify(S, null, 1); if (KEY.length > 15 && t.includes(KEY)) stop('The key almost ended up in live.json. Nothing was saved.'); fs.writeFileSync(STATE, t + '\n') };
const stage = s => { S.stage = s; if (s == 'off' || !S.dates[s]) S.dates[s] = now().slice(0, 10); delete S.waiting };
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
    if (/<meta[^>]+robots[^>]+noindex/i.test(h)) bad(`${path} tells Google to stay away`);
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
const TYPE = { A: 1, NS: 2, CNAME: 5, MX: 15, CAA: 257 };
function dns(name, type) { for (const u of PRETEND ? [PRETEND + '/dns-query'] : ['https://dns.google/resolve', 'https://cloudflare-dns.com/dns-query']) try { return (JSON.parse(curl(['-H', 'accept: application/dns-json', `${u}?name=${name}&type=${type}`]).stdout).Answer || []).filter(a => a.type == TYPE[type]).map(a => a.data.replace(/\.$/, '').toLowerCase()).sort() } catch { } return null }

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

// ---- their web address. We only read it. The owner changes it
const WHERE = {
  GoDaddy: { ns: /domaincontrol\.com$/, www: t => ['They sign in at godaddy.com, open Domain Portfolio, tap the address, then DNS', 'Find the row with CNAME and www and tap Edit. If there’s none: Add New Record, CNAME, name www', `Value: ${t}. TTL: the shortest it offers. Save. If it asks for a code, it goes to the owner`], fwd: h => ['Still on DNS, tap Forwarding, then Add Forwarding, for the domain (not a subdomain)', `Pick https:// and type ${h}`, 'Pick Permanent (301), not masking. Save'] },
  Porkbun: { ns: /porkbun\.com$/, www: t => ['They log in at porkbun.com. Under the address, tap DNS', 'Take out the rows that say pixie.porkbun.com', `Add Record: type CNAME, host www, answer ${t}. Add`], fwd: h => ['Back in the list, tap Details, then the pencil next to URL Forwarding', `Leave Hostname empty. Forward Traffic To: https://${h}`, 'Toggle advanced settings: 301 Permanent, and include the path. Submit'] },
  Namecheap: { ns: /registrar-servers\.com$/, www: t => ['They log in at namecheap.com. Domain List, then Manage, then Advanced DNS', 'Under Host Records, take out the old rows where the host is www or @. Not MX or TXT', `Add New Record: CNAME Record, host www, value ${t}. Save All Changes`], fwd: h => [`Add New Record: URL Redirect Record, host @, value https://${h}, Permanent (301). Save All Changes`] },
  Squarespace: { ns: /(squarespacedns|googledomains)\.com$/, www: t => ['They open their domains dashboard at squarespace.com, tap the address, then DNS', 'Take out the Squarespace Defaults (red trash can). Nothing else', `Custom Records, Add Record: type CNAME, name www, data ${t}. Save`], fwd: h => ['Tap Website, scroll to Domain Forwarding Rules, Add rule', `Subdomain @. Website URL ${h}, without https://`, 'Permanent Redirect (301), Maintain paths. Save'] } };
function address() { const ns = dns(bare, 'NS'); return { ns, at: ns && (Object.keys(WHERE).find(k => ns.some(n => WHERE[k].ns.test(n))) || 'other'), www: dns(HOST, 'CNAME')?.[0] || dns(HOST, 'A')?.join(', ') || 'nothing', plain: isSub ? '' : dns(bare, 'A')?.join(', ') || 'nothing', mx: dns(bare, 'MX') } }
const mail = m => m?.filter(x => !/^0\s*$/.test(x)).join(', ') || 'none', moved = (a, b) => a && b && a.join() != b.join();
function ownerSteps(a, target) {
  if (!a.ns) say('', `I couldn’t look up ${bare} from here. Look at lookup.icann.org before anybody changes anything.`);
  if (a.at == 'other') return say('', `STOP before anybody changes anything. The settings for ${bare} are kept at ${a.ns.join(', ') || 'no company yet'}, and I don’t have steps for that.`, `The two changes stay the same: www (CNAME) to ${target}${isSub ? '' : `, and forward ${bare} to https://${HOST}`}. First find out who runs those settings.`, 'If the address was bought at GoDaddy, don’t turn on forwarding there. GoDaddy would move all the settings to itself, and their email could stop.');
  list(`Then the owner, sitting next to you, at ${a.at || 'the company their address is with. These are GoDaddy’s steps'}. Take a picture of the settings first:`, [...(WHERE[a.at] || WHERE.GoDaddy).www(target), ...isSub ? [] : (WHERE[a.at] || WHERE.GoDaddy).fwd(HOST), `Leave everything marked MX or TXT alone. That’s their email${a.mx?.length ? ` (${mail(a.mx)})` : ''}`, 'Turn on automatic renewal']);
  if (a.at == 'Namecheap') say('', `Namecheap can’t forward https://${bare} (without www), only http://. Tell the owner to print the address with www.`);
  const caa = dns(bare, 'CAA'); if (caa?.length && !/letsencrypt|pki\.goog|ssl\.com/.test(caa.join())) say('', `This address only takes its lock from: ${caa.join(' / ')}. The page won’t open until letsencrypt.org is added there (a CAA record).`) }

const fresh = () => { S.project ||= typeof flag('name') == 'string' && flag('name') ? slug(flag('name')) : [slug(F.town || ''), slug(F.kind || 'website'), 1000 + Math.random() * 9000 | 0].filter(Boolean).join('-'); S.practice ||= `https://${S.project}.pages.dev` };
const zips = () => { breakPage(); pack(BREAK, NAME + '-break.zip'); pack(SITE, NAME + '-website.zip') }, tell = (extra = '') => say('', `Then tell Claude it’s done${extra}. Claude looks at it and writes it down: node engine/live.mjs done`);
const good = async () => { breakPage(); if (await tryOut(SITE) + await tryOut(BREAK)) stop('Fix what’s bad first.') }, UP = `Drop in live/${NAME}-website.zip`;

const DO = {
  async practice() { breakPage(); if (flag('keep')) await tryOut(arg == 'off' ? BREAK : SITE, 1); process.exitCode = await tryOut(SITE) + await tryOut(BREAK) ? 1 : 0 },

  async up() {
    need(S.stage != 'off', 'This website is off. To put it back: node engine/live.mjs on'); if (arg == 'live') return live();
    const isLive = S.stage == 'live', theirs = S.stage == 'handed over', first = S.stage == 'new'; await good(); if (isLive || theirs) checked(); fresh(); save();
    if (byHand()) { zips();
      if (theirs) return list('In the owner’s own Cloudflare account:', ['Workers & Pages, their website, Create a new deployment, Production', `${UP}. Save and Deploy`]);
      list(isLive ? 'By hand, on a computer. This changes their live website right away:' : 'By hand, on a computer:', first ? [`Open ${DASH}`, 'Create application, Get started, Drag and drop your files', `Name: ${S.project}`, `Drop in live/${NAME}-break.zip, then Deploy site. That’s the “taking a break” page. It goes first so it’s there if you ever need it`, 'Open the project, Create a new deployment, Production', `${UP}, then Save and Deploy`, `Open ${S.practice} on your phone`]
        : [`Open ${DASH} and tap ${S.project}`, 'Create a new deployment, Production', `${UP}. Save and Deploy`]);
      S.waiting = 'up'; save(); return tell(first ? ', and the address if it’s not the one above' : '') }
    account(); doing(!S.break && `Makes a place called ${S.project} in your Cloudflare account, and puts the “taking a break” page there for if you ever need it`, `Uploads the website. ${isLive ? `It changes ${HOST} right away` : `Anybody with the link ${S.practice} can see it. Google is told to stay away`}`, !isLive && 'Their own web address isn’t touched');
    const p = api('GET', proj()); if (!p.success) { if (p.errors?.[0]?.code != 8000007) must(p); S.practice = 'https://' + must(api('POST', `/accounts/${ACC}/pages/projects`, { name: S.project, production_branch: 'main' })).subdomain; save('made ' + S.project) }
    if (!S.break) newBreak(); S.site = send(SITE, 'Website'); if (!isLive) stage('practice'); save(isLive ? 'changed the live website' : 'uploaded to the practice address');
    const u = isLive ? 'https://' + HOST : S.practice; say(`Uploaded. ${u} ${(await until(u, 'site')).say}.`, !isLive && `The link for the owner: ${S.practice}`) },

  async off() {
    need(['practice', 'live'].includes(S.stage), S.stage == 'off' ? 'It’s already off.' : S.stage == 'handed over' ? 'It’s theirs now. It’s not yours to take offline.' : 'It isn’t online.');
    const how = arg == 'address' ? 'address' : 'page', u = S.stage == 'live' ? 'https://' + HOST : S.practice; if (how == 'address') need(S.stage == 'live', 'Their web address isn’t on it yet.');
    say('', 'First take a picture of the website with today’s date, and save your messages with them.'); S.off = { how, from: S.stage }; const kept = 'Nothing gets deleted. Their web address, email and old website aren’t touched';
    if (byHand()) { zips(); list('By hand. It’s only tapping, so a phone may do:', [`Open ${DASH} and tap ${S.project}`, ...how == 'page' ? ['Deployments. Find the one at the very bottom. That’s the “taking a break” page', 'The three dots next to it, Rollback to this deployment, and confirm', `Not there? Create a new deployment, Production, drop in live/${NAME}-break.zip`] : ['Custom domains', `The three dots next to ${HOST}, Remove domain`]]); say('', kept + '.'); S.waiting = 'off'; save(); return tell() }
    account(); doing(how == 'page' ? `Swaps the website for a page that says it’s taking a break${F.phone ? ', with their phone number' : ''}` : `Takes ${HOST} off the project. People get an error page there, and the website still opens at ${S.practice}`, kept, 'To undo it: node engine/live.mjs on');
    if (how == 'page') { S.off.back = must(api('GET', proj())).canonical_deployment?.id; breakPage(); if (S.breakIs != same() || !api('POST', proj(`/deployments/${S.break}/rollback`)).success) newBreak() } else must(api('DELETE', proj('/domains/' + HOST)));
    stage('off'); save(`took it offline (${how})`); say(`Done. ${u} ${(await until(u, how == 'page' ? 'break' : 'error', 30)).say}.`) },

  async on() {
    need(S.stage == 'off', 'It isn’t off.'); const { how, from, back } = S.off, u = from == 'live' ? 'https://' + HOST : S.practice;
    if (byHand()) { list('By hand. It’s only tapping, so a phone may do:', [`Open ${DASH} and tap ${S.project}`, ...how == 'page' ? ['Deployments. Find the newest upload of the website, near the top. Not the break page', 'The three dots next to it, Rollback to this deployment, and confirm'] : ['Custom domains, Set up a custom domain', `Type ${HOST}, then Continue. The owner doesn’t have to change anything`]]); S.waiting = 'on'; save(); return tell() }
    account(); doing(how == 'page' ? 'Puts back the exact website that was there before' : `Puts ${HOST} back on the project. It can take a while until it opens again`);
    if (how == 'address') must(api('POST', proj('/domains'), { name: HOST })); else if (!back || !api('POST', proj(`/deployments/${back}/rollback`)).success) { say('The old upload is gone, so this uploads the website from this folder.'); await good(); S.site = send(SITE, 'Website') }
    stage(from); delete S.off; save('put it back'); say(`Done. ${u} ${(await until(u, 'site')).say}.`) },

  async handover() {
    need(['practice', 'live'].includes(S.stage), S.stage == 'off' ? 'It’s off. Put it back first: node engine/live.mjs on' : S.stage == 'handed over' ? 'It’s already theirs.' : 'It isn’t online yet.');
    const paid = flag('paid') || S.paid?.said; need(typeof paid == 'string' && /paid in full/i.test(paid), 'Never hand over files before it’s paid in full. Once the money is in and they have the receipt:', 'node engine/live.mjs handover --paid "paid in full, check, Dec 24"');
    S.paid ||= { said: paid, when: now() }; await good(); zips(); const a = HOST ? address() : {}, at = WHERE[a.at] ? a.at : 'their company', me = readme(WHERE[a.at] ? a.at : 'the company you pay for it');
    pack(SITE, NAME + '-handover.zip', 'website/', [['READ ME FIRST.txt', Buffer.from(me)]]); S.waiting = 'handover'; save('made the handover files');
    say('', `For the owner: live/${NAME}-handover.zip. It has every file, and one page that explains it all. Email it to them.`);
    list('Together, about 20 minutes:', [HOST && `The day before: at ${at}, they set the TTL of www to the shortest it offers. That makes the gap shorter`, 'They open dash.cloudflare.com/sign-up themselves, with their own email and a password only they know. Cloudflare doesn’t let you sign up for somebody else', 'They tap the link in Cloudflare’s email, and turn on two-step login', `In theirs: Workers & Pages, Create application, Get started, Drag and drop your files. Give it a new name. ${UP}. Deploy site`, 'Open the new .pages.dev address and look at every page',
      ...HOST ? [`In yours: ${S.project}, Custom domains, the three dots next to ${HOST}, Remove domain. Now it’s down for a bit`, `In theirs: Custom domains, Set up a custom domain, ${HOST}, Continue`, `At ${at}: change www from ${plain(S.practice)} to the new .pages.dev address`, `Open https://${HOST} together`] : []]);
    say('', 'Keep your copy for a month at least. Never delete it while their www still points at it.', '', 'Then tell Claude the new address: node engine/live.mjs done theirnew.pages.dev') },

  async done() {
    const w = S.waiting, seen = typeof flag('seen') == 'string' && flag('seen'); need(w, 'Nothing is waiting. See: node engine/live.mjs status'); if (w == 'up' && arg) { S.practice = 'https://' + plain(arg); S.project = plain(arg).split('.')[0] }
    const real = HOST && (w == 'live' || w == 'handover' || (w == 'up' && S.stage == 'live') || (w != 'up' && S.off?.from == 'live')), u = real ? 'https://' + HOST : S.practice, r = seen ? { say: 'was looked at by a person: ' + seen } : shows(u), want = w == 'off' ? S.off.how == 'page' ? 'break' : 'error' : 'site'; say(`${u} ${r.say}.`);
    need(seen || r.is == want || (want == 'error' && r.is == 'nothing'), 'That isn’t it yet, so nothing was written down.', w == 'live' ? 'A new address usually takes up to an hour, sometimes two days. Try again later.' : 'Look at it on a phone. If it’s right there and only wrong from here: node engine/live.mjs done --seen "who looked, and when"');
    if (w == 'handover') { need(arg, 'Say which address is theirs: node engine/live.mjs done theirnew.pages.dev'); if (HOST && !seen) { const c = dns(HOST, 'CNAME')?.[0]; need(c == plain(arg), `${HOST} still points at ${c || 'nothing'}, not at ${plain(arg)}.`) } S.theirs = 'https://' + plain(arg) }
    if (w == 'live') { const mx = dns(bare, 'MX'); if (moved(S.before?.mx, mx)) say(`CAREFUL: their email settings changed. Before: ${mail(S.before.mx)}. Now: ${mail(mx)}. Put them back now.`); if (!isSub) for (const p of ['http://', 'https://']) { const q = see(p + bare); say(`${p}${bare} ${q.to && plain(q.to) == HOST ? 'sends people to ' + HOST : `doesn’t forward yet (${q.code || q.why})`}.`) } }
    const to = { live: 'live', off: 'off', on: S.off?.from, handover: 'handed over', up: S.stage == 'live' ? '' : 'practice' }[w]; if (to) stage(to); else delete S.waiting; if (w == 'on') delete S.off; save(`looked after “${w}”: ${u} ${r.say}`); say('Written down in live.json.') },

  async status() {
    say(`${F.name || basename(ROOT)}: ${{ new: 'not online yet', practice: 'on the practice address', live: 'live', off: 'off', 'handed over': 'handed over, it’s theirs' }[S.stage]}${S.dates[S.stage] ? ' since ' + S.dates[S.stage] : ''}`, S.waiting ? `Waiting for: ${S.waiting}. When it’s done: node engine/live.mjs done` : false);
    if (S.stage != 'new') { const p = S.theirs || S.practice; say(`${p} ${shows(p).say}`) }
    if (HOST) { say(`https://${HOST} ${shows('https://' + HOST).say}`); const a = address(); if (a.ns) say(`Settings for ${bare} are at ${a.at == 'other' ? a.ns.join(', ') || 'no company yet' : a.at}. www goes to ${a.www}. Email: ${mail(a.mx)}${moved(S.before?.mx, a.mx) ? `. CAREFUL, it was ${mail(S.before.mx)}` : ''}`);
      if (!isSub && S.stage == 'live') { const q = see('https://' + bare); say(`https://${bare} ${q.to ? 'sends people to ' + q.to : `doesn’t forward (${q.code || q.why})`}`) }
      if (!PRETEND) try { const e = JSON.parse(curl(['-L', 'https://rdap.org/domain/' + bare]).stdout).events.find(e => e.eventAction == 'expiration').eventDate.slice(0, 10); say(`The web address is paid until ${e}${new Date(e) - Date.now() < 45 * 864e5 ? '. That’s SOON. Is automatic renewal on?' : ''}`) } catch { } }
    if (S.ok) say(`Owner’s OK: “${S.ok.said}” (${S.ok.when})`); if (S.paid) say(`Paid: “${S.paid.said}” (${S.paid.when})`); say(KEY ? 'There’s a key, so Claude can upload.' : 'No key here, so uploads are by hand.') },

  help() { say('From the customer’s folder: node engine/live.mjs …', '  practice             try the website here the way Cloudflare serves it. --keep leaves it open, practice off --keep shows the break page', '  up                   put it on the practice address, or change the live one', '  up live --ok "…"     put it on their own address. Needs the owner’s “good to go” and 0 bad', '  off                  swap it for a “taking a break” page. “off address” takes their address off instead', '  on                   put it back', '  handover --paid "…"  the files, a page for the owner, and the steps', '  done [address]       after steps by hand: looks if it worked and writes it down', '  status               where it is and what people see right now', 'With a key (CLOUDFLARE_API_TOKEN) it says what it will do and waits for --yes. Without one it makes a zip and says what to tap.') } };

async function live() {
  need(['practice', 'live'].includes(S.stage), 'It has to be on the practice address first, so the owner can look: node engine/live.mjs up'); need(HOST, 'site.json has no web address. Put it in as "web": "https://www.theirname.com", then build again.');
  const ok = flag('ok') || S.ok?.said; need(typeof ok == 'string' && /good to go/i.test(ok), 'The owner has to write “good to go” first. Send them this:', `  Here’s your website: ${S.practice}. Take a good look at the prices, hours and phone number. If it’s all good, text me back “good to go” and I’ll put it live.`, 'Then: node engine/live.mjs up live --ok "good to go, by text, Dec 24"');
  S.ok ||= { said: ok, when: now() }; save(); await good(); checked(); const a = address(), t = plain(S.practice); S.before ||= { ...a, when: now() }; save();
  if (byHand()) { zips(); list('By hand, in your Cloudflare account:', [`Open ${DASH} and tap ${S.project}`, `Anything changed since the last upload? Create a new deployment, Production. ${UP}. Save and Deploy`, 'Custom domains, Set up a custom domain', `Type ${HOST}, then Continue. If it offers to move the whole address to Cloudflare, say no. Their email could stop`]) }
  else { account(); doing(`Uploads the newest version to ${S.practice}`, `Tells your Cloudflare account that ${HOST} belongs to this website`, 'Doesn’t touch the owner’s web address. They change that themselves, right after this'); S.site = send(SITE, 'Website');
    const r = api('POST', proj('/domains'), { name: HOST }); if (!r.success && !must(api('GET', proj())).domains?.includes(HOST)) must(r); save(`added ${HOST} to the project`); say(`Cloudflare is waiting for ${HOST}.`) }
  if (a.www == t) say('', `${HOST} already points at the new website.`); else ownerSteps(a, t); S.waiting = 'live'; save(); tell('. It usually works within an hour, and can take two days') }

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
