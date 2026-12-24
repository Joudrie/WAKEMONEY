#!/usr/bin/env python3
"""The best 40 of a town, for looking up by hand.
  python3 work/6-lookup.py give <slug> [40]    writes ~/leads/in/<slug>-1.json and -2.json (20 each) for the agents
  python3 work/6-lookup.py take <slug>         checks ~/leads/out/<slug>-*.json and writes work/towns/<slug>/fixes.json
  python3 work/6-lookup.py second <hand-in.json> [...]   puts second looks over the first ones: looks becomes 2, plus wrong, offer and hours for the call
  python3 work/6-lookup.py readme              rewrites the table in work/towns/README.md
IDs are the town's code and the place's number in town.json (first one is 1), the same as the spreadsheet makes. Codes are in work/towns/towns.json."""
import json,re,sys,os,subprocess,collections
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'; W=R+'work/towns/'; H=os.path.expanduser('~/leads/'); J=lambda f:json.load(open(f)); CO=['Restaurant']
CODE={'lynn':'Lnn','salem-nh':'SNH','salisbury':'Slb','small':'Sml'}   # these would clash with Lynnfield and Salem
code=lambda s:CODE.get(s) or J(W+s+'/town.json')['town'].replace(' ','')[:3]; good=lambda x:bool(x['open'] in('yes','probably') and x['website_state'] not in('fine','ask') and not x['skip'] and x['phone'] and x["phone_ok"]!="no")
def rows(s):
    d=J(W+s+'/town.json'); c=code(s); return d,[(f'{c}-{i+1}',a,f) for i,(a,f) in enumerate(zip(d['all'],d['facts']))]
cmd=sys.argv[1]
if cmd=='give':
    s=sys.argv[2]; n=int((sys.argv[3:] or [40])[0]); d,L=rows(s); X={x['id'] for x in J(W+s+'/fixes.json')} if os.path.exists(W+s+'/fixes.json') else set()
    K=J(R+'private/cols.json')['cols'][0]['o']; L=sorted([x for x in L if not x[1]['S'].get('no') and x[0] not in X],key=lambda x:x[1]['S']['o'])[:n]; O=[]
    for i,a,f in L: O.append({k:v for k,v in {'ID':i,'Business':a['n'],'Town':a.get('ct') or d['town'],'Type':K[a['S']['v'][0]],'Score':a['S']['t'],'Address':a['a'],'Phone':a['p'],'Website on record':a['u'],'Their page':a['S'].get('fb'),'What we found':a['w'],'Email':a['e']}.items() if v})
    json.dump(O,open(H+f'in/{s}.json','w')); subprocess.run([sys.executable,'-I',H+'probe.py',H+f'in/{s}.json',H+f'in/{s}-probe.json'],check=True); P=J(H+f'in/{s}-probe.json')
    for k in range(0,len(O),20): json.dump([{**b,**({'probe':P[b['ID']]} if b['ID'] in P else {})} for b in O[k:k+20]],open(H+f'in/{s}-{k//20+1}.json','w'),indent=1,ensure_ascii=False)
    print(s,len(O),'to look up, scores',O[0]['Score'],'to',O[-1]['Score'])
if cmd=='take':
    import glob
    s=sys.argv[2]; N={i:a for i,a,_ in rows(s)[1]}; F=W+s+'/fixes.json'; X={x['id']:x for x in J(F)} if os.path.exists(F) else {}; bad=[]
    OK=dict(open={'yes','probably','unsure','no','moved'},site={'none','page','down','old','fine','uc','ask'},phone_ok={'site','listed','no'})
    PERS=re.compile(r'\b(home address|lives at|passed away|died|obituar|divorc|cancer|illness|arrest|lawsuit|bankrupt|foreclos)|[\w.+-]+@(gmail|yahoo|hotmail|aol|comcast|verizon|outlook|icloud|msn)\.\w+',re.I)
    for f in sorted(glob.glob(H+f'out/{s}-[0-9].json')):
        for x in J(f):
            i=x.get('id'); e=[f'{k}={x.get(k)}' for k,v in OK.items() if x.get(k) not in v]
            if i not in N: bad.append(f'{i} not in the town'); continue
            src=x.get('source') or []; src=[u for u in ([src] if isinstance(src,str) else src) if str(u).startswith('http')]; p=re.sub(r'\D','',x.get('phone') or ''); p=p[1:] if len(p)==11 and p[0]=='1' else p
            if not src and x.get('open')!='unsure': e.append('no source')
            if p and len(p)!=10: e.append('phone '+p); p=''
            if PERS.search(json.dumps({k:v for k,v in x.items() if k!='source'})): e.append('personal: '+PERS.search(json.dumps(x))[0])
            if e: bad.append(f"{i} {N[i]['n']}: "+', '.join(e))
            if any('=' in y for y in e): continue
            if X.get(i,{}).get('looks')==2: continue
            X[i]=dict(id=i,name=N[i]['n'],open=x['open'],why=x.get('why',''),phone=f'({p[:3]}) {p[3:6]}-{p[6:]}' if p else '',phone_ok=x['phone_ok'],website=x.get('website') or '',website_state=x['site'],note=x.get('note') or '',skip=x.get('skip') or '',ask_for=x.get('ask_for') or '',stars=x.get('stars') or '',page=x.get('page') or '',source=src[:8],date=x.get('date') or '2026-12-24')
    L=sorted(X.values(),key=lambda x:int(x['id'].split('-')[1])); json.dump(L,open(F,'w'),indent=1,ensure_ascii=False); C=collections.Counter
    print(s,len(L),'looked up,',sum(map(good,L)),'ready to call',dict(C(x['open'] for x in L)),dict(C(x['website_state'] for x in L)),*bad,sep='\n  ')
if cmd=='second':
    F={}; bad=[]; ch=[]
    for f in sorted(os.listdir(W)):
        if os.path.exists(W+f+'/fixes.json'): F[f]=J(W+f+'/fixes.json')
    at={x['id']:x for L in F.values() for x in L}; tel=lambda q:(lambda d:d[1:] if len(d)==11 and d[0]=='1' else d)(re.sub(r'\D','',q or ''))
    OK=dict(open={'yes','probably','unsure','no','moved'},site={'none','page','down','old','fine','uc','ask'},phone_ok={'site','listed','no'})
    PERS=re.compile(r'\b(home address|lives at|passed away|died|obituar|divorc|cancer|illness|arrest|lawsuit|bankrupt|foreclos|disbar|retired)|[\w.+-]+@(gmail|yahoo|hotmail|aol|comcast|verizon|outlook|icloud|msn)\.\w+',re.I)
    for f in sys.argv[2:]:
        for y in J(f):
            x=at.get(y.get('id')); e=[f'{k}={y.get(k)}' for k,v in OK.items() if y.get(k) not in v]
            if not x or e: bad.append(f"{y.get('id')} {e or 'unknown id'}"); continue
            m=PERS.search(json.dumps({k:v for k,v in y.items() if k!='source'})); m and bad.append(f"{x['id']} {x['name']}: personal? {m[0]}")
            p=tel(y.get('phone')); was=good(x); src=y.get('source') or []; src=[src] if isinstance(src,str) else src
            x.update(open=y['open'],why=y.get('why') or x['why'],phone=f'({p[:3]}) {p[3:6]}-{p[6:]}' if len(p)==10 else '',phone_ok=y['phone_ok'],website=y.get('website') or '',website_state=y['site'],note=y.get('note') or x['note'],skip=y.get('skip') or '',ask_for=y.get('ask_for') or x['ask_for'],stars=y.get('stars') or x['stars'],page=y.get('page') or x['page'],source=list(dict.fromkeys([u for u in src if str(u).startswith('http')]+x['source']))[:8],date=y.get('date') or '2026-12-24',looks=2)
            for k in('wrong','offer','hours'): x[k]=(y.get(k) or '') if good(x) else ''
            if good(x) and not x['wrong']: bad.append(x['id']+' passed but has nothing to say on the phone')
            if was and not good(x): ch.append(f"OUT {x['id']} {x['name']}: {x['open']}, website {x['website_state']}, phone {x['phone_ok']} {x['skip']} | {(y.get('changed') or x['note'])[:150]}")
            elif y.get('changed'): ch.append(f"changed {x['id']} {x['name']}: {y['changed'][:150]}")
    for f,L in F.items(): json.dump(L,open(W+f+'/fixes.json','w'),indent=1,ensure_ascii=False)
    T2=[x for x in at.values() if x.get('looks')==2]; print(len(T2),'looked up twice,',sum(map(good,T2)),'still pass',*ch,*(['LOOK AT THESE:']+bad if bad else []),sep='\n  ')
if cmd in('take','second','readme'):
    T=J(W+'towns.json'); names={}
    for s in os.listdir(W):
        if os.path.exists(W+s+'/town.json'): names[J(W+s+'/town.json')['town']]=s
    order=['Lynn','Salem','Beverly','Danvers','North Reading','Middleton','Marblehead','Swampscott','Pelham NH','Salem NH','Hudson NH','Windham NH','Gloucester','Newburyport','Amesbury','Ipswich','Salisbury','Rowley','Georgetown','Small towns']
    for t in T: t['dir']=names.get(t['n'],''); t['code']=code(t['dir']) if t['dir'] else ''
    T.sort(key=lambda t:order.index(t['n'])); json.dump(T,open(W+'towns.json','w'),indent=1); O=[]; tot=[0]*5; best=[]
    for n in order:
        s=names.get(n)
        if not s: O.append(f'| {n} | not yet | | | | |'); continue
        L=rows(s)[1]; F=W+s+'/fixes.json'; X={x['id']:x for x in J(F)} if os.path.exists(F) else {}; g=[x for x in L if x[1]['S']['t']>=70]; r=sorted([x for x in L if x[0] in X and good(X[x[0]])],key=lambda x:(X[x[0]].get('looks')!=2,X[x[0]]['open']!='yes',x[1]['S']['o'])); v=[len(L),len(g),len(X),len(r),sum(X[x[0]].get('looks')==2 for x in r)]; tot=[a+b for a,b in zip(tot,v)]
        O.append(f'| {n}{" with Nahant" if n=="Swampscott" else ""} | '+' | '.join(f'{x:,}' for x in v)+' |'); best.append(f'**{n}:** '+('; '.join(f"{a['n']}{', '+a['ct'] if n=='Small towns' and a.get('ct') else ''}, {X[i]['phone']}" for i,a,_ in r[:5]) if r else 'not looked up yet'))
    open(W+'README.md','w').write('''# The rest of the North Shore, and Pelham

Each town has its own folder. `town.json` is every place, scored. `fixes.json` is what we found when we looked up the best ones one by one. `towns.json` is each town's busy streets and the letters its IDs start with.

Green is 70% or more. "Ready to call" means open, no good website, and the phone checked out. "Checked twice" is how many of those passed a second look by somebody new. Those also say what to tell the owner first (`wrong`) and what to offer (`offer`).

| Town | Places | Green | Looked up | Ready to call | Checked twice |
|---|---|---|---|---|---|
'''+'\n'.join(O)+f'\n| **All** | '+' | '.join(f'**{x:,}**' for x in tot)+' |\n\n## The five best in each town\n\nBest first, only from the ones we looked up.\n\n'+'\n\n'.join(best)+'''

"Small towns" is one list for Topsfield, Essex, Rockport, Boxford, Hamilton, Manchester-by-the-Sea, Newbury and Wenham. Each place says its town.

## To put these on the site

1. Add the lines of `towns.json` to the end of `private/towns.json`, in this order, so no ID changes.
2. For each one: `node tools/columns.mjs add work/towns/<dir>/town.json`. It scores them again.
3. The usual IDs are the first three letters of the town. Lynn, Salem NH, Salisbury and Small towns would clash with others, so they use the `code` in `towns.json`: `CODE` in `tools/sheet.py` and `code` in chat 2's `apply.mjs` have to read it.
4. In `fixes.json`, `website_state` is what chat 2 calls `site`: none, page (only a Facebook or booking page), down, old, fine, uc (being built), ask (could not open it).

Addresses from the loan and nonprofit records are left out, because they are often somebody's house. So are personal emails.
''')
