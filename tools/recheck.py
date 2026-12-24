#!/usr/bin/env python3
"""Opens every website on the list again and reads the phone numbers and email on it.

  python3 -I tools/recheck.py private/all.json <raw folder>     run it again until it stops saying "more to do"
  add the word again at the end to give the ones that failed another try, and every to open Wakefield's too

Writes <raw folder>/web.json: {website: {code, final, title, phones, emails, closed, text, viewport, copy, parked, town, pages}}"""
import json,re,sys,os,time,subprocess,urllib.parse as up,concurrent.futures as cf
P,R=sys.argv[1],sys.argv[2].rstrip('/')+'/'; os.makedirs(R,exist_ok=True)
A=json.load(open(P)); W=json.load(open(R+'web.json')) if os.path.exists(R+'web.json') else {}
SOC=re.compile(r'\.as\.me|facebook\.|instagram\.|yelp\.|linktr|doordash|grubhub|ubereats|google\.|linkedin|tiktok|youtube|zocdoc|healthgrades|psychologytoday|g\.co$|bit\.ly|yellowpages|mapquest|manta\.|birdeye',re.I)
UA='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140 Safari/537.36'
def get(u,m=12):
    p=subprocess.run(['curl','-sSL','--compressed','--max-redirs','6','--max-filesize','4000000','-m',str(m),'-A',UA,'-w','\n@@%{http_code} %{url_effective}',u],capture_output=True)
    h,_,t=p.stdout.decode('utf8','ignore').rpartition('\n@@'); c,_,f=t.partition(' '); return c,f,h,p.stderr.decode()[:140]
def ph(h):
    o=[]
    def add(x):
        d=re.sub(r'\D','',x); d=d[1:] if len(d)==11 and d[0]=='1' else d
        if len(d)==10 and d[0] in'23456789' and d[3] in'23456789' and d not in o: o.append(d)
    for x in re.findall(r'tel:\s*([+\d\-\.\(\)%20\s]{7,24})',h): add(up.unquote(x))
    n=len(o); t=re.sub(r'<(script|style)\b.*?</\1>',' ',h,flags=re.S|re.I); t=re.sub(r'<[^>]+>',' ',t).replace('&nbsp;',' ')
    for x in re.findall(r'(?<![\d.\-/])(?:\+?1[\s.\-]?)?\(?[2-9]\d\d\)?[\s.\-–·]{0,3}[2-9]\d\d[\s.\-–·]{1,3}\d{4}(?!\d)',t): add(x)
    for x in re.findall(r'"telephone"\s*:\s*"([^"]{7,24})"',h): add(x)
    return o,n,re.sub(r'\s+',' ',t)
CL=re.compile(r'(we (are|have) (now )?(permanently )?closed (our|for good|permanently|the)|permanently closed|closed (its|our) doors|(has|have) retired|no longer in business|out of business|we have moved|we(’|\')ve moved|has moved to|closed permanently|thank you for (the|your) .{0,30}years of)[^.]{0,90}',re.I)
def go(u):
    c,f,h,e=get(u)
    if c in('000','') : c,f,h,e=get(u,20)
    ps,n,t=ph(h); pg=[f]; em=set(re.findall(r'mailto:([^"\'?>\s]{5,60}@[^"\'?>\s]+)',h,re.I)); al=t
    if c=='200':
        b=up.urlparse(f); L=[]
        for x in re.findall(r'href=["\']([^"\'#]+)',h):
            y=up.urljoin(f,x); q=up.urlparse(y)
            if q.scheme in('http','https') and q.hostname==b.hostname and re.search(r'contact|about|location|find-?us|visit',q.path,re.I) and not re.search(r'\.(jpg|png|pdf|css|js|svg|webp)$',q.path,re.I) and y.split('?')[0].rstrip('/')!=f.rstrip('/') and y not in L: L.append(y)
        L.sort(key=lambda y:(not re.search('contact',y,re.I),len(y)))
        for y in L[:2]:
            c2,f2,h2,_=get(y,10)
            if c2=='200':
                p2,_,t2=ph(h2); pg.append(f2); al+=' '+t2; em|=set(re.findall(r'mailto:([^"\'?>\s]{5,60}@[^"\'?>\s]+)',h2,re.I)); ps+=[x for x in p2 if x not in ps]
    l=h.lower(); m=CL.search(al); ti=re.search(r'<title[^>]*>(.*?)</title>',h,re.S|re.I); yr=[int(y) for y in re.findall(r'(?:©|&copy;|&#169;|copyright)[^<]{0,40}?((?:19|20)\d\d)',h,re.I)]
    return u,dict(code=c,final=f,err=e,title=(ti.group(1).strip()[:110] if ti else ''),phones=ps[:14],emails=sorted(x.lower() for x in em)[:6],closed=m.group(0)[:140] if m else '',text=len(t),head=t.strip()[:260],viewport='name="viewport"' in l or "name='viewport'" in l or 'name=viewport' in l,copy=max([y for y in yr if y<=2027],default=None),
      parked=bool(re.search(r'domain (is|may be) for sale|buy this domain|parked free|sedoparking|hugedomains|account suspended|site not found',l)) and len(h)<60000,zips=sorted(set(re.findall(r'\b0(?:1[0-9]{3}|2[0-7][0-9]{2})\b',al)))[:12],pages=len(pg))
AG='again' in sys.argv; Z={u for u,d in W.items() if not(AG and d.get('try',1)<3 and d['code'] in('000','','500','502','503','504','520','521','522','523','524','530'))}   # 'again' opens the ones that failed once more, slower, up to three times
T=sorted({a['u'] for a in A if (a.get('tn') or 'every' in sys.argv) and a['u'].startswith('http') and not a['S'].get('no') and not SOC.search(up.urlparse(a['u']).hostname or '')}-Z); t0=time.time(); print('websites left',len(T))
N=[x for x in sys.argv[3:] if x.isdigit()]; LIM=float(N[0]) if N else 40; K=14 if AG else 56
ex=cf.ThreadPoolExecutor(K); F={}; Q=iter(T); n=0
def feed():
    if time.time()-t0>LIM: return
    u=next(Q,None)
    if u: F[ex.submit(go,u)]=u
for _ in range(K): feed()
while F:
    d,_=cf.wait(F,return_when=cf.FIRST_COMPLETED)
    for f in d:
        F.pop(f); u,v=f.result(); v['try']=W.get(u,{}).get('try',0)+1; W[u]=v; n+=1; feed()
        if n%200==0: json.dump(W,open(R+'web.tmp','w')); os.replace(R+'web.tmp',R+'web.json'); print(n,int(time.time()-t0),flush=True)
json.dump(W,open(R+'web.tmp','w')); os.replace(R+'web.tmp',R+'web.json')
if len(T)>n: print('more to do, run again',len(T)-n)
