// Makes the spreadsheet for Sean's own towns.   node tools/team/sheet.mjs     (after gather.mjs)
// With every town in it there are 67,000 rows twice over. That takes many minutes to make and won't open on a phone, so the rest of the towns are only on the site.
import { readFileSync as rd, writeFileSync as wr, mkdtempSync, mkdirSync, cpSync, rmSync } from 'node:fs';
import { join } from 'node:path'; import { tmpdir } from 'node:os'; import { execFileSync } from 'node:child_process';
const here = import.meta.dirname, P = join(here, '../../private'), X = 'files/Wakefield-leads.xlsx', js = f => JSON.parse(rd(join(P, f), 'utf8')), who = JSON.parse(rd(join(here, 'who.json'), 'utf8')).towns;
const cols = js('cols.json'), N = cols.towns.findLastIndex(t => who[t] == 'sean') + 1, all = js('all.json'), keep = all.map((a, i) => i).filter(i => (all[i].tn || 0) < N);
if (keep.some((i, j) => i !== j)) throw new Error('Sean’s towns aren’t first in the list, so the numbers in the calls and facts would be off.');
const facts = js('facts.json').slice(0, keep.length).map(f => f.t ? { ...f, t: f.t.filter(i => i < keep.length) } : f), calls = js('calls.json'); for (const d of calls.days) d.l = d.l.filter(b => b.i < keep.length);
const T = mkdtempSync(join(tmpdir(), 'sheet-')), put = (f, o) => wr(join(T, 'private', f), JSON.stringify(o)); mkdirSync(join(T, 'private/files'), { recursive: true }); mkdirSync(join(T, 'tools'));
put('all.json', all.slice(0, keep.length)); put('facts.json', facts); put('calls.json', calls); put('towns.json', js('towns.json').slice(0, N)); put('cols.json', { ...cols, towns: cols.towns.slice(0, N) });
cpSync(join(here, '../sheet.py'), join(T, 'tools/sheet.py')); cpSync(join(P, X), join(T, 'private', X));
// The old tabs had what we'd charge each place, from before there was one price. The call list is old too. Only the towns, the patterns and the key stay.
execFileSync('python3', ['-c', `
from openpyxl import load_workbook
import sys
f, *keep = sys.argv[1:]; w = load_workbook(f)
for n in list(w.sheetnames):
    if n not in keep: del w[n]
w.save(f)`, join(T, 'private', X), 'Every town', 'Patterns', 'Key', ...cols.towns.slice(0, N)]); execFileSync('python3', [join(T, 'tools/sheet.py')], { stdio: 'inherit' }); execFileSync('python3', ['-c', `
from openpyxl import load_workbook
import sys
w = load_workbook(sys.argv[1], read_only=True)
bad = [s.title for s in w if any('$' in str(c) and str(c).strip() != '$' for r in s.iter_rows(max_row=1, values_only=True) for c in r if c)]
if bad: sys.exit('These tabs have prices in them: ' + ', '.join(bad))`, join(T, 'private', X)], { stdio: 'inherit' }); cpSync(join(T, 'private', X), join(P, X)); rmSync(T, { recursive: true, force: true });
console.log(`Spreadsheet: ${cols.towns.slice(0, N).join(', ')}. ${keep.length.toLocaleString('en-US')} businesses.`);
