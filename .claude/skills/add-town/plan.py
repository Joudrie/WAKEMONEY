#!/usr/bin/env python3
"""Writes the call plans from private/ (after apply.mjs) and work/leads/fixes.json. Run it from the repo.
  python3 -I .claude/skills/add-town/plan.py
Settings are in work/leads/plan.json: who calls which towns, how many, and the first day. Writes work/leads/call-plan.md (to read) and call-plan.json (for the site).
Only names that were looked up and passed go in: open yes or probably, a confirmed phone, no good website, not a chain."""
import json,re,datetime as dt,collections
J=lambda f:json.load(open(f)); A,T,CO,CARDS,X,S=J('private/all.json'),J('private/towns.json'),J('private/cols.json'),J('private/calls.json'),{x['id']:x for x in J('work/leads/fixes.json')},J('work/leads/plan.json')
KIND=CO['cols'][0]['o']; code=lambda t:t.replace(' ','')[:3]; n=[0]*len(T); card={b['i']:b for d in CARDS['days'] for b in d['l']}
# group: heading, when to call, the words that stay the same all day, kinds in it, first day of the week it fits (0 = Monday)
G=[('Heating, plumbing, electric, roofs','7:00 to 9:00 AM, before the first job',['Plumber'],0),
('Garages, body shops, car places','9:00 to 11:00 AM',['Garage','Car or'],0),
('Builders and remodelers','7:00 to 9:00 AM, before the first job',['Remodeler'],0),
('Painters, yard, cleaning, movers','7:00 to 9:00 AM, before the first job',['Painter','Mover'],0),
('Hair, nails, barbers, spas','10:00 to 11:30 AM. Many are closed Monday',['Hair'],1),
('Gyms, classes, daycares','12:30 to 2:30 PM, before classes start and at nap time',['Classes','Daycare'],0),
('Dentists, doctors, health','10:00 AM to noon. Ask for the office manager',['Dentist','Doctor','Home care','Chiropractor','Counselor'],0),
('Lawyers, accountants, insurance, design','10:00 AM to noon',['Lawyer','Accountant','Insurance','Architect'],0),
('Real estate','9:00 to 11:00 AM',['Real estate','Property'],0),
('Shops, food, pets, everybody else','10:00 AM to noon. Food places 2:00 to 2:30 PM, never at lunch',None,0)]
SAY={0:'When something breaks at home, people call the first company that looks real.',1:'When a car breaks down, people call the first place they can find.',2:'People want to see your work before they call.',3:'People want to see your work before they call.',4:'People want your prices and a way to book from their phone.',5:'Parents and new members look up the schedule before they call.',6:'New patients look you up before they call.',7:'People look you up before they trust you with something big.',8:'People look you up before they list with you.',9:'People check your hours on their phone before they come.'}
gi=lambda k:next((i for i,g in enumerate(G) if g[2] and any(k.startswith(p) for p in g[2])),len(G)-1)
P=[]
for i,a in enumerate(A):
    t=a.get('tn') or 0; n[t]+=1; ID=f"{code(T[t]['n'])}-{n[t]}"; x=X.get(ID); b=card.get(i)
    if not x or x['open'] not in('yes','probably') or x['site'] in('fine','ask') or x['skip'] or not x['phone'] or x['phone_ok']=='no' or a['S'].get('no') and not b: continue
    ask=x['ask_for'] or (b or {}).get('ask','') ; ask='' if re.match(r'(the |an? |owner|office|manager)',ask,re.I) else ask
    P.append(dict(id=ID,name=a['n'].strip(),town=T[t]['n'],kind=KIND[a['S']['v'][0]],g=gi(KIND[a['S']['v'][0]]),phone=x['phone'],ask=ask,open=x['open'],why=x['why'],site=x['site'],wrong=x['wrong'] or x['note'],offer=x['offer'],hours=x['hours'],stars=x['stars'],score=a['S']['t'],fp=(b or {}).get('fp',''),rank=a['S']['t']+(12 if (b or {}).get('fp') else 0)+(4 if x['open']=='yes' else 0)))
# same phone twice = one call
seen={}; 
for p in sorted(P,key=lambda p:-p['rank']): seen.setdefault(p['phone'],p)
P=sorted(seen.values(),key=lambda p:(-p['rank'],p['id'])); print(len(P),'names passed',dict(collections.Counter(p['town'] for p in P)))
used=set(); OUT=[]
def pack(L,per):
    """Fill days with one kind each; what's left over goes together, kinds that share a time of day first."""
    by=collections.defaultdict(list); [by[p['g']].append(p) for p in L]; days=[]; rest=[]
    for g in sorted(by,key=lambda g:-len(by[g])):
        q=by[g]
        while len(q)>=per: days.append(q[:per]); q=q[per:]
        if q: rest.append(q)
    early={0,2,3}; rest.sort(key=lambda q:(q[0]['g'] not in early,-len(q))); cur=[]
    while rest:
        room=per-len(cur); same=[q for q in rest if not cur or (q[0]['g'] in early)==(cur[0]['g'] in early)] or rest
        q=next((q for q in same if len(q)<=room),same[0]); rest.remove(q); cur+=q[:room]
        if q[room:]: rest.insert(0,q[room:])
        if len(cur)==per: days.append(cur); cur=[]
    if cur: days.append(cur)
    return days
def order(days,start):
    """Best days first, but hair not on a Monday."""
    val=lambda d:-sum(p['rank'] for p in d)/len(d)-(6 if d[0]['g'] in(0,1,5) else 0); left=sorted(days,key=val); out=[]; d=start
    while left:
        while d.weekday()>4 or d.isoformat() in S.get('off',[]): d+=dt.timedelta(1)
        pick=next((q for q in left if not(d.weekday()==0 and sum(p['g']==4 for p in q)>len(q)/3)),left[0]); left.remove(pick); out.append((d,pick)); d+=dt.timedelta(1)
    return out
esc=lambda s:re.sub(r'\s+',' ',(s or '').replace('|','/')).strip(); M=[S['top'].strip(),'']
for who in S['who']:
    L=[p for p in P if p['town'] in who['towns'] and p['id'] not in used][:who['max']]; used|={p['id'] for p in L}
    D=order(pack(L,who['per_day']),dt.date.fromisoformat(who['start'])); M+=[f"# {who['name']}: {len(L)} names",'',who['note'],'']
    for k,(d,q) in enumerate(D,1):
        q.sort(key=lambda p:(p['g'] not in(0,2,3),p['g']!=1,p['g'],-p['rank'])); gs=list(dict.fromkeys(p['g'] for p in q)); M+=[f"## Day {k}, {d.strftime('%a %b')} {d.day}: {' + '.join(G[g][0] for g in gs[:3])+(' + more' if len(gs)>3 else '')}",'']
        for g in gs: M+=[f"- **{G[g][0]}:** {G[g][1]}. *“{SAY[g]}”*"]
        M+=['','| # | Business | Phone | Ask for | What’s wrong | Offer first |','|---|---|---|---|---|---|']
        for j,p in enumerate(q,1):
            M.append(f"| {j} | **{esc(p['name'])}**, {p['town']}{' ★' if p['fp'] else ''} | {p['phone'].replace(' ',' ').replace('-','‑')} | {esc(p['ask']) or 'the owner'} | {esc(p['wrong'])} | {'Their front page is made. ' if p['fp'] else ''}{esc(p['offer'])[:1].upper()+esc(p['offer'])[1:]} |")
            OUT.append(dict(who=who['name'],day=k,date=d.isoformat(),n=j,time=G[p['g']][1],group=G[p['g']][0],**{c:p[c] for c in('id','name','town','kind','phone','ask','open','why','site','wrong','offer','hours','stars','score','fp')}))
        M.append('')
    print(who['name'],len(L),'names,',len(D),'days'); 
left=[p for p in P if p['id'] not in used]; print(len(left),'passed but not on a list')
open('work/leads/call-plan.md','w').write('\n'.join(M)); json.dump(OUT,open('work/leads/call-plan.json','w'),indent=1,ensure_ascii=False)
dup=[k for k,v in collections.Counter(p['phone'] for p in OUT).items() if v>1]; assert not dup and len({p['id'] for p in OUT})==len(OUT),dup
