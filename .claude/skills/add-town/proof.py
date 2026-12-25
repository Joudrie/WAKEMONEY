#!/usr/bin/env python3
"""Puts what the proof agents found (proof.md) into work/leads/fixes.json. Run it from the repo.
  python3 -I .claude/skills/add-town/proof.py <hand-in.json> [more]
Only names already in fixes.json. A phone they doubt is printed, not changed: decide by hand, or put the name under "hold" in plan.json."""
import json,sys
OUT='work/leads/fixes.json'; X=json.load(open(OUT)); D={x['id']:x for x in X}; n=0
for f in sys.argv[1:]:
    for r in json.load(open(f)):
        x=D.get(r['id'])
        if not x: print('not in fixes.json:',r['id']); continue
        if r['open']!=x['open'] or r.get('proof'): 
            if r['open']=='yes': n+=x['open']!='yes'; x['open']='yes'; x['why']=r.get('proof') or x['why']
            elif r['open'] in('unsure','no','moved'): print('OFF',x['id'],x['name'],r['open'],r.get('changed')); x.update(open=r['open'],why=r.get('changed') or x['why'],wrong='',offer='')
        if r.get('site') and r['site']!='same': print('SITE',x['id'],x['name'],x['site'],'->',r['site'],r.get('website'),'|',r.get('wrong')); x['site']=r['site']; x['website']=r.get('website') or x['website']
        if r.get('wrong') and x['open'] in('yes','probably') and x['site'] not in('fine','ask'): x['wrong']=r['wrong']
        if r.get('phone_ok') in('no','doubt') or r.get('other_phone'): print('PHONE',x['id'],x['name'],x['phone'],r.get('phone_ok'),'other:',r.get('other_phone'),'|',r.get('changed'))
        elif r.get('phone_ok')=='site': x['phone_ok']='site'
        x['source']=list(dict.fromkeys([u for u in r.get('source',[]) if str(u).startswith('http')]+x['source']))[:8]
json.dump(X,open(OUT,'w'),indent=1,ensure_ascii=False); print(n,'more with proof')
