#!/usr/bin/env python3
"""python3 -I streets.py <town.json>    The streets with the most businesses, and what got marked as a chain. For setting up a new town."""
import json,re,sys,collections
D=json.load(open(sys.argv[1])); C=collections.Counter(); K=collections.defaultdict(collections.Counter)
for a in D['all']:
    s=re.split(r'[,#]| (?:ste|suite|unit|apt|fl|rm|rear|door)\b',re.sub(r'^[\d\-\/ ]+[a-z]?\s+','',(a['a'] or '').lower()))[0]; s=re.sub(r'\bavenue\b','ave',re.sub(r'\bstreet\b','st',s)).strip()
    if s: C[s]+=1; K[s][a['t']]+=1
print(len(D['all']),'businesses,',sum(a['c']=='GREEN' for a in D['all']),'with no good website before scoring\n')
for s,n in C.most_common(60): print(f'{n:5} {s}: '+', '.join(k for k,_ in K[s].most_common(3)))
print('\nMarked as a chain:',', '.join(sorted({a['n'] for a in D['all'] if 'chain' in a['w'] and not re.search(r'atm|cvs|dunkin|western union|bank|7-eleven|public storage',a['n'],re.I)})))
