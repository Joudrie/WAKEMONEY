// The sample front pages ("demos"). Chats 3, 5 and 11 write a card for each one in work/fronts/. A card's own short name is never used here, because marks are saved under the one our list has.
import { readFileSync as rd, readdirSync as ls, writeFileSync as wr, mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path'; import { tmpdir } from 'node:os'; import { execFileSync } from 'node:child_process';
import { ids } from './calls.mjs';
const tel = p => (p || '').replace(/\D/g, '').slice(-10), words = n => n.toLowerCase().replace(/['’`.]/g, '').split(/[^a-z0-9]+/).filter(w => w.length > 2 && !/^(the|and|inc|llc|law|office|offices|auto|hair|shop|salon|company)$/.test(w));
export const same = (card, row) => tel(card.p) && tel(card.p) == tel(row.p) || words(card.n).some(w => words(row.n).includes(w));
// Read straight from their branches, so after a git fetch every build has the newest. DEMOS=<folder> reads them from there instead, for tests.
const FROM = [['cards.json', 'modest-shannon-tvppxa'], ['cards-5.json', 'chat-5-*'], ['cards-11.json', 'chat-11-*']], git = (...a) => execFileSync('git', a, { cwd: import.meta.dirname, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1e8 }).toString();
const fromGit = (f, b) => { for (const r of git('for-each-ref', '--sort=-committerdate', '--format=%(refname)', 'refs/remotes/origin/claude/' + b).split('\n').filter(Boolean)) { let s; try { s = git('show', `${r}:work/fronts/${f}`); } catch { continue; } return [[f, JSON.parse(s)]]; } console.log(`Front pages: no ${f} yet.`); return []; };
export const lists = dir => dir ? ls(dir).filter(f => /^cards.*\.json$/.test(f)).sort().map(f => [f, JSON.parse(rd(join(dir, f), 'utf8'))]) : FROM.flatMap(a => fromGit(...a));
// Place in the list -> its card. A card whose ID is a different business in our list is left out, and the build says so. Then the chat that wrote it has to fix it.
export const demoCards = (dir, all, towns) => {
  const id = ids(all, towns), M = new Map();
  for (const [f, L] of lists(dir)) for (const c of L) { const i = id.get(c.ID); if (!c.fp) continue;
    if (i == null) console.log(`Front pages: LEFT OUT ${c.n} (${c.ID} in ${f}), it isn't on our list.`); else if (!same(c, all[i])) console.log(`Front pages: LEFT OUT ${c.n} (${c.ID} in ${f}), our list has ${all[i].n} there.`); else M.set(i, c); }
  return M;
};
// Which of these pages are really online. No answer at all is not the same as "not there": then it stops, so a bad connection never takes the buttons away.
// ONLINE=<file> with a list of addresses is for tests.
export const online = urls => {
  const U = [...new Set(urls)]; if (process.env.ONLINE) { const L = new Set(JSON.parse(rd(process.env.ONLINE, 'utf8'))); return new Set(U.filter(u => L.has(u))); }
  for (const u of U) if (!/^https:\/\/joudrie\.github\.io\/[\w-]+\/(clip\.mp4)?$/.test(u)) throw new Error('Not one of our pages: ' + u);
  let left = U; const ok = new Set(), T = mkdtempSync(join(tmpdir(), 'demos-'));
  for (let n = 0; left.length && n < 3; n++) { wr(join(T, 'c'), left.map(u => `url = "${u}"\noutput = "/dev/null"\nhead\nwrite-out = "%{http_code} ${u}\\n"`).join('\nnext\n')); let s = ''; try { s = execFileSync('curl', ['-s', '--parallel', '--parallel-max', '12', '--max-time', '40', '-K', join(T, 'c')], { maxBuffer: 1e7 }).toString(); } catch (e) { s = String(e.stdout || ''); } const got = new Map(s.trim().split('\n').map(l => [l.slice(4), l.slice(0, 3)])); left = left.filter(u => { const c = got.get(u); if (c == '200') ok.add(u); return c != '200' && c != '404'; }); }
  rmSync(T, { recursive: true, force: true }); if (left.length) throw new Error(`Couldn't check ${left.length} front pages, like ${left[0]}. Is there a connection? Try again.`); return ok;
};
