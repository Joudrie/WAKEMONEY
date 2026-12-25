#!/usr/bin/env python3
"""Writes the call plan from private/ (after apply.mjs) and work/leads/fixes.json. Run it from the repo.
  python3 -I .claude/skills/add-town/plan.py            days already in call-plan.json stay, new names go after them
  python3 -I .claude/skills/add-town/plan.py --fresh    deal out all the days again
Settings are in work/leads/plan.json: who calls which towns, how many, the first day, days to skip, and "done", the IDs already called. Writes work/leads/call-plan.md (to read) and call-plan.json (for the site).
Only names that were looked up and passed go in: open yes or probably, a confirmed phone, no good website, not a chain. The dated days only take names that were looked at twice. The rest wait under "Next"."""
import json,re,sys,os,datetime as dt,collections
J=lambda f:json.load(open(f)); A,T,CO,CARDS,X,S=J('private/all.json'),J('private/towns.json'),J('private/cols.json'),J('private/calls.json'),{x['id']:x for x in J('work/leads/fixes.json')},J('work/leads/plan.json')
KIND=CO['cols'][0]['o']; code=lambda t:t.get('code') or t['n'].replace(' ','')[:3]; n=[0]*len(T); card={b['i']:b for d in CARDS['days'] for b in d['l']}; DONE=set(S.get('done',[]))
# group: heading, when to call (order in the day, words, short), the words that stay the same all day, kinds in it
G=[('Heating, plumbing, electric, roofs',1,'8 to 10 AM, before the day gets busy',"When something breaks at home, people call the first company that looks real.",['Plumber']),
('Garages, body shops, car places',4,'9 to 11 AM',"When a car breaks down, people call the first place they can find.",['Garage','Car or']),
('Builders and remodelers',1,'8 to 10 AM, before the day gets busy',"People want to see your work before they call.",['Remodeler']),
('Painters, yards, cleaning, movers',1,'8 to 10 AM, before the day gets busy',"People want to see your work before they call.",['Painter','Mover']),
('Hair, nails, barbers, spas',5,'10 to 11:30 AM, not Mondays',"People want your prices and a way to book from their phone.",['Hair']),
('Gyms, classes, daycares',8,'12:30 to 2:30 PM, before classes and at nap time',"Parents and new members look up the schedule before they call.",['Classes','Daycare']),
('Dentists, doctors, health',6,'10 AM to noon. Ask for the office manager',"New patients look you up before they call.",['Dentist','Doctor','Home care','Chiropractor','Counselor']),
('Lawyers, accountants, insurance, design',6,'10 AM to noon',"People look you up before they trust you with something big.",['Lawyer','Accountant','Insurance','Architect']),
('Real estate',5,'9 to 11 AM',"People look you up before they list with you.",['Real estate','Property']),
('Shops, pets, everybody else',7,'10 AM to noon',"People check your hours on their phone before they come.",None),
('Food',9,'2 to 2:30 PM, never at lunch',"People look for the menu and a way to order.",['Restaurant','Takeout','Food','Cafe','Bakery','Bar'])]
gi=lambda k:next((i for i,g in enumerate(G) if g[4] and any(k.startswith(p) for p in g[4])),9)
tel=lambda p:re.sub(r'\D','',p)[-10:]; fmt=lambda p:'-'.join((tel(p)[:3],tel(p)[3:6],tel(p)[6:]))
P=[]
for i,a in enumerate(A):
    t=a.get('tn') or 0; n[t]+=1; ID=f"{code(T[t])}-{n[t]}"; x=X.get(ID); b=card.get(i) or {}
    if not x or ID in DONE or ID in S.get('hold',{}) or x['open'] not in('yes','probably') or x['site'] in('fine','ask') or x['skip'] or len(tel(x['phone'] or ''))<10 or x['phone_ok']=='no' or a['S'].get('no') and not b: continue
    ask=x['ask_for'] or b.get('ask','') or ''; ask='' if re.match(r'(the |an? |owner|office|manager|whoever)',ask,re.I) else ask; k=S.get('kind',{}).get(ID) or KIND[a['S']['v'][0]]   # "kind" in plan.json fixes a place the records call the wrong thing
    P.append(dict(id=ID,name=S.get('name',{}).get(ID) or a['n'].strip(),town=T[t]['n'],kind=k,g=gi(k),phone=fmt(x['phone']),ask=ask,open=x['open'],why=x['why'],site=x['site'],wrong=x['wrong'] or x['note'],offer=x['offer'],hours=x['hours'],stars=x['stars'],score=a['S']['t'],twice=bool(x['wrong']) and (x.get('looks',1)>1 or T[t]['n'] not in S['new']),fp=b.get('fp',''),
      rank=a['S']['t']+(12 if b.get('fp') else 0)+(4 if x['open']=='yes' else 0)+(3 if x['site'] in('down','uc') else 0)-(15 if gi(k)==8 else 0)))
seen={}   # same phone twice = one call
for p in sorted(P,key=lambda p:(not p['twice'],-p['rank'])): seen.setdefault(p['phone'],p)
P=sorted(seen.values(),key=lambda p:(-p['rank'],p['id'])); print(len(P),'names passed',dict(collections.Counter(p['town'] for p in P)))
used=set(); OUT=[]
OLD=[] if '--fresh' in sys.argv or not os.path.exists('work/leads/call-plan.json') else J('work/leads/call-plan.json')
def pack(L,per):
    """Fill days with one kind each. What's left over goes together, kinds that share a time of day first."""
    by=collections.defaultdict(list); [by[p['g']].append(p) for p in L]; days=[]; rest=[]
    for g in sorted(by,key=lambda g:-len(by[g])):
        q=by[g]
        while len(q)>=per: days.append(q[:per]); q=q[per:]
        if q: rest.append(q)
    near=lambda q:min(G[q[0]['g']][1],4); rest.sort(key=lambda q:(near(q),-len(q))); cur=[]
    while rest:
        room=per-len(cur); fit=[q for q in rest if len(q)==room] or [q for q in rest if cur and near(q)==near(cur)] or rest
        q=next((q for q in fit if len(q)<=room),fit[0]); rest.remove(q); cur+=q[:room]
        if q[room:]: rest.insert(0,q[room:])
        if len(cur)==per: days.append(cur); cur=[]
    if cur: days.append(cur)
    return days
def order(days,start):
    """Best days first, but not a hair day on a Monday, and not the same kind two days in a row when there's a choice."""
    val=lambda d:-sum(p['rank'] for p in d)/len(d)-len(d)/10; left=sorted(days,key=val); out=[]; d=start; top=lambda q:collections.Counter(p['g'] for p in q).most_common(1)[0][0]
    while left:
        while d.weekday()>4 or d.isoformat() in S.get('off',[]): d+=dt.timedelta(1)
        ok=[q for q in left if not(d.weekday()==0 and sum(p['g']==4 for p in q)>2)] or left; new=[q for q in ok if not out or top(q)!=top(out[-1][1])] or ok
        q=new[0]; left.remove(q); out.append((d,q)); d+=dt.timedelta(1)
    return out
esc=lambda s:re.sub(r'\s+',' ',(s or '').replace('|','/')).strip(); up=lambda s:s[:1].upper()+s[1:]
def row(p,j): return f"{j}. **{esc(p['name'])}**{' ✓' if p['open']=='yes' else ''}, {p['town']}<br>**{p['phone']}**{', '+esc(p['ask']) if p['ask'] else ''}. “{esc(p['wrong'])}” *Offer: {esc(p['offer'])}.*{' [Front page made]('+p['fp']+')' if p['fp'] else ''}"   # a list, not a table: a table runs off the side of a phone
M=[S['top'].strip(),'']; save=lambda p,**k:OUT.append(dict(**k,time=G[p['g']][2],group=G[p['g']][0],line=G[p['g']][3],**{c:p[c] for c in('id','name','town','kind','phone','ask','open','why','site','wrong','offer','hours','stars','score','fp')}))
for who in S['who']:
    home=[p for p in P if p['twice'] and p['town'] in who['towns'] and p['id'] not in used]; more=[p for p in P if p['twice'] and p['town'] in who.get('fill',[]) and p['id'] not in used]; L=(home+more)[:who['max']]; used|={p['id'] for p in L}
    # Days already handed out stay as they are. Whoever dropped out is replaced by the best name of the same kind, and new names get new days after the last one.
    # "late" in plan.json: the newest sign of life is old, so they get the very last days. "locked": up to that date nobody moves, late or not. Only gaps get filled.
    lock={o['id'] for o in OLD if o['who']==who['name'] and '0'<o['date']<=S.get('locked','')}; LATE=[p for p in L if p['id'] in S.get('late',{}) and p['id'] not in lock]; by={p['id']:p for p in L if p not in LATE}; old=collections.defaultdict(list); [old[o['date']].append(o) for o in OLD if o['who']==who['name'] and o['date']]; old={d:q for d,q in old.items() if d<=S.get('locked','') or not all(o['id'] in S.get('late',{}) for o in q)}
    kept={o['id'] for q in old.values() for o in q if o['id'] in by}; pool=[p for p in by.values() if p['id'] not in kept]; D=[]; per=who['per_day']; near=lambda p,w:min(G[p['g']][1],4)==min(w,4)
    ds=sorted(old); cur={d:[by[o['id']] for o in old[d] if o['id'] in by] for d in ds}; hair=lambda p,d:p['g']==4 and dt.date.fromisoformat(d).weekday()==0
    def take(d,g):
        """The next name for a gap on day d: same kind first, then a kind called at the same time of day. From the names without a day, or else from the last days, so it's always the end of the plan that gets shorter."""
        free=[pool]+[cur[e] for e in reversed(ds) if e>d and e>S.get('locked','')]; rest=[cur[e] for e in reversed(ds) if d<e<=S.get('locked','')]
        for Q in (free,rest):
            for ok in (lambda p:p['g']==g,lambda p:near(p,G[g][1]) and not hair(p,d)):
                for yes in (1,0):   # somebody with fresh proof first
                    for q in Q:
                        new=next((p for p in sorted(q,key=lambda p:-p['rank']) if ok(p) and (p['open']=='yes' or not yes)),None)
                        if new: q.remove(new); return new
    for d in ds:
        q=cur[d]
        for o in old[d]:
            if o['id'] in by or d==ds[-1] and o['id'] in S.get('late',{}): continue
            new=take(d,gi(o['kind'])); print(d,o['id'],o['name'],'is out,',(new['id']+' '+new['name']+' takes the place') if new else 'nobody left for the place')
            if new: q.append(new)
        while 0<len(q)<per and (pool or d!=ds[-1]):
            new=next(filter(None,(take(d,g) for g,_ in collections.Counter(p['g'] for p in q).most_common())),None)
            if not new: break
            q.append(new)
    for d in ds:
        if cur[d]: D.append((dt.date.fromisoformat(d),cur[d]))
    nxt=lambda:D[-1][0]+dt.timedelta(1) if D else dt.date.fromisoformat(who['start'])
    D+=order(pack(pool,per),nxt()); short=D.pop()[1] if LATE and D and len(D[-1][1])<per else []; D+=order(pack(short,per),nxt()) if not LATE else []
    if LATE:   # fill up the last short day with them, then their own days
        room=(per-len(short))%per; q=short+LATE[:room]; D+=([(order([q],nxt())[0])] if q else []); D+=order(pack(LATE[room:],per),nxt()) if LATE[room:] else []
    M+=[f"# {who['name']}: {len(L)} names",'',who['note'],'']
    for k,(d,q) in enumerate(D,1):
        q.sort(key=lambda p:(G[p['g']][1],p['g'],-p['rank'])); gs=list(dict.fromkeys(p['g'] for p in q)); big=[g for g,_ in collections.Counter(p['g'] for p in q).most_common(2)]; M+=[f"## Day {k}, {d.strftime('%a %b')} {d.day}: {' + '.join(G[g][0].split(',')[0] if len(gs)>1 else G[g][0] for g in big)}{' + more' if len(gs)>2 else ''}",'']; j=0
        for g in gs:
            M+=[f"**{G[g][0]}.** Call {G[g][2]}. Say: *“{G[g][3]}”*",'']
            for p in (p for p in q if p['g']==g): j+=1; M.append(row(p,j)); save(p,who=who['name'],day=k,date=d.isoformat(),n=j)
            M.append('')
    print(who['name'],len(L),'names,',len(D),'days,',dict(collections.Counter(p['town'] for p in L)))
left=[p for p in P if p['id'] not in used]
if left:
    M+=[f"# Next: {len(left)} more",'',S.get('next',''),'']
    for g in sorted({p['g'] for p in left},key=lambda g:(G[g][1],g)):
        q=[p for p in left if p['g']==g]; M+=[f"**{G[g][0]}.** Call {G[g][2]}. Say: *“{G[g][3]}”*",'']
        for j,p in enumerate(q,1): M.append(row(p,j)); save(p,who='',day=0,date='',n=j)
        M.append('')
print(len(left),'under Next')
open('work/leads/call-plan.md','w').write('\n'.join(M)); json.dump(OUT,open('work/leads/call-plan.json','w'),indent=1,ensure_ascii=False)
dup=[k for k,v in collections.Counter(p['phone'] for p in OUT).items() if v>1]; assert not dup and len({p['id'] for p in OUT})==len(OUT),dup
