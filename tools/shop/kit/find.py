# python3 find.py "love joy nails" [saugus]   finds a business in our lists: its ID, phone, address, website and score, and whether it already has a front page
import json,sys,re,difflib
R='@R@/'; J=lambda f: json.load(open(R+'private/'+f+'.json')); A=J('all'); T=[t['n'] for t in J('towns')]
n=lambda s: ' '.join(re.sub(r"[’'.]",'',s.lower().replace('&',' and ')).replace('-',' ').split()); q=n(sys.argv[1]); town=' '.join(sys.argv[2:]).lower(); tn=lambda a: a.get('tn') or 0
B={c['i']:c for d in J('calls')['days'] for c in d['l']}; k=[0]*len(T)
for g,a in enumerate(A): k[tn(a)]+=1; a['ID']=f"{T[tn(a)].replace(' ','')[:3]}-{k[tn(a)]}"; a['g']=g
def sc(a): m=n(a['n']); W=[w for w in q.split() if len(w)>2 and w!='and']; return difflib.SequenceMatcher(None,q,m).ratio()+(q==m)+(sum(w in m.split() for w in W)/max(1,len(W)))
L=sorted((a for a in A if not town or T[tn(a)].lower()==town),key=sc,reverse=True); L=[a for a in L if sc(a)>1.1][:3]
print('Most likely first. If none is right, it is not on our lists: gather it fresh. The website can be an old address that strangers took over: look with curl -sL before you open or link it.' if L else 'Not on our lists. Gather it fresh with FACTS.md.')
for a in L: b=B.get(a['g'],{}); s=a.get('S',{}); print(json.dumps({'ID':a['ID'],'i':a['g'],'card':b.get('id','none'),'name':a['n'],'town':T[tn(a)],'color':a['c'],'score':s.get('t'),'phone':a['p'],'address':a['a'],'website':a['u'],'what we found':a['w'],'checked':a['k'],'facebook':s.get('fb',''),'front page':b.get('fp','none yet')},ensure_ascii=False,indent=1))
