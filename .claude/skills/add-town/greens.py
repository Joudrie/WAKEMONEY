#!/usr/bin/env python3
"""The greens that still need looking up, from private/ (run apply.mjs first). Run it from the repo.
  python3 -I greens.py Danvers <out.json>            greens (70% and up) nobody looked up one by one. "all" for every town
  python3 -I greens.py --again Danvers <out.json>    greens that passed one look and need the second"""
import json,re,sys
again='--again' in sys.argv; town,out=[a for a in sys.argv[1:] if a!='--again']; J=lambda f:json.load(open(f))
A,T,F,CO=J('private/all.json'),J('private/towns.json'),J('private/facts.json'),J('private/cols.json')['cols']; X={x['id']:x for x in J('work/leads/fixes.json')}; n=[0]*len(T); L=[]
for i,a in enumerate(A):
    t=a.get('tn') or 0; n[t]+=1; ID=(T[t].get('code') or T[t]['n'].replace(' ','')[:3])+f'-{n[t]}'; x=X.get(ID); s=a['S']
    if town!='all' and T[t]['n'].lower()!=town.lower() or s['t']<65 or s.get('no'): continue
    if again:
        if not x or x.get('looks',1)>1 or x['open'] not in('yes','probably') or x['site'] in('fine','ask') or x['skip'] or not x['phone'] or x['phone_ok']=='no': continue
    elif x or not a['k']=='Not yet': continue
    v=lambda k:next(c['o'][s['v'][j]] for j,c in enumerate(CO) if c['k']==k)
    d={'ID':ID,'Business':a['n'],'Town':T[t]['n'],'Type':v('kind'),'Score':s['t'],'Address':a['a'],'Phone':a['p'],'Phone checked?':v('phone'),'Website on record':a['u'],'Their page':s.get('fb'),'What we found':a['w'],'Open?':v('open'),'Email':a['e']}
    if again: d['first look']={k:x[k] for k in('open','why','site','website','phone_ok','note','stars','ask_for')}
    L.append({k:y for k,y in d.items() if y})
json.dump(L,open(out,'w'),indent=1,ensure_ascii=False); print(len(L),'to look up')
