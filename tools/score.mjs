// Scores every lead out of 100 and puts the best ones first.
//   node tools/score.mjs        private/calls.json (+ private/reach.json) -> private/calls.json
// The points are our best guess until owners start answering. The Leads deck moves them on its own after that.
import { readFileSync as rd, writeFileSync as wr, existsSync } from 'node:fs';
import { join } from 'node:path';
const P = join(import.meta.dirname, '..', 'private'), C = JSON.parse(rd(join(P, 'calls.json'), 'utf8')), A = JSON.parse(rd(join(P, 'all.json'), 'utf8')), all = Array.isArray(A) ? A : Object.values(A)[0];
const R = existsSync(join(P, 'reach.json')) ? JSON.parse(rd(join(P, 'reach.json'), 'utf8')) : {}, L = C.days.flatMap(d => d.l);
const SHOP = [0, 1, 2, 3, 7, 8, 9, 10, 11], now = new Date('2026-12-23');
export const state = b => { const t = b.w; return /under construction/i.test(t) ? 'uc' : /^(Old website|Works, but)|just a “future|says 2016/.test(t) ? 'old'
  : /(website|web address|page|site)(?:[^.]|\.\w)*(is dead|are dead|is gone|deleted|expired|does ?n[o’']t load|does not load|shows? (an |only )?error|error on every|error code)|Lost their web address|Account Suspended|is dead/i.test(t) ? 'lost'
  : /booking page|just (goes|sends you) to|Only (a|Instagram|a Facebook)|small directory page|takes? bookings|Books on|Taking bookings|Has a Facebook page/i.test(t) ? 'page' : all[b.i].q == 'down' ? 'lost' : all[b.i].q == 'old' ? 'old' : 'none'; };
const months = d => { const [y, m] = d.split('-').map(Number); return (now.getFullYear() - y) * 12 + now.getMonth() + 1 - m; };
for (const b of L) {
  const r = R[b.id] || (b.lk ? { fb: b.fb, ig: b.ig, last_post: b.lp } : {}), s = state(b), W = [], add = (k, p, of, x) => W.push([k, p, of, x]), txt = b.w + ' ' + b.f + ' ' + b.hr, home = /from a house|from home|online visits|go to the house/i.test(txt);
  b.fb = r.fb || ''; b.ig = r.ig || ''; b.st = s; b.lk = R[b.id] || b.lk ? 1 : 0; b.lp = r.last_post || '';
  add('They need it', { lost: 30, page: 22, none: 20, old: 15, uc: 5 }[s], 30, { lost: 'They had a website and it’s gone.', page: 'They only have a booking or Facebook page.', none: 'No website.', old: 'Their website is old.', uc: 'Somebody may be building one already.' }[s]);
  const who = b.ask && !/^(the|an?) /.test(b.ask) && !/may be|so ask/i.test(b.f), seen = b.fb || b.ig, walk = SHOP.includes(all[b.i].i) && b.a && !home;
  add('Easy to reach', (seen ? 10 : 0) + (who ? 6 : 0) + (walk ? 5 : 0) + (b.e ? 4 : 0), 25, [seen ? 'You can message them.' : b.lk ? 'No page to message.' : 'We haven’t looked for their page yet.', who ? 'We know who to ask for.' : 'We don’t have the owner’s name.', walk ? 'You can walk in.' : '', b.e ? 'We have an email.' : ''].filter(Boolean).join(' '));
  const [, st, n] = /(\d\.\d)(?: stars,? (?:from |, )?| \()(\d+)?/.exec(b.r + ' ' + b.w) || [], fresh = r.last_post ? months(r.last_post) <= 3 : /last week|week ago|this month|month ago|(October|November|December)( \d+)?|in October|three months/i.test(txt), good = +st >= 4.5 && (!n || +n >= 20), gone = /may be gone|may be closed/i.test(b.f);
  add('Open and busy', gone ? 0 : (b.c ? 10 : /Triple|one by one/.test(b.f) ? 5 : 2) + (fresh ? 5 : 0) + (good ? 5 : 0), 20, gone ? 'It may be closed.' : [b.c ? 'It’s open.' : 'Check it’s open.', fresh ? 'Something new in the last three months.' : '', good ? `${st} stars${n ? ' from ' + n : ''}.` : ''].filter(Boolean).join(' '));
  add('Worth the money', b.m >= 800 ? 15 : b.m >= 700 ? 13 : b.m >= 650 ? 11 : b.m >= 550 ? 9 : 6, 15, `They’ll likely pay $${b.m}.`);
  add('We’re ready', b.fp ? 10 : 0, 10, b.fp ? 'Their front page is made.' : 'No front page yet.');
  b.sw = W; b.sc = r.closed ? 0 : Math.max(1, W.reduce((t, w) => t + w[1], 0) - (gone ? 20 : 0)); if (r.closed) { b.c = 0; b.f = r.change || 'It looks closed.'; }
}
L.sort((a, b) => b.sc - a.sc || a.j - b.j).forEach((b, i) => { b.j = i + 1; });
wr(join(P, 'calls.json'), JSON.stringify(C, null, 1)); console.log(L.length, 'scored. Top 20:'); L.slice(0, 20).forEach(b => console.log(String(b.sc).padStart(3), b.n, '|', b.st, '|', b.sw.map(w => w[1]).join('+')));
