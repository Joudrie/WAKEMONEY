# python3 merge.py <workshop> : brings a finished workshop's pages into tools/fronts. Run it once per workshop. "!!" means a shared file changed: port that by hand.
import subprocess as sp, sys, re, os, shutil, tempfile
w=sys.argv[1]; BASE=open(f'@W@/w/{w}/base').read().strip(); R='@R@/tools/fronts/'; W=f'@W@/w/{w}/tools/fronts/'; T=tempfile.mkdtemp(dir='@W@')
base=lambda f: sp.run(['git','-C','@R@','show',BASE+':tools/fronts/'+f],capture_output=True).stdout
# places, needs and art have one line for each business: take the lines this workshop changed or added
key=lambda l: (re.match(r"  (?:\{ slug: )?'([\w-]+)'", l) or [0,None])[1]
for f in ['places.mjs','needs.mjs','art.mjs']:
    L=lambda t: {key(l):l for l in t.split('\n') if key(l)}
    old,new=L(base(f).decode()),L(open(W+f).read()); now=open(R+f).read().split('\n'); at={key(l):i for i,l in enumerate(now) if key(l)}; n=0
    for k,l in new.items():
        if old.get(k)==l: continue
        l=l if l.rstrip().endswith(',') else l+','; n+=1
        if k in at:
            if k in old and now[at[k]].rstrip(',')!=old[k].rstrip(',') and now[at[k]].rstrip(',')!=l.rstrip(','): print('!! also changed in the repo since:',f,k)
            now[at[k]]=l
        else:
            i=max(at.values()); now[i]=now[i] if now[i].rstrip().endswith(',') else now[i]+','; now.insert(i+1,l); at[k]=i+1
    open(R+f,'w').write('\n'.join(now)); print(f,n,'lines')
    o=[l for l in open(W+f).read().split('\n') if not key(l)]; b=[l for l in base(f).decode().split('\n') if not key(l)]
    if o!=b: print('!!',f,'changed outside the entries:',[l[:160] for l in o if l not in b])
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
        if x=='kit.js': print('!! changed kit.js: port by hand')
        elif base('src/'+x):  # an existing piece: take it, or mix both changes if the repo's copy moved on too
            if open(R+'src/'+x,'rb').read()==base('src/'+x): shutil.copy(W+'src/'+x,R+'src/'+x); print('src changed',x)
            else:
                open(T+'/b','wb').write(base('src/'+x)); q=sp.run(['git','merge-file','-p',R+'src/'+x,T+'/b',W+'src/'+x],capture_output=True)
                if q.returncode==0: open(R+'src/'+x,'wb').write(q.stdout); print('src mixed',x)
                else: print('!! both changed src',x,': port by hand')
        else: shutil.copy(W+'src/'+x,R+'src/'+x); print('src again',x)
for x in os.listdir(W+'art'):
    same=lambda a,b: os.path.isdir(b) and sorted(os.listdir(a))==sorted(os.listdir(b)) and all(open(a+'/'+q,'rb').read()==open(b+'/'+q,'rb').read() for q in os.listdir(a))
    if not same(W+'art/'+x,R+'art/'+x) and (not sp.run(['git','-C','@R@','ls-tree',BASE+':tools/fronts/art/',x],capture_output=True).stdout or any(base('art/'+x+'/'+q)!=open(W+'art/'+x+'/'+q,'rb').read() for q in os.listdir(W+'art/'+x))): shutil.rmtree(R+'art/'+x,ignore_errors=True); shutil.copytree(W+'art/'+x,R+'art/'+x); print('art',x,len(os.listdir(R+'art/'+x)))
for f in ['front.css','build.mjs']:
    if open(W+f,'rb').read()!=base(f): print('!! changed',f); sp.run(['bash','-c',f"diff <(git -C @R@ show {BASE}:tools/fronts/{f}) {W}{f}"])
shutil.rmtree(T); print('kinds',add,'icons',new)
