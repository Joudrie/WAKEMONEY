# Puts every column and score into private/files/Wakefield-leads.xlsx. Run after tools/columns.mjs.  python3 tools/sheet.py
import json, os, shutil, subprocess, tempfile
from openpyxl import load_workbook
from openpyxl.formatting.rule import CellIsRule
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter as L
from openpyxl.worksheet.datavalidation import DataValidation
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'private'); J = lambda f: json.load(open(os.path.join(P, f)))
A, C, K, X = J('all.json'), J('cols.json'), J('calls.json'), os.path.join(P, 'files', 'Wakefield-leads.xlsx')
O = {c['k']: (i, c['o']) for i, c in enumerate(C['cols'])}; v = lambda b, k: O[k][1][b['S']['v'][O[k][0]]]
S = sorted(A, key=lambda b: b['S']['o']); D = [b for d in K['days'] for b in d['l']]; lead = {b['i']: b for b in D}; at = {id(b): i for i, b in enumerate(A)}
safe = lambda x: "'" + x if isinstance(x, str) and x[:1] in tuple('=+-@') else x
ten = lambda t: int(t / 10 + .5) / 10
W = load_workbook(X); SRC = {}   # where each one was found is only kept in the spreadsheet, so carry it over
if 'Every business' in W:
    q = W['Every business']; h = [c.value for c in q[1]]
    if 'Found in' in h: SRC = {(x[h.index('Business')], x[h.index('Address')]): x[h.index('Found in')] for x in q.iter_rows(min_row=2, values_only=True)}
COLS = [('#', 6, lambda b: b['S']['o']), ('Business', 36, lambda b: b['n']), ('Score', 8, lambda b: ten(b['S']['t'])), ('Type', 32, lambda b: v(b, 'kind')), ('Website', 25, lambda b: v(b, 'web')), ('Locations', 21, lambda b: v(b, 'loc')), ('Size', 19, lambda b: v(b, 'size')), ('One new customer is worth', 14, lambda b: v(b, 'worth')), ('Money they have', 11, lambda b: v(b, 'money')), ('How they’d pay', 15, lambda b: v(b, 'pay')), ('Open?', 14, lambda b: v(b, 'open')), ('How customers come', 20, lambda b: v(b, 'come')), ('How people find them', 18, lambda b: v(b, 'find')), ('Street', 13, lambda b: v(b, 'street')), ('Years open', 13, lambda b: v(b, 'age')),
  ('Their answer', 18, lambda b: None), ('Why not', 20, lambda b: None), ('Reviews', 11, lambda b: b['S'].get('rv')), ('Best time', 28, lambda b: C['time'][b['S']['v'][0]] or None), ('Phone', 16, lambda b: b['p']), ('Email', 30, lambda b: b['e']), ('Their page', 34, lambda b: b['S'].get('fb')), ('Website on record', 34, lambda b: b['u']), ('Address', 28, lambda b: b['a']), ('What we found', 60, lambda b: b['w']), ('Why it’s 0%', 24, lambda b: b['S'].get('no')), ('Things we know, of 10', 11, lambda b: b['S']['k']), ('Size is', 9, lambda b: 'Record' if b['S']['g'] & 1 else 'Guess'), ('Money is', 9, lambda b: 'Record' if b['S']['g'] & 2 else 'Guess'), ('Front page', 40, lambda b: lead.get(at[id(b)], {}).get('fp'))] + [('Checked by hand', 26, lambda b: b['k']), ('Found in', 34, lambda b: SRC.get((safe(b['n']), safe(b['a']) or None)))] + [(n + ', of ' + str(of), 11, lambda b, i=i: b['S']['pt'][i]) for i, (n, of) in enumerate(C['pts'])]
head, body, gray = PatternFill('solid', fgColor='1F2937'), Font(name='Arial', size=10), Font(name='Arial', size=10, color='6B7280')
for t in ('Every business', 'Patterns'):
    if t in W: del W[t]
s = W.create_sheet('Every business', 0); names = [c[0] for c in COLS]; col = {n: L(i + 1) for i, n in enumerate(names)}; s.append(names)
for b in S: s.append([safe(f(b)) or None if not isinstance(f(b), (int, float)) else f(b) for _, _, f in COLS])
def heads(s, widths):
    for i, w in enumerate(widths, 1): c = s.cell(1, i); c.font = Font(bold=True, color='FFFFFF', name='Arial', size=10); c.fill = head; c.alignment = Alignment(vertical='center', wrap_text=True); s.column_dimensions[L(i)].width = w
    s.row_dimensions[1].height = 42
heads(s, [c[1] for c in COLS]); g = {n: names.index(n) for n in names}
for r, b in zip(s.iter_rows(min_row=2), S):
    for c in r: c.font = body
    r[1].font = Font(name='Arial', size=10, bold=True); r[2].number_format = '0%'
    if not b['S']['g'] & 1: r[g['Size']].font = gray
    if not b['S']['g'] & 2: r[g['Money they have']].font = gray
n = len(S) + 1; s.freeze_panes = 'C2'; s.auto_filter.ref = f'A1:{L(len(COLS))}{n}'; R = f'C2:C{n}'
for op, f, k in (('greaterThanOrEqual', ['0.7'], 'B7E1C0'), ('between', ['0.5', '0.69'], 'FCE8A6'), ('between', ['0.01', '0.49'], 'F4B9B3'), ('equal', ['0'], 'D9D9D9')): s.conditional_formatting.add(R, CellIsRule(operator=op, formula=f, fill=PatternFill('solid', bgColor=k)))
YES, NO = ['Meeting in person', 'Call booked', 'Wants a sample', 'Sold'], ['Not interested']
for name, opts in (('Their answer', ['No answer', 'Left a voicemail', 'Sent a message', 'Call back'] + YES + NO + ['Closed or wrong']), ('Why not', ['Too expensive', 'Has somebody already', 'Happy with Facebook', 'Bad time', 'Doesn’t want one'])):
    d = DataValidation(type='list', formula1='"' + ','.join(opts) + '"', allow_blank=True); s.add_data_validation(d); d.add(f'{col[name]}2:{col[name]}{n}')
# Counts itself, so it changes as answers go in.
p = W.create_sheet('Patterns', 1); q = lambda name: f"'Every business'!${col[name]}$2:${col[name]}${n}"
p.append(['Look at', 'Group', 'How many', 'Green, 70% and up', 'Average score', 'No good website', 'Said yes', 'Said no', 'Yes out of answers']); r = 1
for name, k in (('Type', 'kind'), ('Website', 'web'), ('Locations', 'loc'), ('Size', 'size'), ('One new customer is worth', 'worth'), ('Money they have', 'money'), ('How they’d pay', 'pay'), ('Open?', 'open'), ('How customers come', 'come'), ('How people find them', 'find'), ('Street', 'street'), ('Years open', 'age')):
    for o in O[k][1]:
        r += 1; m = f'{q(name)},$B{r}'; p.append([name, o, f'=COUNTIFS({m})', f'=COUNTIFS({m},{q("Score")},">=0.7")', f'=IFERROR(AVERAGEIFS({q("Score")},{m},{q("Score")},">0"),"")', f'=IFERROR(1-COUNTIFS({m},{q("Website")},"Good",{q("Score")},">0")/COUNTIFS({m},{q("Score")},">0"),"")', '=' + '+'.join(f'COUNTIFS({m},{q("Their answer")},"{y}")' for y in YES), f'=COUNTIFS({m},{q("Their answer")},"{NO[0]}")', f'=IF(G{r}+H{r}=0,"",G{r}/(G{r}+H{r}))'])
heads(p, [25, 34, 11, 11, 11, 11, 10, 10, 12]); p.freeze_panes = 'C2'; p.auto_filter.ref = f'A1:I{r}'
for x in p.iter_rows(min_row=2):
    for c in x: c.font = body
    for i in (4, 5, 8): x[i].number_format = '0%'
if 'Call list' in W:
    j = {b['n']: b['j'] for b in D}; c = W['Call list']; h = [x.value for x in c[1]]
    for x in c.iter_rows(min_row=2):
        if x[h.index('Business')].value in j: x[h.index('Rank')].value = j[x[h.index('Business')].value]
if 'Key' in W:
    c = W['Key']; KEY = [('Score', 'How well they fit, out of 100, rounded because it’s an estimate. Green is 70% and up. It is not the odds that they buy. 0% is closed, a chain, listed twice or not a business.'), ('Gray text', 'A guess by type. Black size and money come from 2020 and 2021 federal loan records.'), ('$', 'New customer: $ is under $100 to them, $$ is $100 to $500, $$$ is more. Money: $ is probably not a lot, $$$ is probably plenty.'), ('Patterns', 'Counts itself. Fill in “Their answer” and “Why not” on the first sheet and it changes.')]
    old = {k for k, _ in KEY}
    for i in range(c.max_row, 0, -1):
        if c.cell(i, 1).value in old or str(c.cell(i, 1).value).startswith(('Tier ', 'CHECK')): c.delete_rows(i)
        elif c.cell(i, 1).value == 'Note': c.cell(i, 2).value = '"None found" means none in our records. The “Checked by hand” column shows which ones were searched for by name. Call before you go'
    c.insert_rows(1, len(KEY))
    for i, (a, t) in enumerate(KEY, 1): c.cell(i, 1, a).font = Font(bold=True, name='Arial', size=10); c.cell(i, 2, t).font = body; c.cell(i, 2).alignment = Alignment(wrap_text=True, vertical='top')
W.active = 0
for x in W: x.sheet_view.tabSelected = x.title == 'Every business'
W.save(X)
# Phones show formulas as blank unless the answers are saved in the file, so let LibreOffice work them out once.
if shutil.which('soffice'):
    with tempfile.TemporaryDirectory() as t: subprocess.run(['soffice', '--headless', f'-env:UserInstallation=file://{t}/u', '--convert-to', 'xlsx:Calc MS Excel 2007 XML', '--outdir', t, X], check=True, capture_output=True, timeout=110); shutil.copyfile(os.path.join(t, os.path.basename(X)), X)
print(len(S), 'businesses,', len(COLS), 'columns,', r - 1, 'pattern rows')
