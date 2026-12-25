// Reads the step-by-step guides in tools/team/guides/ and checks them.
//   node tools/team/guides.mjs [folder with the site's pages] [out.json]     pages default to private/docs
// A guide is a title, a few lines like "time: 10 minutes", then one "## Step" after another.
//   > words to say      {picture}      [[scripts/4-pushback#A part]] opens a page      [[guide:07-online-have-address]] opens a guide
//   source: Name | link  is the company's own help page, read on CHECKED.  tried: no  means nobody has done it for real yet.
import { readFileSync as rd, readdirSync as ls, existsSync, writeFileSync as wr } from 'node:fs';
import { join } from 'node:path';
export const CHECKED = '2026-12-24', GROUPS = ['Sell', 'Build', 'Online', 'Money', 'Google and Facebook', 'Keep it straight'], PICS = ['dns-row', 'move-marks'];
const DIR = join(import.meta.dirname, 'guides');
export const parse = (id, md) => {
  const [head, ...S] = md.trim().split(/^## /m), g = { id, title: head.match(/^# (.+)/)?.[1], need: [], source: [] };
  for (const [, k, v] of head.matchAll(/^(\w+): (.+)$/gm)) k == 'need' ? g.need = v.split(/;\s*/) : k == 'source' ? g.source.push(v.split(' | ')) : g[k] = v;
  if (g.source.length) g.checked = CHECKED;
  g.steps = S.map(s => { const [t, ...r] = s.split('\n'); return { t: t.trim(), md: r.join('\n').trim() }; }); return g;
};
export const load = () => ls(DIR).filter(f => f.endsWith('.md')).sort().map(f => parse(f.slice(0, -3), rd(join(DIR, f), 'utf8')));
export const check = (G, pages) => {
  const bad = [], ids = new Set(G.map(g => g.id));
  for (const g of G) {
    const no = x => bad.push(`${g.id}: ${x}`);
    for (const k of ['title', 'time', 'group', 'find']) if (!g[k]) no('no ' + k);
    if (!GROUPS.includes(g.group)) no('group ' + g.group); if (!g.need.length) no('nothing in hand'); if (g.steps.length < 4 || g.steps.length > 12) no(g.steps.length + ' steps');
    for (const [n, u] of g.source) if (!n || !/^https:\/\//.test(u || '')) no('source ' + n);
    for (const s of g.steps) {
      if (s.t.length > 52) no('long step: ' + s.t); if (s.md.replace(/^>.*$/gm, '').length > 420) no('too much to read: ' + s.t);
      for (const [, p] of s.md.matchAll(/^\{(.+)\}$/gm)) if (!PICS.includes(p)) no('picture ' + p);
      for (const [, l] of s.md.matchAll(/\[\[(.+?)\]\]/g)) {
        if (l.startsWith('guide:')) { if (!ids.has(l.slice(6))) no('no guide ' + l); continue; }
        const [f, part] = l.split('#'), p = join(pages, f + '.md');
        if (!existsSync(p)) no('no page ' + f); else if (part && !rd(p, 'utf8').split('\n').includes('## ' + part)) no(`no part "${part}" in ${f}`);
      }
    }
    if (/—|–/.test(JSON.stringify(g))) no('long dash');
  }
  return bad;
};
if (process.argv[1] === import.meta.filename) {
  const G = load(), bad = check(G, process.argv[2] || join(import.meta.dirname, '../../private/docs'));
  for (const b of bad) console.log('BAD ' + b); console.log(`${G.length} guides, ${G.reduce((n, g) => n + g.steps.length, 0)} steps, ${bad.length} bad`);
  if (bad.length) process.exit(1); if (process.argv[3]) wr(process.argv[3], JSON.stringify(G));
}
