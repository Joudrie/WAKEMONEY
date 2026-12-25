#!/usr/bin/env python3
"""One town, from raw records to a scored list.   python3 work/10-finish.py <slug> [prep|web|phone|save|redo]
prep  = town.py twice with tools/look.js in between. web = tools/recheck.py on this town only. save = clean, score, write work/towns2/<slug>/town.json.
Raw records stay in ~/towns/<slug>. Scoring happens in private/, which is never committed."""
import datetime,json,re,sys,os,subprocess,collections,fcntl,glob
S,STEP=sys.argv[1],(sys.argv[2:] or ['all'])[0]; H=os.path.expanduser('~/towns/'); D=H+S; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A=json.load(open(H+'args.json'))[S]; T=A[0]; J=lambda f:json.load(open(f)); PV=R+'/private/'; OUT=f'{R}/work/towns2/{S}/'
PARK={'burlington':'district ave|burlington woods dr|burlington woods drive|corporate dr|corporate drive|blanchard rd|summit dr|wall st|new england executive park|new england exec park|new england executive pk|van de graaff dr|network dr|executive park|mall rd|mall road|wheeler rd|ray ave|2nd ave|4th ave',
 'andover':'minuteman rd|minuteman road|river rd|old river rd|tech dr|technology dr|federal st|brickstone sq|brickstone square|frontage rd|lowell junction rd|york st|campanelli dr|shattuck rd|bulfinch dr|dascomb rd|connector rd|burtt rd|new england business center dr|new england business center','north-andover':'willow st|willow st s|willow st south|flagship dr|holt rd|clark st|orchard hill rd|commerce way|beechwood dr|osgood landing',
 'methuen':'danton dr|griffin brook dr|griffin brook park dr|aegean dr|branch st park|old ferry rd','dracut':'','winchester':'','billerica':'technology park dr|federal st|manning rd|middlesex tpke|middlesex turnpike|suburban park dr|linnell cir|alexander rd|republic rd|sterling rd|esquire rd|iron horse park|high st park|executive park dr|billerica park|enterprise rd|rangeway rd|progress rd|concord rd|dunham rd|park place',
 'waltham':'totten pond rd|totten pond road|winter st|2nd ave|second ave|3rd ave|third ave|4th ave|fourth ave|5th ave|fifth ave|wyman st|bear hill rd|tracer ln|hickory dr|jones rd|prospect hill rd|university ave|waltham woods|citypoint|sylvan rd|gore rd','lexington':'hartwell ave|hartwell avenue|hayden ave|hayden avenue|spring st|forbes rd|maguire rd|hartwell pl|westview st|ledgemont ctr|wood st|cranberry hl|patriots park|shire way|patriot way',
 'tewksbury':'ames pond dr|international pl|apple hill dr|office park|highwood dr|radcliff rd|clark rd|industrial ave'}
st=lambda s:re.sub(r'\bavenue\b','ave',re.sub(r'\bstreet\b','st',re.split(r'[,#]| (?:ste|suite|unit|apt|fl|rm|rear|door)\b',re.sub(r'^[\d\-/ ]+[a-z]?\s+','',(s or '').lower()))[0])).strip()
town=lambda:subprocess.run(['env','-u','AWS_ACCESS_KEY_ID','-u','AWS_SECRET_ACCESS_KEY','-u','AWS_SESSION_TOKEN',H+'py/bin/python','-I',R+'/tools/town.py',A[0],A[1],A[2],'.',A[3],A[4]],cwd=D,capture_output=True,text=True).stdout
def loop(f,stop):
    for _ in range(60):
        o=f()
        if not stop(o): return o
def score(rows,facts,keep=None):
    """puts the town into private/, scores it, gives back its rows"""
    with open(H+'lock','w') as l:
        fcntl.flock(l,fcntl.LOCK_EX); TT=J(PV+'towns.json'); c=collections.Counter(st(a['a']) for a,f in zip(rows,facts) if f.get('o') and a['a']); n=sum(c.values())
        busy=[k for k,v in c.most_common(18) if v>=max(5,n*.012) and k and not re.fullmatch(PARK.get(S) or 'x^',k)]; e=dict(n=T,busy='|'.join(k.replace('.','') for k in busy) or 'main st')
        if PARK.get(S): e['park']=PARK[S]
        TT=[e if t['n']==T else t for t in TT] if any(t['n']==T for t in TT) else TT+[e]; json.dump(TT,open(PV+'towns.json','w'),indent=1)
        json.dump(dict(town=T,all=rows,facts=facts),open(D+'/clean.json','w')); p=subprocess.run(['node',R+'/tools/columns.mjs','add',D+'/clean.json'],capture_output=True,text=True)
        if p.returncode: sys.exit(p.stderr)
        k=[t['n'] for t in TT].index(T); return [a for a in J(PV+'all.json') if (a.get('tn') or 0)==k],e
# This list is public. A free mail address (Gmail and the like) stays only if it plainly belongs to a business, with a trade in it, like sunriseauto@. Anything that could be a person's own is dropped.
FREE=re.compile(r'@(.*\.)?(gmail|gmal|googlemail|yahoo|hotmail|aol|comcast|verizon|outlook|icloud|msn|live|att|me|rcn|sbcglobal|ymail|rocketmail|mac|earthlink|proton|protonmail|pm|charter|myfairpoint|fairpoint|tds|metrocast|rr|roadrunner|netzero|juno|gmx|mail|optonline|cox|bellsouth|prodigy|mindspring|netscape|worldnet|excite|email|usa|zoho|inbox|conversent|galaxyinternet|shore|gis|tiac|attbi|mediaone|netway|worldpath|ttlc|adelphia|spectrum|frontier|frontiernet|windstream|q|centurylink|suddenlink)\.[a-z.]+$',re.I)
TRADE=re.compile(r'auto(?!n)|motors?(?![a-z]*ola)|tires?$|towing|garage|collision|plumbing|heating|hvac|electric|roofing|construct|contract(or|ing)|builders?|building|remodel|painting|landscap|lawncare|treeservice|treecare|masonry|fence|flooring|tileand|cleaning|cleaners|salon|hair|nails|barbershop|beauty|dayspa|medspa|lashes|skincare|tattoo|pizza|restaurant|cafe|coffee|bakery|cakes|catering|grill|kitchen|market|liquor|store|(?<!bi)shop|boutique|jewel|florist|flowers|dental|dentist|orthodon|chiro|massage|wellness|therapy|yoga|pilates|fitness|dance|karate|martialarts|studio|photo|printing|designs?$|lawoffice|lawfirm|lawgroup|legal|accounting|taxservice|insurance|realty|realtor|realestate|properties|daycare|childcare|preschool|learning|school|academy|petcare|grooming|veterin|marine$|movers|transport|limo|taxi|travel|clinic|optical|glass|cabinets?|woodwork|carpentry|repair|services?$|office|info$|^info|company|llc',re.I)
def own(e,n): e=(re.search(r'[\w.+-]+@[\w-]+(\.[\w-]+)+',e or '') or [''])[0]; return e if e and (not FREE.search(e) or TRADE.search(e.split('@')[0])) else ''
MAIL=re.compile(r'[\w.+-]+(?:@|%40)[\w-]+\.[\w.]+')
def same(n,u):   # the web address carries the business's name
    h=re.sub('[^a-z]','',re.sub(r'^https?://(www\.)?','',u.lower()).split('/')[0].rsplit('.',1)[0]); g=set(T.lower().split())|{'north','shore','auto','home','services','service','construction','center','salon','company','care'}
    w=[x for x in re.findall('[a-z]{4,}',re.sub("['’]",'',n.lower())) if x not in g]; return any(x[:6] in h for x in w) or not w
# Run from somebody's house, by the name or because a lookup said so: the list is public, so the street stays out.
HOMEBIZ=re.compile(r"(family|home) (child ?care|day ?care)|\bfcc\b|^italian with sabrina$|^darleene daycare",re.I)
def clean():
    d=J(D+'/town.json')
    for a,f in zip(d['all'],d['facts']):
        if f.get('l') or not f.get('o') and a['t']=='Civic organization': a['a']=''   # often somebody's house
        if HOMEBIZ.search(a['n']): a['a']=''
        a['e']=own(a['e'],a['n'])
        a.pop('ct',None)   # each list is one town; villages are searched under their town
        if a.get('ct'): c=re.sub(r' Ma\b.*|, .*|^Town Of ','',a['ct']); a['ct']={'S Hamilton':'South Hamilton','Manchester-By-The-Sea':'Manchester-by-the-Sea','Manchester By The Sea':'Manchester-by-the-Sea','Manchester':'Manchester-by-the-Sea'}.get(c,c)
        for k in('n','w','u'): a[k]=MAIL.sub(lambda m:m[0] if own(m[0].replace('%40','@'),'') else '',a[k]) if '@' in a[k] or '%40' in a[k] else a[k]
        if f.get('s') and MAIL.search(f['s']): del f['s']
    PH=J(D+'/phone.json') if os.path.exists(D+'/phone.json') else {}
    W=J(D+'/web.json') if os.path.exists(D+'/web.json') else {}; C=collections.Counter(); Z=set(A[1].split(',')); odd=[]
    for a in d['all']:
        a.pop('ph',None); x=PH.get(a['u']) or {}
        if x.get('fits') and x['st']==200 and x['len']>600 and a['c'] in('GREEN','YELLOW','CHECK') and (a['q']=='ask' or a['q']=='old' and re.match(r'not mobile friendly',a['w']) and 'copyright 20' not in a['w']): a['w']='looks fine on an iPhone'; a['c']='RED'; a['q']='fine'; C['fine on an iPhone']+=1
        w=W.get(a['u']); p=re.sub(r'\D','',a['p'])[-10:]
        if not w or w['code']!='200' or w['parked']: 
            if a['p']: a['ph']=2
            continue
        z=w['title']+' '+w['head'][:200]; wall=re.search(r'one moment, please|request is being verified|just a moment|verify(ing)? (you|your)|are you (a )?(human|robot)|checking your browser|access denied',z,re.I)
        if wall:
            if a['q']=='old' and re.search('almost no text|page title',a['w']): a['w']='blocked the automatic check'; a['c']='CHECK'; a['q']='ask'; C['blocked us after all']+=1
        elif re.search(r'parked domain|buy it here|domain (is|may be) for sale',z,re.I) and a['q']!='down': a['w']='parked / placeholder page'; a['c']='GREEN' if a['r'] in 'AB' else a['c']; a['q']='down'; C['parked after all']+=1; a['ph']=2; continue
        elif a['q']=='ask' and w['text']>600 and 'DNS resolution' not in z:
            if w['viewport']: a['w']='looks modern'; a['c']='RED'; a['q']='fine'; C['opened the second time']+=1
            else: a['w']='not mobile friendly'; a['c']='YELLOW'; a['q']='old'; C['opened the second time, old']+=1
        here=bool(Z&set(w['zips']))
        if p and p in w['phones']: a['ph']=0; C['phone on site']+=1
        elif w['phones'] and here and len(w['phones'])==1 and len(w['zips'])<4 and w['phones'][0][:3] not in('800','833','844','855','866','877','888') and same(a['n'],w['final']): x=w['phones'][0]; odd.append((a['n'],a['p'],x,a['u'])); a['p']=f'({x[:3]}) {x[3:6]}-{x[6:]}'; a['ph']=0; C['phone taken from site']+=1
        elif a['p']: a['ph']=2; C['phone not on site']+=1
        if w['closed']: C['closing words']+=1; odd.append((a['n'],'CLOSED?',w['closed'],a['u']))
        if a['q']=='old' and 'not mobile friendly' in a['w'] and w['viewport'] and w['text']>400: a['w']=a['w'].replace('not mobile friendly','works on phones'); a['c']='RED'; a['q']='fine'; C['fits phones after all']+=1
    json.dump(odd,open(D+'/odd.json','w'),indent=0); return d,C
if STEP in('all','prep'):
    print(S,loop(town,lambda o:'more to do' in o)[-600:]); node=lambda:subprocess.run(['node',R+'/tools/look.js',D],capture_output=True,text=True,env={**os.environ}); loop(lambda:node().stdout,lambda o:' left' in o or not o); print(S,loop(town,lambda o:'more to do' in o)[-300:])
if STEP=='redo': loop(town,lambda o:'more to do' in o)   # sorts it out again after a change in tools/town.py, then saves
if STEP in('all','web'):
    d,_=clean(); rows,_=score(d['all'],d['facts']); [r.update(tn=1) for r in rows]; json.dump(rows,open(D+'/scored.json','w'))
    for ex in([],['again'],['again']): loop(lambda:subprocess.run([sys.executable,'-I',R+'/tools/recheck.py',D+'/scored.json',D,*ex],capture_output=True,text=True).stdout,lambda o:'more to do' in o)
if STEP in('all','web','phone'):
    d,_=clean(); rows,_=score(d['all'],d['facts']); L=sorted({a['u'] for a in rows if a['u'].startswith('http') and a['q'] in('old','ask') and (a['S']['t']>=55 or a['q']=='ask' and a['S']['t']>=40)}); json.dump(L,open(D+'/phone-list.json','w'))
    print(S,'iPhone check',len(L),subprocess.run(['node',R+'/tools/phone.js',D+'/phone-list.json',D+'/phone.json','6'],capture_output=True,text=True).stdout[-150:])
if STEP in('all','web','phone','save','redo'):
    d,C=clean(); fx=OUT+'fixes.json'
    rows,e=score(d['all'],d['facts']); os.makedirs(OUT,exist_ok=True); [r.pop('tn',0) for r in rows]; [(r['S'].pop('m',0)) for r in rows]
    json.dump(dict(town=T,made=str(datetime.date.today()),busy=e['busy'],park=e.get('park',''),all=rows,facts=d['facts']),open(D+'/out.json','w'),separators=(',',':'),ensure_ascii=False); os.replace(D+'/out.json',OUT+'town.json')
    B=R+'/work/towns2/towns.json'
    with open(H+'lock2','w') as l: fcntl.flock(l,fcntl.LOCK_EX); X=[t for t in (J(B) if os.path.exists(B) else []) if t['n']!=T]+[e]; json.dump(X,open(B,'w'),indent=1)
    print(S,len(rows),'places |',sum(r['S']['t']>=70 for r in rows),'green |',dict(C),'|',collections.Counter(r['S'].get('no') for r in rows))
