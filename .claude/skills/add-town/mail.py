#!/usr/bin/env python3
"""Finds email addresses on the list that look like somebody's own, for the towns that were put in before tools/town.py left those out. Run it from the repo.
  python3 -I .claude/skills/add-town/mail.py        writes work/leads/no-mail.json, {ID: name}. apply.mjs empties the email of everybody in it. No phone number is touched.
A free address (Gmail, Yahoo, Verizon...) stays only if it has the business's name or initials in it, or its trade, or if the business has it on its own website. The addresses themselves are never written anywhere."""
import json,re,subprocess,collections
from concurrent.futures import ThreadPoolExecutor as TP
from urllib.parse import urljoin
J=lambda f:json.load(open(f)); A,T,K=J('private/all.json'),J('private/towns.json'),J('private/cols.json')['cols'][0]['o']; CARD={b['i']:b for d in J('private/calls.json')['days'] for b in d['l']}; NEW={t['n'] for t in J('work/leads/towns.json')}
FM=re.compile(r'^(gmail|gmal|gmai|gmial|googlemail|yahoo|ymail|rocketmail|hotmail|hotmial|live|msn|outlook|aol|aim|comcast|verizon|icloud|me|mac|att|sbcglobal|bellsouth|rcn|earthlink|mindspring|charter|cox|juno|netzero|optonline|proton|protonmail|pm|mail|email|gmx|netscape|excite|lycos|tds|frontier|frontiernet|roadrunner|rr|zoho|prodigy|galaxyinternet|mediaone|attbi|mediacombb|windstream|cs|compuserve)\.\w+$|\.rr\.com$|^yahoo\.')
TRADE=re.compile(r'plumb|heat|hvac|electri|roof|paint|constr|build|remodel|carpent|floor|tile|mason|concrete|paving|landsc|lawn|garden|tree|clean|maid|janit|auto|motor|garage|collision|tire|towing|truck|transm|repair|service|hair|salon|barber|cuts|nail|spa\b|beauty|lash|brow|skin|massage|tattoo|photo|studio|dance|yoga|fitness|gym|karate|martial|music|piano|tutor|school|academy|daycare|childcare|kids|dent|smile|chiro|therap|counsel|wellness|health|clinic|optic|vision|law\b|legal|attorney|esq|cpa|tax|account|bookkeep|insur|mortgage|financ|realt|realest|homes|property|pizza|grill|cafe|coffee|bak(ery|ing)|cater|kitchen|restaurant|sushi|food|liquor|wine|market|store|shop|gift|flor|flower|jewel|tailor|alter|pet|groom|vet\b|dog|print|sign|design|event|limo|taxi|travel|movers|moving|storage|glass|window|door|lock|key|fence|pool|pest|church|info|office|contact|sales|booking|appoint')
def names_it(e,n,kind):
    n=re.sub(r"['’`]",'',n.lower()); w=[x[:5] for x in re.findall(r'[a-z]{3,}',n) if x not in('the','and','inc','llc')]; ini=''.join(x[0] for x in re.findall(r'[a-z0-9]+',n))[:3]; l=re.sub(r'[^a-z]','',e.split('@')[0].lower())
    return any(x in l for x in w) or len(ini)>2 and ini in l or bool(TRADE.search(re.sub(r'[^a-z]',' ',e.split('@')[0].lower())) or TRADE.search(l) and not re.search(r'(pet|spa|law|key|tax|sign|dog|vet)',TRADE.search(l)[0]))
def get(u):
    p=subprocess.run(['curl','-sSL','--compressed','-m','12','--connect-timeout','6','--max-filesize','3000000','-A','Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1','-w','\n@@%{url_effective}',u],capture_output=True); h,_,f=p.stdout.decode('utf8','ignore').rpartition('\n@@'); return h,f or u
def on_site(x):
    ID,a,e=x; u=a.get('u') or ''
    if not re.match(r'https?://',u) or re.search(r'facebook|instagram|yelp|linkedin|yellowpages|mapquest|google\.',u): return ID,False
    has=lambda h:e in h.lower().replace('%40','@').replace('&#64;','@') or 'cfemail' in h and any(bytes(b^int(c[:2],16) for b in bytes.fromhex(c[2:])).decode('utf8','ignore').lower()==e for c in re.findall(r'data-cfemail="([0-9a-f]{8,})"',h) if len(c)%2==0)
    h,f=get(u)
    if has(h): return ID,True
    L=[urljoin(f,l) for l in re.findall(r'href=["\']([^"\'#]+)',h) if re.search(r'contact|about|location|appoint',l,re.I) and not l.startswith(('mailto','tel','java'))]; host=f.split('/')[2:3]
    return ID,any(has(get(l)[0]) for l in list(dict.fromkeys(L))[:3] if l.split('/')[2:3]==host)
n=[0]*len(T); S=[]; tot=collections.Counter(); free=collections.Counter()
for i,a in enumerate(A):
    t=a.get('tn') or 0; n[t]+=1; ID=(T[t].get('code') or T[t]['n'].replace(' ','')[:3])+f'-{n[t]}'
    if T[t]['n'] in NEW: continue
    for e in {(a.get('e') or '').lower().strip(),(CARD.get(i,{}).get('e') or '').lower().strip()}-{''}:
        tot[T[t]['n']]+=1
        if FM.search(e.split('@')[-1]):
            free[T[t]['n']]+=1
            if not names_it(e,a['n'],K[a['S']['v'][0]]): S.append((ID,a,e))
print(sum(tot.values()),'emails,',sum(free.values()),'free ones,',len(S),'with nothing of the business in them')
R={}
with TP(16) as p:
    for (ID,a,e),(_,ok) in zip(S,p.map(on_site,S)): R.setdefault(ID,[a['n'],True]); R[ID][1]&=ok
drop={k:v[0] for k,v in R.items() if not v[1]}; json.dump(drop,open('work/leads/no-mail.json','w'),indent=0,ensure_ascii=False)
print(len(R)-len(drop),'are on the business\'s own website, so they stay.',len(drop),'go:',dict(collections.Counter(k.split('-')[0] for k in drop)))
