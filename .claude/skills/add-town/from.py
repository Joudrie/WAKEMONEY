#!/usr/bin/env python3
"""Brings another chat's first looks (work/towns/<town>/fixes.json) into work/leads/fixes.json as one look each. Run it from the repo.
  python3 -I .claude/skills/add-town/from.py lynn danvers beverly salem
What we already looked up ourselves stays. Theirs calls "site" website_state and has no "wrong", so none of these get a day until merge.py --again has been over them."""
import json,sys,collections
OUT='work/leads/fixes.json'; X={x['id']:x for x in json.load(open(OUT))}
KEEP=['id','name','open','why','site','phone','phone_ok','website','ask_for','stars','page','note','skip','wrong','offer','hours','source','date','looks']
for s in sys.argv[1:]:
    n=0
    for x in json.load(open(f'work/towns/{s}/fixes.json')):
        if x['id'] in X and X[x['id']].get('looks',1)>1: continue
        X[x['id']]={**{k:'' for k in KEEP},**{k:x[k] for k in KEEP if k in x},'site':x['website_state'],'looks':1}; n+=1
    print(s,n,'brought in')
L=sorted(X.values(),key=lambda x:(x['id'].split('-')[0],int(x['id'].split('-')[1]))); json.dump(L,open(OUT,'w'),indent=1,ensure_ascii=False); print(len(L),'in',OUT)
