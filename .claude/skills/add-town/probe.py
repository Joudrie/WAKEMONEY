#!/usr/bin/env python3
"""Guesses web addresses from a business's name and opens them, to catch a good website we don't have on record. Uses no searches.
  python3 -I probe.py <in.json> <out.json>    in: [{ID, Business, Town, Phone, "Website on record"}]    out: {ID: [{url, title, phone, town, text, phonefit, copy}]}
phone = the page shows this business's own number, town = the page names the town. A hit with neither is probably somebody else, so it is left out."""
import json,re,sys,subprocess,concurrent.futures as cf
I,O=sys.argv[1:3]; L=json.load(open(I))
UA='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140 Safari/537.36'
def names(b):
    n=re.sub(r"['’`.]",'',b['Business'].lower()); n=re.split(r'\s[-–|]\s|,|\(',n)[0] or n; w=re.sub(r'[^a-z0-9&]+',' ',n).split()
    drop={'inc','llc','llp','pc','corp','corporation','co','company','ltd','dmd','dds','md','esq','cpa'}; a=[x for x in w if x not in drop]; t=re.sub(r'\W','',b['Town'].lower())
    amp=''.join('and' if x=='&' else x for x in a); no=''.join(x for x in a if x not in('&','and','the')); s=[amp,no,''.join(a[:2]).replace('&','and') if len(a)>2 else '','-'.join(x for x in a if x!='&')]
    out=[]
    for x in s:
        if len(x)<5: continue
        for y in (x,x+'ma',x+t,x+'inc',x+'llc') if x in(amp,no) else (x,): out+=[y+'.com']
        if x==amp: out+=[x+'.net',x+'.org']
    return list(dict.fromkeys(z for z in out if len(z)<64))
def get(u):
    p=subprocess.run(['curl','-sSL','--compressed','--max-redirs','5','--max-filesize','4000000','-m','12','-A',UA,'-w','\n@@%{http_code} %{url_effective}','https://'+u],capture_output=True)
    h,_,t=p.stdout.decode('utf8','ignore').rpartition('\n@@'); c,_,f=t.partition(' ')
    if c!='200' and not u.startswith('www.'): return get('www.'+u)
    return u,c,f,h
W={u for b in L for u in names(b)}; G={}
with cf.ThreadPoolExecutor(48) as ex:
    for u,c,f,h in ex.map(get,W):
        if c=='200' and len(h)>400: G[u.removeprefix('www.')]=(f,h)
R={}
for b in L:
    hit=[]
    for u in names(b):
        if u not in G: continue
        f,h=G[u]; t=re.sub(r'<(script|style)\b.*?</\1>|<[^>]+>',' ',h,flags=re.S|re.I); d=re.sub(r'\D','',b.get('Phone') or '')[-10:]
        digits=re.sub(r'[\s().\-–·+]','',h); ph=bool(d and d in digits); tw=b['Town'].lower() in t.lower()
        if not(ph or tw) or f in [x['url'] for x in hit] or re.search(r'hugedomains|sedoparking|domain (is|may be) for sale|buy this domain',h[:60000],re.I): continue
        m=re.search(r'<title[^>]*>(.*?)</title>',h,re.S|re.I); y=[int(x) for x in re.findall(r'(?:©|&copy;|copyright)[^<]{0,40}?((?:19|20)\d\d)',h,re.I)]
        hit.append(dict(url=f,title=re.sub(r'\s+',' ',m[1]).strip()[:90] if m else '',phone=ph,town=tw,text=len(re.sub(r'\s+',' ',t)),phonefit='viewport' in h[:200000].lower(),copy=max([x for x in y if x<2028],default=None)))
    if hit: R[b['ID']]=hit
json.dump(R,open(O,'w'),indent=1); print(len(L),'names,',len(W),'addresses tried,',len(R),'with a possible website')
