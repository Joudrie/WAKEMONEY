#!/usr/bin/env python3
"""python3 -I listings.py <Town> [list.json]    Reads the Yellow Pages category pages for one town, one page at a time, into ~/leads/listings-<town>.json: name, phone, address, website, rating, years in business.
With a list (from greens.py), adds a "listing" to every business that matches by phone, or by name and street, so the agents need fewer searches."""
import re,sys,os,json,time,html,subprocess,collections
TOWN=sys.argv[1]; slug=TOWN.lower().replace(' ','-'); F=os.path.expanduser(f'~/leads/listings-{slug}.json')
CATS='automobile-body-repairing-painting auto-repair-service automobile-parts-supplies used-car-dealers towing tire-dealers automobile-detailing auto-oil-lube brake-repair motorcycle-dealers plumbers electricians heating-contractors-specialties air-conditioning-service-repair roofing-contractors general-contractors altering-remodeling-contractors masonry-contractors carpenters floor-materials home-builders gutters-downspouts painting-contractors landscape-contractors tree-service house-cleaning janitorial-service movers garbage-collection beauty-salons barbers nail-salons day-spas massage-therapists hair-removal skin-care health-clubs dancing-instruction martial-arts-instruction music-instruction-instrumental child-care preschools-kindergarten driving-instruction tutoring dentists physicians-surgeons chiropractors podiatrists home-health-services nursing-homes assisted-living-facilities attorneys accountants-certified-public tax-return-preparation bookkeeping insurance architects professional-engineers real-estate-agents real-estate-management pet-grooming pet-services veterinary-clinics-hospitals printing-services signs photographers-portrait florists dry-cleaners-laundries hotels car-rental limousine-service taxis restaurants pizza funeral-directors'.split()
txt=lambda s:html.unescape(re.sub(r'<[^>]+>',' ',s or '')).strip(); L={}
def one(b):
    g=lambda p:(re.search(p,b,re.S) or [None,''])[1]; n=txt(g(r'class="business-name"[^>]*>(.*?)</a>')); 
    if not n: return
    ad=txt(g(r'class="adr">(.*?)</p>')) or ' '.join(filter(None,(txt(g(r'class="street-address">(.*?)</div>')),txt(g(r'class="locality">(.*?)</div>')))))
    r={'name':n,'phone':txt(g(r'class="phones?[^"]*">(.*?)</div>')),'address':ad,'website':html.unescape(g(r'href="([^"]+)"[^>]*>Website<')),'years':g(r'<strong>(\d+)</strong>'),'rating':g(r'result-rating ([a-z ]+)"'),'count':g(r'class="count">\((\d+)\)'),'what':', '.join(txt(x) for x in re.findall(r'<a href="/[^"]+"[^>]*>([^<]+)</a>',g(r'class="categories">(.*?)</div>')))[:80],'page':'https://www.yellowpages.com'+html.unescape(g(r'class="business-name" href="([^"?]+)'))}
    return {k:v for k,v in r.items() if v}
if not os.path.exists(F):
    for c in CATS:
        for pg in range(1,5):
            p=subprocess.run(['curl','-sSL','-m','25','-A','Mozilla/5.0',f'https://www.yellowpages.com/{slug}-ma/{c}'+(f'?page={pg}' if pg>1 else '')],capture_output=True,text=True).stdout; time.sleep(.8)
            R=[one(b) for b in re.split(r'<div class="info">',p)[1:]]; R=[r for r in R if r]; here=[r for r in R if re.search(r'\b'+TOWN+r', MA',r.get('address',''),re.I)]
            for r in here: L[r['page']]=r
            if len(here)<3 or len(R)<28: break
        print(c,len(here),len(L),flush=True)
        if not R and 'captcha' in p.lower(): print('They want a check. Stopping.'); break
    json.dump(list(L.values()),open(F,'w'),indent=0,ensure_ascii=False)
L=json.load(open(F)); print(len(L),'listings in',TOWN)
if len(sys.argv)>2:
    G=json.load(open(sys.argv[2])); tel=lambda s:re.sub(r'\D','',s or '')[-10:]; W=lambda s:set(re.findall(r'[a-z0-9]{3,}',s.lower()))-set('the and inc llc corp company service services auto repair salon law office offices construction group associates center shop malden medford peabody'.split())
    street=lambda s:' '.join(re.findall(r'\d+|[a-z]{4,}',(s or '').lower())[:2]); by=collections.defaultdict(list); [by[tel(r['phone'])].append(r) for r in L if r.get('phone')]; k=0
    for d in G:
        m=by.get(tel(d.get('Phone')),[]) if tel(d.get('Phone')) else []; m=m or [r for r in L if len(W(r['name'])&W(d['Business']))>=max(1,min(2,len(W(d['Business'])))) and (W(r['name'])==W(d['Business']) or street(r.get('address'))==street(d.get('Address')))]
        d.pop('listing',None)
        if m: d['listing']=m[:2]; k+=1
    json.dump(G,open(sys.argv[2],'w'),indent=1,ensure_ascii=False); print(k,'of',len(G),'matched')
