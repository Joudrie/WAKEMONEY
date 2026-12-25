# python3 add.py <workshop> <slug> [<slug> …] : brings single finished pages from a workshop into tools/fronts, one line each. Safe to run again after a fix: it swaps the old line for the new one.
import re, sys, os, shutil, subprocess as sp, json
w, slugs = sys.argv[1], sys.argv[2:]; R = '@R@/tools/fronts/'; W = f'@W@/w/{w}/tools/fronts/'; rd = lambda f: open(f, encoding='utf8').read()
def wr(f, s): open(f, 'w', encoding='utf8').write(s)
def line(txt, pat, f, s):
    L = [l for l in txt.split('\n') if re.match(pat, l)]
    if len(L) != 1: raise SystemExit(f'{f}: {len(L)} lines for {s}, wanted 1')
    return L[0].rstrip().rstrip(',') + ','
for s in slugs:
    q = re.escape(s); kind = None
    for f, pat, end in [('places.mjs', rf"^\s*\{{.{{0,60}}?slug: '{q}',", '].map('), ('needs.mjs', rf"^\s*'{q}': ", '};'), ('art.mjs', rf"^\s*'{q}': ", '};')]:
        new, have = line(rd(W + f), pat, f, s), rd(R + f); L = have.split('\n'); at = [i for i, l in enumerate(L) if re.match(pat, l)]
        if at: L[at[0]] = new
        else:
            i = max(i for i, l in enumerate(L) if l.startswith(end)); j = i - 1
            while not L[j].strip(): j -= 1
            if not L[j].rstrip().endswith(','): L[j] = L[j].rstrip() + ','
            L.insert(i, new)
        wr(R + f, '\n'.join(L))
        if f == 'places.mjs': kind = re.search(r"kind: '(\w+)'", new)[1]
    todo, done = [kind], set()
    while todo:  # the piece and any new helper file it brings along
        x = todo.pop(); done.add(x); old = sp.run(['git', '-C', '@R@', 'cat-file', '-e', open(f'@W@/w/{w}/base').read().strip() + f':tools/fronts/src/{x}.js'], capture_output=True).returncode == 0
        if old: continue
        shutil.copy(f'{W}src/{x}.js', f'{R}src/{x}.js'); todo += [y for y in re.findall(r"from '\./(\w+)\.js'", rd(f'{W}src/{x}.js')) if y not in done]
    m = rd(R + 'src/main.js')
    if f"import('./{kind}.js')" not in m: wr(R + 'src/main.js', re.sub(r"(const KIND = \{.*?)( \}, \$ = )", lambda g: g[1] + f", {kind}: () => import('./{kind}.js')" + g[2], m, count=1))
    if os.path.isdir(f'{W}art/{s}'): shutil.rmtree(f'{R}art/{s}', ignore_errors=True); shutil.copytree(f'{W}art/{s}', f'{R}art/{s}')
    print('in', s, kind)
i, o = rd(R + 'icons.mjs'), rd(W + 'icons.mjs')
for head, pat in [('export const LINE = {\n', r"^  '?([\w-]+)'?: ('<.*'),?$"), ('export const LOGO = {\n', r"^  '?([\w-]+)'?: (\['.*\]),?$")]:
    a, b = dict(re.findall(pat, i, re.M)), dict(re.findall(pat, o, re.M))
    for k in [k for k in b if k not in a]: i = i.replace(head, f"{head}  '{k}': {b[k]},\n", 1); print('icon', k)
wr(R + 'icons.mjs', i); base = open(f'@W@/w/{w}/base').read().strip()
for f in ['front.css', 'build.mjs', 'src/kit.js', 'src/own.js', 'src/hair.js']:
    if open(W + f, 'rb').read() != sp.run(['git', '-C', '@R@', 'show', base + ':tools/fronts/' + f], capture_output=True).stdout: print('!! shared file changed in the workshop, port it by hand:', f)
strip = lambda s: re.sub(r"const KIND = \{.*?\}, \$ = ", '', s)
if strip(rd(W + 'src/main.js')) != strip(sp.run(['git', '-C', '@R@', 'show', base + ':tools/fronts/src/main.js'], capture_output=True, text=True).stdout): print('!! main.js changed beyond the KIND list')
