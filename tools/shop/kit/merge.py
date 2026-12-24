# python3 merge.py <workshop> : brings a finished workshop's pages into tools/fronts. Run it once per workshop. "!!" means a shared file changed: port that by hand.
import subprocess as sp, sys, re, os, shutil, tempfile
w=sys.argv[1]; BASE=open(f'@W@/w/{w}/base').read().strip(); R='@R@/tools/fronts/'; W=f'@W@/w/{w}/tools/fronts/'; T=tempfile.mkdtemp(dir='@W@')
base=lambda f: sp.run(['git','-C','@R@','show',BASE+':tools/fronts/'+f],capture_output=True).stdout
for f in ['places.mjs','needs.mjs','art.mjs']:
    b=T+'/b'; open(b,'wb').write(base(f)); r=sp.run(['git','merge-file','--union','-p',R+f,b,W+f],capture_output=True); 
    if r.returncode<0 or r.returncode>127: raise SystemExit(f+' '+r.stderr.decode())
    open(R+f,'wb').write(r.stdout)
m=open(R+'src/main.js').read(); o=open(W+'src/main.js').read(); add=[x for x in re.findall(r"(\w+): \(\) => import\('\./\1\.js'\)",o) if f"import('./{x}.js')" not in m]
if add: m=re.sub(r"(const KIND = \{.*?)( \}, \$ = )",lambda q:q[1]+''.join(f", {x}: () => import('./{x}.js')" for x in add)+q[2],m,count=1); open(R+'src/main.js','w').write(m)
strip=lambda s: re.sub(r"const KIND = \{.*?\}, \$ = ",'',s)
if strip(o)!=strip(base('src/main.js').decode()): print('!! main.js changed beyond KIND'); print([l[:200] for l in strip(o).split('\n') if l not in strip(base('src/main.js').decode()).split('\n')])
i=open(R+'icons.mjs').read(); j=open(W+'icons.mjs').read(); L=lambda s: dict(re.findall(r"^  '?([\w-]+)'?: ('<.*'),?$",s,re.M)); a,b=L(i),L(j); new=[k for k in b if k not in a]
for k in new: i=i.replace('export const LINE = {\n',f"export const LINE = {{\n  '{k}': {b[k]},\n",1)
G=lambda s: dict(re.findall(r"^  '?([\w-]+)'?: (\['.*\]),?$",s,re.M)); c,d=G(i),G(j); more=[k for k in d if k not in c]; new+=more
for k in more: i=i.replace('export const LOGO = {\n',f"export const LOGO = {{\n  '{k}': {d[k]},\n",1)
open(R+'icons.mjs','w').write(i)
for x in os.listdir(W+'src'):
    if not os.path.exists(R+'src/'+x): shutil.copy(W+'src/'+x,R+'src/'+x); print('src',x)
    elif x!='main.js' and open(W+'src/'+x,'rb').read()!=base('src/'+x):
        if base('src/'+x): print('!! changed shared src',x)
        else: shutil.copy(W+'src/'+x,R+'src/'+x); print('src again',x)
for x in os.listdir(W+'art'):
    if not sp.run(['git','-C','@R@','ls-tree',BASE+':tools/fronts/art/',x],capture_output=True).stdout: shutil.rmtree(R+'art/'+x,ignore_errors=True); shutil.copytree(W+'art/'+x,R+'art/'+x); print('art',x,len(os.listdir(R+'art/'+x)))
for f in ['front.css','build.mjs']:
    if open(W+f,'rb').read()!=base(f): print('!! changed',f); sp.run(['bash','-c',f"diff <(git -C @R@ show {BASE}:tools/fronts/{f}) {W}{f}"])
shutil.rmtree(T); print('kinds',add,'icons',new)
