import json,sys,re
town,out=sys.argv[1:3]; H=json.load(open('/root/leads/hints.json')); P=json.load(open(f'/root/leads/in/{town}-probe.json')); G=json.load(open(f'/root/leads/in/{town}2.json')); go=[];later=[]
for d in G:
    if d['ID'] in H: d['hint']=H[d['ID']]
    dom=re.sub(r'.*@','',d.get('Email') or ''); free=re.search(r'gmail|yahoo|aol|hotmail|comcast|verizon|outlook|icloud|msn|live\.',dom)
    dead="doesn't resolve" in d.get('hint','')
    ok=d.get('listing') or d['ID'] in P or (d.get('Website on record') and not dead and not re.search('facebook|instagram',d['Website on record'])) or (dom and not free and not dead) or (d.get('hint') and not dead and 'bot check' not in d['hint'])
    (go if ok else later).append(d)
json.dump(go,open(out,'w'),indent=1,ensure_ascii=False); json.dump([d['ID'] for d in later],open(f'/root/leads/in/{town}-later.json','w')); print(len(go),'can be checked directly,',len(later),'need a search')
