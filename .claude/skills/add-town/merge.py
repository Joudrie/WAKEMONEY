#!/usr/bin/env python3
"""Joins what the lookup agents handed in, checks it, and keeps it in work/leads/fixes.json. Run it from the repo.
  python3 -I .claude/skills/add-town/merge.py <list of businesses.json> <hand-in.json> [more hand-ins, newest last]
The list is what the agents were given (ID, Business, Phone...), so every entry can be tied to a name. A later hand-in wins over an earlier one, but keeps its sources.
Add --again for the second look: only names with two looks go on a day of the call plan."""
import json,re,sys,os,collections,datetime
AGAIN='--again' in sys.argv; sys.argv=[a for a in sys.argv if a!='--again']
OUT='work/leads/fixes.json'; N={}
for f in sys.argv[1].split(','):
    for d in json.load(open(os.path.expanduser(f))): N[d['ID']]=d
X={x['id']:x for x in json.load(open(OUT))} if os.path.exists(OUT) else {}
OK=dict(open={'yes','probably','unsure','no','moved'},site={'none','page','down','old','fine','uc','ask'},phone_ok={'site','listed','no'}); bad=[]
KEEP=['id','name','open','why','site','phone','phone_ok','website','ask_for','stars','page','note','skip','wrong','offer','hours','source','date','looks']
STREET=re.compile(r'\b(home address|lives at|passed away|died|obituar|divorc|cancer|illness|arrest|lawsuit|bankrupt|foreclos)',re.I); MAIL=re.compile(r'[\w.+-]+@(gmail|yahoo|hotmail|aol|comcast|verizon|outlook|icloud|msn)\.\w+',re.I)
for f in sys.argv[2:]:
    for x in json.load(open(f)):
        i=x.get('id'); e=[]
        if i not in N: bad.append(f'{f}: {i} is not on the list'); continue
        for k,v in OK.items():
            if x.get(k) not in v: e.append(f'{k}={x.get(k)!r}')
        s=x.get('source') or []; s=[s] if isinstance(s,str) else s; s=[u for u in s if str(u).startswith('http')]
        if not s and x.get('open') in('yes','no','moved'): e.append('no source')
        p=re.sub(r'\D','',x.get('phone') or ''); p=p[1:] if len(p)==11 and p[0]=='1' else p
        if p and len(p)!=10: e.append('phone '+x['phone'])
        t=' '.join(str(x.get(k) or '') for k in('note','why','wrong','offer','ask_for'))
        if STREET.search(t): e.append('personal? '+STREET.search(t)[0])
        if MAIL.search(json.dumps(x)): e.append('personal email')
        if e: bad.append(f"{f}: {i} {N[i]['Business']}: "+', '.join(e))
        if any('=' in y for y in e): continue
        x['phone']=f'({p[:3]}) {p[3:6]}-{p[6:]}' if len(p)==10 else ''; o=X.get(i); x['name']=N[i]['Business']; x['date']=x.get('date') or str(datetime.date.today())
        x['looks']=max(2 if AGAIN else 1,(o or {}).get('looks',0))
        if o: s=list(dict.fromkeys(s+[u for u in o.get('source',[])]))
        for k in('ask_for','stars','page','hours','wrong','offer'): x[k]=x.get(k) or (o or {}).get(k) or ''
        if x['open'] not in('yes','probably') or x['site'] in('fine','ask') or x['phone_ok']=='no': x['wrong']=x['offer']=''   # nothing to say to somebody we don't call
        x['source']=s[:8]; X[i]={k:x.get(k,'') for k in KEEP}
L=sorted(X.values(),key=lambda x:(x['id'].split('-')[0],int(x['id'].split('-')[1]))); os.makedirs('work/leads',exist_ok=True)
NA=set(json.load(open('work/leads/no-address.json'))) if os.path.exists('work/leads/no-address.json') else set()
for x in L:   # a home daycare's license page has the person's name in its address and their street on it, so we link the town's list instead
    if re.search('home daycare',x['note'],re.I) and x['id'] not in NA: bad.append(f"{x['id']} {x['name']}: a home daycare, add it to work/leads/no-address.json")
    if x['id'] in NA: x['source']=list(dict.fromkeys(re.sub(r'(childcarecenter\.us)/provider_detail/.*[-_]((?:north[-_])?[a-z]+)[-_]ma$',r'\1/massachusetts_homecare/\2_ma_city',u) for u in x['source']))
json.dump(L,open(OUT,'w'),indent=1,ensure_ascii=False); C=collections.Counter
print(len(L),'in',OUT,dict(C(x['open'] for x in L)),dict(C(x['site'] for x in L)),dict(C(x['phone_ok'] for x in L)))
good=[x for x in L if x['open'] in('yes','probably') and x['site']not in('fine','ask') and not x['skip'] and x['phone'] and x['phone_ok']!='no']; print(len(good),'are ready to call:',dict(C(x['id'].split('-')[0] for x in good)))
if bad: print('LOOK AT THESE:\n  '+'\n  '.join(bad))
