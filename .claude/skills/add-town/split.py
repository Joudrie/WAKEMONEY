#!/usr/bin/env python3
"""python3 -I split.py <list.json> <probe.json or -> <prefix> <size>    Cuts a list into piles for the agents, same kinds together: ~/leads/in/<prefix>01.json ..."""
import json,sys,os
f,p,pre,k=sys.argv[1:5]; k=int(k); L=json.load(open(f)); P={} if p=='-' else json.load(open(p)); D=os.path.expanduser('~/leads/in/')
L.sort(key=lambda d:(d['Town'],d['Type'],-d['Score'])); m=max(1,-(-len(L)//k)); k=-(-len(L)//m) if L else 1
for i in range(m):
    b=[{**d,**({'probe':P[d['ID']]} if d['ID'] in P else {})} for d in L[i*k:(i+1)*k]]
    if b: json.dump(b,open(f'{D}{pre}{i+1:02d}.json','w'),indent=1,ensure_ascii=False); print(f'{pre}{i+1:02d}',len(b),b[0]['Town'],b[0]['Type'],'->',b[-1]['Type'])
