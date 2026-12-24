#!/usr/bin/env python3
"""python3 -I cut.py <list.json> <probe.json> <go.json> <later.json>    For when web searches run out. Puts names with something to open (a Yellow Pages entry, a website, a guess that loaded, their own email domain, a hint) in go.json and the rest, which need a search, in later.json.
Hints from earlier rounds: ~/leads/hints.json, {"Dan-12": "what somebody found"}."""
import json,sys,re,os
G,P=(json.load(open(a)) for a in sys.argv[1:3]); h=os.path.expanduser('~/leads/hints.json'); H=json.load(open(h)) if os.path.exists(h) else {}; go=[]; later=[]
for d in G:
    if d['ID'] in H: d['hint']=H[d['ID']]
    dead="doesn't resolve" in d.get('hint',''); web=d.get('Website on record') or ''; dom=re.sub(r'.*@','',d.get('Email') or ''); own=dom and not re.search(r'gmail|yahoo|aol|hotmail|comcast|verizon|outlook|icloud|msn|live\.',dom)
    ok=d.get('listing') or d['ID'] in P or (not dead and ((web and not re.search('facebook|instagram',web)) or own or (d.get('hint') and 'bot check' not in d['hint'])))
    (go if ok else later).append(d)
for f,L in zip(sys.argv[3:5],(go,later)): json.dump(L,open(f,'w'),indent=1,ensure_ascii=False)
print(len(go),'can be checked without a search,',len(later),'need one')
