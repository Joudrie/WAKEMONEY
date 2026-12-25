#!/usr/bin/env python3
"""python3 -I cross.py    Holds the call plan against the Yellow Pages lists in ~/leads/listings-*.json (made by listings.py, one per town) and prints what doesn't agree: another phone, or a website we never looked at. No searches, no website visits. Run it from the repo after plan.py."""
import json,re,glob,os,collections
tel=lambda s:re.sub(r'\D','',s or '')[-10:]; dom=lambda u:re.sub(r'^(https?://)?(www\.)?','',(u or '').lower()).split('/')[0]
W=lambda s:set(re.findall(r'[a-z0-9]{3,}',s.lower()))-set('the and inc llc corp company service services auto repair salon law office offices construction group associates center shop body hair dental care nails spa'.split()); st=lambda s:' '.join(re.findall(r'^\d+|[a-z]{4,}',(s or '').lower())[:2])
X={x['id']:x for x in json.load(open('work/leads/fixes.json'))}; P=json.load(open('work/leads/call-plan.json')); L=[l|{'town':os.path.basename(f)[9:-5]} for f in glob.glob(os.path.expanduser('~/leads/listings-*.json')) for l in json.load(open(f))]
by=collections.defaultdict(list); [by[tel(l.get('phone'))].append(l) for l in L if tel(l.get('phone'))]; hit=0
for p in P:
    x=X[p['id']]; m=by.get(tel(p['phone']),[]); n=[] if m else [l for l in L if l['town']==p['town'].lower() and W(p['name']) and W(p['name'])==W(l['name'])]; hit+=bool(m); w=' (on a day)' if p.get('date') else ''
    if m and not any(W(l['name'])&W(p['name']) for l in m): print('NAME ',p['id'],p['name']+w,p['phone'],'is listed as',' / '.join({l['name'] for l in m}))
    for l in n:
        if l.get('phone'): print('PHONE',p['id'],p['name']+w,p['phone'],'is listed with',l['phone'],l.get('address','')[:60]); break
    for l in m+n:
        d=dom(l.get('website'))
        if d and d!=dom(x['website']) and not re.search(r'localsearch|yellowpages|facebook|locality\.com|hub\.biz',d): print('SITE ',p['id'],p['name']+w,'we have',x['website'] or 'none','they list',l['website']); break
print(hit,'of',len(P),'phone numbers are on Yellow Pages too.')
