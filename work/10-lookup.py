#!/usr/bin/env python3
"""The best 40 of a town, for looking up by hand.
  python3 work/10-lookup.py give <slug> [40]    writes ~/leads/in/<slug>-1.json and -2.json (20 each) for the agents
  python3 work/10-lookup.py take <slug>         checks ~/leads/out/<slug>-*.json and writes work/towns2/<slug>/fixes.json
  python3 work/10-lookup.py again <slug>       writes ~/leads/in/<slug>-b1.json, the ones that passed. take --again <slug> checks them
  python3 work/10-lookup.py readme              rewrites the table in work/towns2/README.md
IDs are the town's code and the place's number in town.json (first one is 1), the same as the spreadsheet makes. Codes are in work/towns2/towns.json."""
import datetime,json,re,sys,os,subprocess,collections
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'; W=R+'work/towns2/'; H=os.path.expanduser('~/leads/'); J=lambda f:json.load(open(f)); CO=['Restaurant']
CODE={'winchester':'Wnc','burlington':'Bur','andover':'And','north-andover':'NAn','methuen':'Met','dracut':'Dra','billerica':'Bil','waltham':'Wal','lexington':'Lex','tewksbury':'Tew'}
code=lambda s:CODE.get(s) or J(W+s+'/town.json')['town'].replace(' ','')[:3]; good=lambda x:bool(x['open'] in('yes','probably') and x['website_state'] not in('fine','ask') and not x['skip'] and x['phone'] and x["phone_ok"]!="no")
def rows(s):
    d=J(W+s+'/town.json'); c=code(s); return d,[(f'{c}-{i+1}',a,f) for i,(a,f) in enumerate(zip(d['all'],d['facts']))]
AGAIN='--again' in sys.argv; sys.argv=[a for a in sys.argv if a!='--again']; cmd=sys.argv[1]
if cmd=='give':
    s=sys.argv[2]; n=int((sys.argv[3:] or [40])[0]); d,L=rows(s); X={x['id'] for x in J(W+s+'/fixes.json')} if os.path.exists(W+s+'/fixes.json') else set()
    K=J(R+'private/cols.json')['cols'][0]['o']; L=sorted([x for x in L if not x[1]['S'].get('no') and x[0] not in X],key=lambda x:x[1]['S']['o'])[:n]; O=[]
    for i,a,f in L: O.append({k:v for k,v in {'ID':i,'Business':a['n'],'Town':a.get('ct') or d['town'],'Type':K[a['S']['v'][0]],'Score':a['S']['t'],'Address':a['a'],'Phone':a['p'],'Website on record':a['u'],'Their page':a['S'].get('fb'),'What we found':a['w'],'Email':a['e']}.items() if v})
    json.dump(O,open(H+f'in/{s}.json','w')); subprocess.run([sys.executable,'-I',H+'probe.py',H+f'in/{s}.json',H+f'in/{s}-probe.json'],check=True); P=J(H+f'in/{s}-probe.json')
    if os.path.exists(H+f"listings-{d['town'].lower().replace(' ','-')}.json"): subprocess.run([sys.executable,'-I',H+'listings.py',d['town'],H+f'in/{s}.json'],check=True); O=J(H+f'in/{s}.json')
    for k in range(0,len(O),20): json.dump([{**b,**({'probe':P[b['ID']]} if b['ID'] in P else {})} for b in O[k:k+20]],open(H+f'in/{s}-{k//20+1}.json','w'),indent=1,ensure_ascii=False)
    print(s,len(O),'to look up, scores',O[0]['Score'],'to',O[-1]['Score'])
if cmd=='again':   # the ones that passed, for a second look by somebody new
    s=sys.argv[2]; X={x['id']:x for x in J(W+s+'/fixes.json')}; B={b['ID']:b for b in J(H+f'in/{s}.json')}; P=J(H+f'in/{s}-probe.json')
    O=[{**B[i],**({'probe':P[i]} if i in P else {}),'first look':{k:v for k,v in x.items() if v and k not in('id','name','looks')}} for i,x in X.items() if good(x) and x.get('looks')!=2 and i in B]
    for k in range(0,len(O),20): json.dump(O[k:k+20],open(H+f'in/{s}-b{k//20+1}.json','w'),indent=1,ensure_ascii=False)
    print(s,len(O),'for a second look')
if cmd=='take':
    import glob
    s=sys.argv[2]; N={i:a for i,a,_ in rows(s)[1]}; F=W+s+'/fixes.json'; X={x['id']:x for x in J(F)} if os.path.exists(F) else {}; bad=[]
    OK=dict(open={'yes','probably','unsure','no','moved'},site={'none','page','down','old','fine','uc','ask'},phone_ok={'site','listed','no'})
    PERS=re.compile(r'\b(home address|lives at|passed away|died|obituar|divorc|cancer|illness|arrest|lawsuit|bankrupt|foreclos|husband|wife)|[\w.+-]+@(gmail|yahoo|hotmail|aol|comcast|verizon|outlook|icloud|msn)\.\w+',re.I)
    for f in sorted(glob.glob(H+f'out/{s}-'+('b' if AGAIN else '')+'[0-9].json')):
        for x in J(f):
            i=x.get('id'); e=[f'{k}={x.get(k)}' for k,v in OK.items() if x.get(k) not in v]
            if i not in N: bad.append(f'{i} not in the town'); continue
            src=x.get('source') or []; src=[u for u in ([src] if isinstance(src,str) else src) if str(u).startswith('http')]; p=re.sub(r'\D','',x.get('phone') or ''); p=p[1:] if len(p)==11 and p[0]=='1' else p
            if not src and x.get('open')!='unsure': e.append('no source')
            if p and len(p)!=10: e.append('phone '+p); p=''
            t=json.dumps({k:v for k,v in x.items() if k!='source'})
            if re.search('attorney|legal',N[i]['t']+N[i]['n'],re.I) or re.search(r'\blaw|esq',N[i]['n'],re.I): t=re.sub('divorc|bankrupt|foreclos|lawsuit|arrest','',t,flags=re.I)   # a lawyer's line of work, not their life
            if 'funeral' in N[i]['n'].lower(): t=re.sub('obituar','',t,flags=re.I)
            if PERS.search(t): e.append('personal: '+PERS.search(t)[0])
            if e: bad.append(f"{i} {N[i]['n']}: "+', '.join(e))
            if any('=' in y or y.startswith('personal') for y in e): continue
            o=X.get(i) or {}
            if o.get('looks')==2 and not AGAIN: continue
            ok=x['open'] in('yes','probably') and x['site'] not in('fine','ask') and x['phone_ok']!='no'
            src=list(dict.fromkeys(src+o.get('source',[])))
            for k in('ask_for','stars','page','hours'): x[k]=x.get(k) or o.get(k) or ''
            X[i]=dict(id=i,name=N[i]['n'],open=x['open'],why=x.get('why',''),phone=f'({p[:3]}) {p[3:6]}-{p[6:]}' if p else '',phone_ok=x['phone_ok'],website=x.get('website') or '',website_state=x['site'],note=x.get('note') or '',skip=x.get('skip') or '',ask_for=x.get('ask_for') or '',stars=x.get('stars') or '',page=x.get('page') or '',source=src[:8],date=x.get('date') or str(datetime.date.today()),wrong=(x.get('wrong') or '') if ok else '',offer=(x.get('offer') or '') if ok else '',hours=x.get('hours') or '',looks=2 if AGAIN else 1)
    L=sorted(X.values(),key=lambda x:int(x['id'].split('-')[1])); json.dump(L,open(F,'w'),indent=1,ensure_ascii=False); C=collections.Counter
    print(s,len(L),'looked up,',sum(map(good,L)),'ready to call',dict(C(x['open'] for x in L)),dict(C(x['website_state'] for x in L)),*bad,sep='\n  ')
if cmd in('take','readme'):
    T=J(W+'towns.json'); names={}
    for s in os.listdir(W):
        if os.path.exists(W+s+'/town.json'): names[J(W+s+'/town.json')['town']]=s
    order=['Winchester','Burlington','Andover','North Andover','Methuen','Dracut','Billerica','Waltham','Lexington','Tewksbury']
    for t in T: t['dir']=names.get(t['n'],''); t['code']=code(t['dir']) if t['dir'] else ''
    T.sort(key=lambda t:order.index(t['n'])); json.dump(T,open(W+'towns.json','w'),indent=1); O=[]; tot=[0]*5; best=[]
    for n in order:
        s=names.get(n)
        if not s: O.append(f'| {n} | not yet | | | | |'); continue
        L=rows(s)[1]; F=W+s+'/fixes.json'; X={x['id']:x for x in J(F)} if os.path.exists(F) else {}; g=[x for x in L if x[1]['S']['t']>=70]; r=sorted([x for x in L if x[0] in X and good(X[x[0]])],key=lambda x:(X[x[0]]['open']!='yes',x[1]['S']['o'])); v=[len(L),len(g),len(X),len(r),sum(X[x[0]].get('looks')==2 for x in r)]; tot=[a+b for a,b in zip(tot,v)]
        O.append(f'| {n}{" with Nahant" if n=="Swampscott" else ""} | '+' | '.join(f'{x:,}' for x in v)+' |'); best.append(f'**{n}:** '+('; '.join(f"{a['n']}{', '+a['ct'] if n=='Small towns' and a.get('ct') else ''}, {X[i]['phone']}" for i,a,_ in r[:5]) if r else 'not looked up yet'))
    open(W+'README.md','w').write('''# Ten more towns

Winchester, Burlington, Andover, North Andover, Methuen, Dracut, Billerica, Waltham, Lexington and Tewksbury, all in Massachusetts.

Each town has its own folder. `town.json` is every place, scored. `fixes.json` is what we found when we looked up the best ones one by one. `towns.json` is each town's busy streets and the letters its IDs start with.

Green is 70% or more. "Ready to call" means open, no good website, and the phone checked out. "Second look" is how many of those a second person tried to prove wrong and couldn't.

| Town | Places | Green | Looked up | Ready to call | Second look |
|---|---|---|---|---|---|
'''+'\n'.join(O)+f'\n| **All** | '+' | '.join(f'**{x:,}**' for x in tot)+' |\n\n## The five best in each town\n\nBest first, only from the ones we looked up.\n\n'+'\n\n'.join(best)+'''

## To put these on the site

1. Add the lines of `towns.json` to the end of the towns list, in this order, so no ID changes. The IDs use the `code` in each line, because Winchester and North Andover would clash with other towns.
2. For each one: `node tools/columns.mjs add work/towns2/<dir>/town.json`. It scores them again.
3. In `fixes.json`, `website_state` is what chat 2 calls `site`: none, page (only a Facebook or booking page), down, old, fine, uc (being built), ask (could not open it). `looks` is 2 when it had a second look.

Addresses that only come from loan or nonprofit records are left out, because they are often somebody's house. So are personal emails.
''')
