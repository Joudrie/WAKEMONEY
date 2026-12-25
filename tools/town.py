# Gathers every business in one town from public records and tests every website.
#   python3 -I tools/town.py Saugus 01906 -71.08,-70.96,42.41,42.52 <raw folder> [NH] ["other town,village"]
# Several zip codes: 01901,01902. A name like "Salem NH" is looked up as Salem. Places from the other towns named share the list, and each row says its town in ct.
# The raw folder needs ppp/*.txt (rows of the federal loan files that mention the town), npi2.json (health registry) and eo_ma.csv (nonprofit list, eo_nh.csv in New Hampshire).
# Run it again until it stops saying "more to do". Then open the odd looking websites in a real browser with  node tools/look.js <raw folder>  and run this once more.
# Writes <raw folder>/town.json: the same kind of rows as private/all.json and private/facts.json. Nothing here is sent to anybody.
import json,re,csv,sys,os,glob,time,subprocess,collections,concurrent.futures as cf,urllib.parse as up,urllib.request
TOWN,ZIP,BOX,R=sys.argv[1],sys.argv[2],[float(x) for x in sys.argv[3].split(',')],sys.argv[4].rstrip('/')+'/'
ST=(sys.argv[5:] or ['MA'])[0].upper(); ZIPS=ZIP.split(','); CITY=re.sub(r' '+ST+'$','',TOWN); LOWS=[x.strip().lower() for x in [CITY]+(sys.argv[6].split(',') if len(sys.argv)>6 else []) if x.strip()]
low=LOWS[0]; lows='(?:'+'|'.join(map(re.escape,LOWS))+')'; stre={'MA':'(?:ma|mass)','NH':r'(?:nh|n\.h|new hampshire)'}[ST]
J=lambda f:json.load(open(R+f)); have=lambda f:os.path.exists(R+f)
SUF=r"\b(inc|incorporated|llc|llp|pllc|pc|p c|corp|corporation|co|company|ltd|lp|the|of|and|at|wakefield|"+lows+r"|"+ST.lower()+r"|dba|dmd|dds|md|cpa|pllc|group|services|service)\b"
def nk(s):
    s=re.sub(r"['’`]",'',(s or '').lower()); s=re.sub(r'[^a-z0-9]+',' ',s)
    t=re.sub(SUF,' ',s).split(); return ' '.join(t) or s.strip()
def num(a):
    m=re.search(r'\b(\d+)[a-z]?\b',(a or '').lower()); return m.group(1) if m else ''
def ph(p):
    d=re.sub(r'\D','',p or ''); return d[-10:] if len(d)>=10 else ''
B=[];byphone={};byname=collections.defaultdict(list)
def add(name,src,cat='',addr='',phones=(),sites=(),socials=(),emails=(),brand=None,conf=None,status=None,note='',match_only_name=False,ct=''):
    k=nk(name)
    if not k: return
    P=[x for x in map(ph,phones or ()) if x]; b=None
    for c in byname.get(k,[]):
        if match_only_name or not addr or not c['addr'] or num(addr)==num(c['addr']) or set(P)&set(c['phones']): b=c;break
    if not b:
        for p in P:
            c=byphone.get(p)
            if c and (set(k.split())&set(c['key'].split())): b=c;break
    if not b and match_only_name:
        ks=set(k.split())
        for c in B:
            cs=set(c['key'].split())
            if ks and cs and (ks<=cs or cs<=ks) and len(ks&cs)>=min(2,len(ks)) and c['cat'] not in('park','atm'): b=c;break
    if not b:
        b=dict(name=name.strip(),key=k,cat='',addr='',phones=[],sites=[],socials=[],emails=[],brand=None,conf=0,status=None,sources=set(),notes=[]); B.append(b)
    byname[k].append(b)
    b['sources'].add(src); b['cat']=b['cat'] or cat or ''; b['addr']=b['addr'] or addr or ''
    for f,v in(('phones',P),('sites',sites or ()),('socials',socials or ()),('emails',emails or ())):
        for x in v:
            if x and x not in b[f]: b[f].append(x)
    for p in P: byphone.setdefault(p,b)
    b['brand']=b['brand'] or brand; b['conf']=max(b['conf'],conf or 0); b['status']=status if status=='permanently_closed' else (b['status'] or status)
    if note: b['notes'].append(note)
    b['ct']=b.get('ct') or (ct or '').title()

# ---- 1. the map
if not have('ov.json'):
    import duckdb
    H='https://overturemaps-us-west-2.s3.amazonaws.com/'; rel=max(re.findall(r'release/([^/<]+)/',urllib.request.urlopen(H+'?list-type=2&prefix=release/&delimiter=/').read().decode()))
    x=urllib.request.urlopen(H+f'?list-type=2&prefix=release/{rel}/theme=places/type=place/').read().decode(); F=[H+k for k in re.findall('<Key>(.*?)</Key>',x) if k.endswith('.parquet')]
    c=duckdb.connect(); c.execute("install httpfs; load httpfs;")
    L=c.execute(f"""select id, names.primary as name, basic_category as cat, brand.names.primary as brand, confidence, websites, socials, emails, phones, addresses[1].freeform as addr, addresses[1].locality as town, addresses[1].postcode as zip, operating_status
from read_parquet({F}) where bbox.xmin between {BOX[0]} and {BOX[1]} and bbox.ymin between {BOX[2]} and {BOX[3]} and (lower(addresses[1].locality) in ({','.join('?'*len(LOWS))}) or left(addresses[1].postcode,5) in ({','.join('?'*len(ZIPS))}))""",LOWS+ZIPS).df().to_dict('records')
    json.dump(L,open(R+'ov.json','w'),default=lambda v:v.tolist() if hasattr(v,'tolist') else str(v))
# Andover and North Andover get mixed up in every source, so the zip code decides.
NOT={'andover':'01845','north andover':'01810'}.get(low); mix=lambda z:bool(NOT and str(z or '').startswith(NOT))
ok=lambda v:v if isinstance(v,(list,str)) or isinstance(v,float) and v==v else None

# ---- 2. one row per place
for x in sorted(J('ov.json'),key=lambda x:-(x['confidence'] or 0)):
    if x['name'] and not mix(x['zip']): add(x['name'],'map data',ok(x['cat']),ok(x['addr']),ok(x['phones']),ok(x['websites']),ok(x['socials']),ok(x['emails']),ok(x['brand']),x['confidence'],ok(x['operating_status']),ct=ok(x['town']))
n0=len(B)
for r in J('npi2.json'):
    b=r['basic']; o=[x['organization_name'] for x in r.get('other_names',[]) if x.get('organization_name')]
    a=[a for a in r['addresses'] if a['address_purpose']=='LOCATION'][0]
    if mix(a.get('postal_code')) or not(o or b.get('organization_name')): continue
    tx=(r.get('taxonomies') or [{}])[0].get('desc') or ''
    add((o[0] if o else b['organization_name']).title(),'federal health registry','dental_clinic' if 'Dent' in tx else 'health_care',a['address_1'].title(),[a.get('telephone_number')],note=tx,ct=a['city'])
SECT={'722':'restaurant','812':'personal_or_beauty_service','238':'home_service','236':'home_service','811':'automotive_service','561':'home_service','541':'professional_service','531':'real_estate_service','523':'financial_service','524':'financial_service','441':'auto_dealer','713':'gym','621':'health_care','624':'social_or_community_service','813':'civic_organization','445':'food_and_beverage_store'}
HD='LoanNumber,DateApproved,SBAOfficeCode,ProcessingMethod,BorrowerName,BorrowerAddress,BorrowerCity,BorrowerState,BorrowerZip,LoanStatusDate,LoanStatus,Term,SBAGuarantyPercentage,InitialApprovalAmount,CurrentApprovalAmount,UndisbursedAmount,FranchiseName,ServicingLenderLocationID,ServicingLenderName,ServicingLenderAddress,ServicingLenderCity,ServicingLenderState,ServicingLenderZip,RuralUrbanIndicator,HubzoneIndicator,LMIIndicator,BusinessAgeDescription,ProjectCity,ProjectCountyName,ProjectState,ProjectZip,CD,JobsReported,NAICSCode,Race,Ethnicity,UTILITIES_PROCEED,PAYROLL_PROCEED,MORTGAGE_INTEREST_PROCEED,RENT_PROCEED,REFINANCE_EIDL_PROCEED,HEALTH_CARE_PROCEED,DEBT_INTEREST_PROCEED,BusinessType,OriginatingLenderLocationID,OriginatingLender,OriginatingLenderCity,OriginatingLenderState,Gender,Veteran,NonProfit,ForgivenessAmount,ForgivenessDate'.split(',')
LN=collections.defaultdict(list); BT=set()
for f in glob.glob(R+'ppp/*.txt'):
    for r in csv.reader(open(f,errors='ignore')):
        if len(r)==53 and r[6].strip().lower() in LOWS and r[7]==ST and not mix(r[8]): d=dict(zip(HD,r)); LN[re.sub(r'\W+',' ',d['BorrowerName'].upper()).strip()].append(d)
person=0
for L in LN.values():
    r=L[0]; t=r['BusinessType'].lower(); nm=r['BorrowerName']
    if ('self-employed' in t or 'sole prop' in t or 'independent' in t) and not re.search(r'llc|inc|corp|salon|hair|nail|clean|construct|land|paint|electric|plumb|design|studio|auto|servic|shop|cafe|pizza|barber|day ?care|photo|consult|&',nm,re.I): person+=1; continue
    add(nm.title(),'federal loan record',SECT.get(r['NAICSCode'][:3],'corporate_or_business_office'),r['BorrowerAddress'].title(),note=f"NAICS {r['NAICSCode']}, {r['JobsReported']} jobs (2020-21)",ct=r['BorrowerCity'])
for r in csv.DictReader(open(R+f'eo_{ST.lower()}.csv')):
    if r['CITY'].strip().lower() in LOWS and not mix(r['ZIP']): add(r['NAME'].title(),'IRS nonprofit list','civic_organization',r['STREET'].title(),ct=r['CITY'])
for b in B: b['sources']=sorted(b['sources'])
print('map',n0,'all',len(B),'loan rows that are only a person\'s name, left out',person,collections.Counter(s for b in B for s in b['sources']))

# ---- 3. test every website
UA='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140 Safari/537.36'
def go(u):
    p=subprocess.run(['curl','-sSL','--compressed','--max-redirs','6','-m','12','-A',UA,'-w','\n@@%{http_code} %{url_effective} %{time_total} %{size_download}',u],capture_output=True)
    o=p.stdout.decode('utf8','ignore'); h,_,m=o.rpartition('\n@@'); c=(m.split(' ')+['']*4)[:4]
    l=h.lower(); yrs=[int(y) for y in re.findall(r'(?:©|&copy;|&#169;|copyright)[^<]{0,40}?((?:19|20)\d\d)(?:\s*[-–]\s*((?:19|20)\d\d))?',h,re.I) for y in y if y]
    t=re.search(r'<title[^>]*>(.*?)</title>',h,re.S|re.I)
    return u,dict(code=c[0],final=c[1],t=c[2],size=len(h),err=p.stderr.decode()[:120],title=(t.group(1).strip()[:90] if t else ''),
      viewport='name="viewport"' in l or "name='viewport'" in l or 'name=viewport' in l, copy=max([y for y in yrs if y<=2027],default=None),
      frames='<frameset' in l, flash='.swf' in l, tables=l.count('<table'), font=l.count('<font'), gen=(re.search(r'name="generator"[^>]*content="([^"]{1,60})',h,re.I) or [None,''])[1],
      parked=bool(re.search(r'domain (is|may be) for sale|buy this domain|parked free|sedoparking|hugedomains|this domain|coming soon|under construction|site not found|account suspended',l)) and len(h)<60000,
      text=len(re.sub(r'\s+',' ',re.sub(r'<(script|style).*?</\1>|<[^>]+>',' ',h,flags=re.S|re.I))), jq=(re.search(r'jquery[/-]?(1\.\d+)',l) or [None,''])[1], js=l.count('<script'))

D=J('sites.json') if have('sites.json') else {}; T=sorted({s for b in B if b['status']!='permanently_closed' for s in b['sites'][:2]}-set(D)); t0=time.time()
for k in range(0,len(T),200):
    if time.time()-t0>40: print('more to do, run again',len(T)-k); break
    with cf.ThreadPoolExecutor(48) as ex: D.update(dict(ex.map(go,T[k:k+200])))
    json.dump(D,open(R+'sites.json','w'))
if any(s not in D for s in T): sys.exit(3)
def dns(h):
    try:
        j=json.loads(subprocess.run(['curl','-sS','-m','8','-H','accept: application/dns-json',f'https://cloudflare-dns.com/dns-query?name={h}&type=A'],capture_output=True).stdout)
        return h,('NXDOMAIN' if j['Status']==3 else 'NOADDR' if not j.get('Answer') else 'OK' if j['Status']==0 else str(j['Status']))
    except Exception: return h,'ERR'
N=J('dns.json') if have('dns.json') else {}; Q={up.urlparse(u).hostname for u,d in D.items() if d['code'] in('000','502','')}-{None}-set(N)
with cf.ThreadPoolExecutor(16) as ex: N.update(dict(ex.map(dns,Q)))
json.dump(N,open(R+'dns.json','w')); print(len(D),'websites',collections.Counter(d['code'] for d in D.values()).most_common(8),collections.Counter(N.values()))

# ---- 4. sort out what each place is and how its website looks
A=set('restaurant casual_eatery bar cafe coffee_shop fast_food_restaurant smoothie_juice_bar food_and_drink lounge food_truck_stand alcoholic_beverage_venue home_service building_or_construction_service personal_or_beauty_service wellness_service automotive_service dental_clinic gym fitness_studio sport_or_fitness_facility animal_or_pet_service event_or_party_service flowers_and_gifts_store tutoring_service specialty_school preschool vision_or_eye_care_clinic physical_medicine_and_rehabilitation complementary_and_alternative_medicine laundry_service auto_dealer vehicle_dealer family_service personal_care_and_beauty_store photography lodging inn event_venue animal_and_pet_store recreational_equipment_rental taxi_or_ride_share_service'.split())
P=set('attorney_or_law_firm legal_service financial_service real_estate_service professional_service behavioral_or_mental_health_clinic health_care medical_service specialized_health_care design_service media_service printing_service travel_service food_and_beverage_store fashion_and_apparel_store hardware_home_and_garden_store specialty_store arts_crafts_and_hobby_store sporting_goods_store second_hand_store electronics_store rental_service convenience_store vehicle_parts_store art_gallery technical_service security_service primary_care_or_general_clinic environmental_or_ecological_service toys_and_games_store musical_instrument_and_pro_audio_store surgery pediatric_clinic educational_service senior_living_facility market arts_and_crafts_space books_music_and_video_store performing_arts_venue arcade'.split())
C=set('b2b_service supplier_or_distributor manufacturer corporate_or_business_office wholesaler storage_facility shipping_or_delivery_service b2b_office_and_professional_service b2b_transportation_and_storage_service b2b_industrial_and_machine_service b2b_science_and_technology_service b2b_energy_and_utility_service services_and_business telecommunications_service shopping'.split())
CH=re.compile(r"(?<![a-z])(?:dunkin|cvs|walgreens|7.?eleven|mcdonald'?s\b|circle k|cumberland farms|honey dew|shaw'?s|dollar tree|gong cha|\bshell\b|sunoco|\bmobil\b|al prime|nexdine|sebasti.?ns|\bbank\b|\batm\b|h&r block|liberty tax|keller williams|coldwell|re/max|century 21|edward jones|state farm|allstate\b(?! (elec|care|env|plumb|roof|paint|clean|auto|glass|land))|farmers insurance|geico|jiffy lube|midas\b(?! tech)|valvoline|autozone|napa auto|advance auto|enterprise rent|u-haul|ups store|fedex|usps|post office|four points|sheraton|hilton|marriott|jersey mike|subway|domino|papa gino|starbucks|supercuts|planet fitness|orangetheory|anytime fitness|kumon|mathnasium|goldfish|great clips|t-mobile|verizon|xfinity|at&t|farmland$|bluebikes|redbox|bitcoin|coinstar|western union|moneygram|benjamin moore|ameriprise|northwestern mutual|raymond james|merrill|morgan stanley|new york life|santander|brightview|gentle dental|kindercare|extra space|\bvca\b|\bsubaru\b|\bgmc\b|mazda|\bford\b(?! chope| design)|\bhonda\b|ace hardware|golden nozzle|best friends pet|medi-weightloss|amedisys|amato'?s|anton's cleaners|\baveda\b|citizens b|citibank|aecom|amazon|securespace|brewster ambulance|world travel|flagstar|guaranteed ra|dinner detective|jiffy|classified realty|western union)",re.I)
NB=re.compile(r"\bschool\b|church|parish|town of|department|playground|\bpark\b|cemetery|memorial|house \(|house$|library|council on aging|food pantry|trust\b|condominium|association|foundation|\blodge\b|knights of|scout|pto\b|booster|club inc|post \d",re.I)
OWN=re.compile(r"allstate env|emily aarons|writing coach|bp eatery|best choice home insp|bernardi wood|independent honda|rhonda|coach 1\b|allstate care|tom's east side|lucey|j michaels salon|laura michaels|jessica ford|viking world|counsel (&|and) coach|recovery coach|regal coach|fairchild net|smokey'?s|carters hill|burlington sew|aaron'?s taco|chimney savers|michaels oil|jiffy mart|amato'?s liquor|bella noel|avalon (motel|hosp)|all tech|dom's post|square one pizza|kane'?s|mcr chiro|saugus eye|matthew crampton|hallmark dental|michele shaw|speedway weld|new shell lob|regis earth|cava muses|target (construction|appraisal)|buckle me baby|mike'?s honda|finish line product|ford painting|ian sherwin|carters dry|midas massage|andrew michaels|bj'?s upholst|sharon hilton|pals animal|avalon risk|nike african|allstate chiro|hallmark invest|convenience station|give (&|and) take conv",re.I)
MALL=re.compile(r"(?<![a-z])(?:piercing pagoda|dick's sporting|town fair tire|visionworks|mavis|\blowe'?s\b|floor (and|&) decor|la fitness|ethan allen|victoria'?s secret|elements massage|honey ?baked|champs sports|la-?z-?boy|bernie (&|and) phyl|big y\b|foot locker|cardsmart|american legion|hannoush|quick lane|stop (&|and) shop|bob's discount|\blids\b|f45|burger king|\bsavers\b|\bdsw\b|hot topic|harbor freight|110 grill|panera|pearle vision|wendy'?s\b(?! (fam|day))|raising cane|sullivan tire|five guys|skechers|goddard school|carter'?s\b|batteries plus|taco bell|tropical smoothie|wingstop|paper store|mattress firm|\bati physical|sephora|european wax|joint chiropractic|trader joe|petsmart|5\.11|massage envy|applebee|\bkfc\b|\bihop\b|home depot|buffalo wild|\bpetco\b|vitamin shoppe|\bww studio|weight ?watchers|salvation army|best buy|orange leaf|chipotle|charley'?s (cheese|phil)|keyme|bath (&|and) body|aeropostale|\bjourneys\b|claire'?s\b|zumiez|old navy|hollister|sherwin|jackson hewitt|nothing bundt|for eyes|oshkosh|lakeshore learning|russell cellular|wireless agent|hand (&|and) stone|all my sons|clear channel|kelly nissan|central rock gym|banfield|play it again|get in shape for women|\buno (pizz|chic)|toys ?.?r.? ?us|acrisure|senior helpers|walgreen co\b|ehrlich pest|randstad|\boptum\b|pearson prof|finance of america|new england rehabilitation|winchester (hospital|physician)|woburn dialysis|hogan tire|jn phillips|belknap white|\bnewpro\b|woburn jaguar|rotor rooter|raytheon|toyota auto parts|progressive insurance|dollar rent a|glass america|linc mechanical|hyatt|sonesta|safesplash|expedia cruise|fastsigns|\bfyzical|everbowl|the little gym|wild birds unl|ll flooring|pizza hut|^cava\b|\bames tools|\bdeltek|genji|pearson vue|sun (&|and) ski|metal supermarkets|new american funding|prosource|alphagraphics|home matters care|boost home health|lifestance|recruiting office|yamato transport|gei consultants|berkshire hathaway home|boston sports club|smart center|flagship motorcars|abercrombie|\bvuori|miniluxe|anthropologie|allmodern|bond vet|tommy bahama|skin laundry|kendra scott|\bgorjana|altar'?d state|\blevi'?s\b|\blush cosm|sweetgreen|legal c bar|legal sea|^apple$|free people|\bboloco|indochino|^casper\b|capital one|^rowan mark|eastern mountain|bluemercury|soft surroundings|\bchico'?s\b|vineyard vines|^j\.? ?jill|\bevereve|white house black|roosters men|lucky brand|hanna anders|paper source|it'?sugar|charlotte tilbury|eddie bauer|california pizza|\bfatface|\bglowbar|\bfaherty|wagamama|peet'?s coffee|\bivivva|muse paint|\btumi\b|sunrise of|mercedes-benz of|99 rest|\bhotworx|homewell|\basbury|state (&|and) liberty|oola bowls|\bsobol\b|davio'?s|j\.?p\.? licks|\bwahlburg|\bcarhartt|herb chambers|fuddruckers|k&g fashion|caff[eè] nero|goodwill|nuvia dental|fitness together|artis senior|shops at saugus|alloy personal|beltone|sunglass hut|spirit halloween|\bmac cosmetics|geek squad|coinme|lenscrafters|charlotte russe|\bsquare one\b|boss menswear|hugo boss|homegoods|auntie anne|\bsnipes\b|my salon suite|budget (car|truck)|bridgewell|club pilates|cpr cell|cell phone repair cpr|donuts? (i+|v?i*|iv|inc)\b.*(inc|llc)|donut (i+|v?i*) |macy'?s|h ?& ?m\b|zales|\bkay jewel|\bgnc\b(?! home)|gamestop|spencer'?s|pacsun|american eagle( outf.*| store.*)?$|\baerie\b|\bexpress\b.*mall|forever 21|\bgap\b|banana republic|old country buffet|olive garden|red lobster|outback|longhorn|texas roadhouse|chili'?s|tgi ?friday|cheesecake factory|dave (&|and) buster|\btarget\b|walmart|kohl'?s|marshalls|t\.? ?j\.? ?maxx|^burlington( coat.*| stores?.*)?$|ross dress|michaels\b(?!'? \w+ (salon|law))|jo-?ann( fabric.*|s|)$|staples|office depot|barnes (&|and) noble|\bulta\b|sally beauty|rite aid|\baldi\b|market basket|costco|bj'?s\b|sleep number|^jared\b( the| gall|$)|\bat&t|verizon|t-?mobile|sprint|cricket wireless|metro by|boost mobile|xfinity|comcast|redbox|blue ?rhino|minute ?key|exxon|\bgulf\b|\bcitgo|speedway|\bbp\b|lukoil|firestone( complete.*| auto.*| tire.*)?$|goodyear(?! elem)|monro\b|pep boys|meineke|maaco|aamco|hertz|\bavis\b|public storage|cubesmart|extra space|life storage|red roof|motel 6|super 8|holiday inn|hampton inn|comfort inn|days inn|quality inn|marines? recruit|aspen dental|convenientmd|carewell|afc urgent|quest diag|labcorp|fresenius|davita|clearchoice|tempur|crumbl|insomnia cook|krispy|jamba|panda express|sbarro|cinnabon|shake shack|smashburger|popeyes|chick-fil|sonic drive|dairy queen|baskin|ben (&|and) jerry|build-a-bear|yankee candle|torrid|lane bryant|jd sports|finish line|famous footwear|rainbow shops|^windsor( store.*| at .*| radio.*)?$|\bbuckle\b|swarovski|pandora jewel|warby|america's best|empire beauty|regis\b|hair ?cuttery|sport clips|floyd'?s 99|tide clean|fantastic sams|signature ?style|mastercuts|smartstyle|dollar general|family dollar|five below|petland|tractor supply|\brei\b|golf galaxy|guitar center|jiffy|safelite|u-?haul|penske|ryder|sunrun|vivint|servpro|servicemaster|stanley steemer|roto-?rooter|terminix|orkin\b|trugreen|merry maids|molly maid|two men and|1-?800|chamberlain (univ|coll)|primrose|aggregate industries|elizabeth grady|bay ?state physical|north shore physicians|federal realty|shred nations|vinted|world insurance|mass general|beth israel|lahey|tufts med|ups access|access point|gold'?s gym|crunch fitness|workout world|\bretro ?fitness|sylvan learn|code ninjas|kiddie academy|learning express|men'?s wearhouse|jos\.? a\.? bank|david'?s bridal|tuxedo by|things remembered|vera bradley|lululemon|athleta|^coach\b( outlet.*| store.*)?$|nine west|payless|sketchers|timberland\b|\bnike\b|adidas\b(?! print)|under armour|\bpuma\b|perfumania|sunglass|piercing pagoda|teavana|godiva|lindt|see'?s candies|gymboree|children'?s place|justice\b.*mall|disney|\blego\b|hallmark (?!law|elec|plumb|construct)|party city|big lots|christmas tree shop|bed bath|pier 1|cost plus|crate (&|and) barrel|pottery barn|west elm|williams.sonoma|raymour|jordan'?s furniture|ashley (furn|home)|rent-?a-?center|aaron'?s\b|intoxalock|smart start|lifesafer ignition|navy federal|service credit union|credit union\b|^alamo\b|iron mountain|\bnouria\b|cost cutters|ninety ?nine rest|easy clean carpet|radio ?shack|ecoatm|birkenstock|^minute ?clinic|stretchlab|edible arrange|o'?reilly auto|new york fried|national grid|d'?angelo grill|\brexel\b|laer realty|vna care|ocean state job|loyal companion|gallagher insur|irving oil|myeyedr|tcby|fisher auto parts|social security admin|papa john|thrifty car|national tire (&|and) battery|jenny craig|visiting angels|west marine|denny'?s\b|orange julius|saloncentric|cosmoprof|sola salon|freedom boat club|cambridge eye doc|liberty mutual|chargepoint|electrify america|comfort keepers|northeast electrical|friendly'?s\b(?! \w+ (llc|inc))|autopart international|true value|haffner'?s|guild mortgage|talbots|ubreakifix|kmart|francesca'?s|j\.? ?crew|life is good|cornerstone caregiving|aroma joe|hannaford|gentle giant mov|minuteman press|not your average joe|bertucci|b\.?good$|signarama|f\.? ?w\.? webb|firstlight home|regina pizz|ellie mental|mr\.? ?beast|^crave$|^fye$|abc supply|chuck e|carmax|bayada|brightstar|caliber coll|cinemark|einstein bros|first student|gentiva|just tires|kay jewel|jcpenney|miracle-?ear|modern acupun|newbury comics|one day doors|pure barre|qdoba|red robin|red wing shoe|restopros|restoration 1|right at home|robert half|sam'?s club|sky zone|sun tan city|sunbelt rent|the good feet|tint world|title boxing|total wine|whole foods|wayback burger|playa bowls|uptown cheap|children'?s orchard|safe harbor marina|drybar|deka lash|buff city|homesense|sierra trad|nordstrom|l\.? ?l\.? ?bean|sola studio|builders firstsource|fastenal|ferrellgas|veolia|^ge company|general electric|altitude trampoline|usa vein|perfect dental|bilh |mass general|shields (mri|health)|kona ice|kung fu tea|wag n wash|pet supplies plus|capital grille|best western|la quinta|fairfield (inn|by)|atria senior|benchmark senior|care ?one\b|cookie monstah|carpet one|pressed cafe|the common man|t-?bones great|tuscan (brands|kitchen|market)|xfinity|mr\.? appliance|nascar refuel|dr\.? vinyl|ups alliance|united mayflower|sotheby'?s|compass (real|realty)|exp realty|coco,? early|appleton eye|loansnap|envoy mortgage|total mortgage|crosscountry mort|salem five|william raveis|institution for savings|bright horizons|little sprouts|huntington learning|\bavalon\b)",re.I)
LOC=re.compile(r'//(www\.)?(locations?|stores?|local|restaurants|office|offices)\.|/(stores?|locations?|store-locations?|store-locator|storelocator|clubhome|kiosks?)[/.]|/(ma|massachusetts|nh|new-hampshire)/'+lows+r'|utm_source=.{0,20}(yext|gmb|google)',re.I)
DIR=re.compile(r'hub\.biz|trustthisbiz|saugus\.net|chamberofcommerce|manta\.com|birdeye|mapquest|yellowpages|bizapedia|^g\.co$|bit\.ly|google\.',re.I)
PUB=re.compile(r"^city of |^n/a$|county district|irish american club|market street (south|retail)|voter reg|cemetery|playground|\bpark$|youth (&|and) rec|\bfield$|fish (&|and) game|e-? ?z-? ?pass|middle school|elementary|little league|senior center|housing authority|\brmv\b|registry of motor|\btown of|police|fire dep|\bdpw\b|\bvfw\b|rod (&|and) gun|commuter|\bmbta\b|public (library|school)|recreation dep|branch library|\blibrary$|\bymca\b|\bywca\b|catholic charities|refugee council|red cross|community health center|sheriff|district attorney|superior court|commonwealth of|community college|national park serv|national guard|public schools|high school|school district|^historic new england|elks|masonic|knights of columbus|city hall|state university|state college$|salem state|spaulding (hosp|rehab|out)|essex museum|rehabilitation commission|congress street hospital$|behavioral health center|northeast hospital corp|encompass health|shaughnessy.?kaplan|endicott college|montserrat college|developm?e?mental services|castle college|state grange|anna jaques|beverly hospital|addison gilbert|parkland medical|salem hospital|north shore medical center|jehovah|baptist|congregational|charging station|donation (drop|center)|\bpathways for child|community action|"+lows+r" (center|branch|station)$",re.I)
SOC=re.compile(r'\.as\.me|facebook\.|instagram\.|yelp\.|linktr|doordash|grubhub|ubereats|toasttab|slicelife|clover\.com|seamless|opentable|vagaro|booksy|styleseat|schedulicity|mapquest|yellowpages|google\.|tripadvisor|healthgrades|zocdoc|psychologytoday|linkedin|menufy|beyondmenu|chownow|square\.site|thumbtack|houzz|angi\.|nextdoor|glossgenius|fresha|mindbodyonline',re.I)
FREE=re.compile(r'wixsite|weebly\.com|business\.site|godaddysites|wordpress\.com|blogspot|webs\.com|homestead|tripod|angelfire|site123|sites\.google|netfirms|yolasite|jimdo',re.I)

# From Peabody, Medford and Malden. Kept on lines of their own, so two chats can add names without a clash.
_or=lambda r,x:re.compile(r.pattern+'|'+x,re.I)
OWN=_or(OWN,r"alamo roast|easy clean carpet|allstate power|michaels limo|precision collision repair|simply lawn care|off road motor sports|ford tavern|modern hardware|hallmark adjustment|bodhi wireless")
MALL=_or(MALL,r"^bmw$|colonial volkswagen|york kia|grava mitsu|iloveki?c?kboxing|thrive pet health|biological specialty|\bmini of |lamborghini|harvard vanguard|\bdialysis\b|at nordstrom|\bmr\.? handyman|ryan family amusements")
PUB=_or(PUB,r"\bat tufts|steve tisch|^jackson gym$|haskell hall|^richardson house$|institute for global lead|after school program|instructional rounds|law enforcement action|ames and lunder|division on addiction|^my ombudsman|hibernian club|neagle apartments|^commerce place$|bryant terrace|ledgewood estates|malden emergency center|^emerge$")

# From the ten new towns: Winchester, Burlington, Andover, North Andover, Methuen, Dracut, Billerica, Waltham, Lexington, Tewksbury.
MALL=_or(MALL,r"^porsche\b|cold stone cream|relax the back|everything but water|extended stay|\[?solidcore|eileen fisher|^h mart\b|marc jacobs|aritaum|harris miller miller|keystone dental|medspa ?810|archadeck|l'?occitane|lacrosse unlimited|cvca cardiac|^lovisa\b|\bstantec\b|^showcase$|alex (&|and) ani\b|leggings place|lxrandco|just cozy|j\.? ?mclaughlin|sni companies|the drip bar|john galt staffing|\bentegee|ips integrated|eggholic|a\.? ?w\.? chesterton|\bblimpie\b|smyly buick|^kw-|main street toyota|^era home|tiaa wealth|eagle strategies|third financial partners|enhabit home|griswold home care|^wingate (at|nursing)|mayo medical lab|transperfect|cambridge mutual fire|mutual fire insurance assoc|sloan valve|alku tech|steward medical|cmit solutions|fusion learning|green home solutions|bridges by epoch|\bat rate \(nmls|^rdk engineers|putnam invest|youville hospital|^eaves burl|associated home care|^comsol\b|^altran|spectral sciences|^boston properties|^microsoft\b|^vmware|^aetna$|carnival hotels|smile ?direct|kohler store|flexion therap|^circor|^centra tech|expetec|^miracle ear|groups recover|^myomo|^astrion|^tilebar|hollywood tans|comparion ins|wells fargo|mark e\.? salomone|9 ?round fit|xtend barre|partners healthcare|^archer hotel|^object design|^iovations|^linkedin|^home ?health plus|brigham community|home helpers home|^curves\b|primerica|^colonial life|^cruise planners|pentucket medical|massachusetts general|^lowell general|whittier (rehab|medical)|johnson matthey|us radiology|^compassus|^lifoam|edgewood retirement|new fed mortgage|carquest|curriculum associates|morphotrust|objet geometries|superconducting sys|house of harley|^btu engineering|3m touch|^pennoni assoc|seniors helping seniors|massachusetts eye (&|and) ear|visiting nurse assn|equity prime mortgage|clark chrysler|physicians network|xpress car (&|and) truck|^takeda|^bae systems|boston children.?s hosp|cliftonlarson|reproductive science center|^atlas travel int|^youville place|^pa consulting|^johnson paint$|springboard education|^tiax\b|^zip realty|^quigley sci|^tepha\b|^biotang|^ira (toyota|motor|lexus|subaru)|autofair|weed man lawn|children of america|^emeritus at|knowledge beginnings|^dewolfe new england|^affco$|peterbilt|^peregrine.?s landing|^maristhill|mspca|^smg women|^care\.com|smith barney|dentsply|bbn genuity|qinetiq|^sigmatel|plessey micro|senior whole health|simpson gumpertz|home properties boston|movement mortgage|^toyota workshop|nylife|epic health serv|work out world|advantaclean|caritas home|^realty executives$|^sunlight solar|^waltham behavioral health")
PUB=_or(PUB,r"winchester housing corp|^main st$|^home$|^48 mt vernon|^dascomb r(oa)?d (park|project)|^the dascomb road|^01810$|^andover, ma$|water treatment plant|^brookside (at andover|estates)|paresky commons|phillips academy|seminary|national heritage area|^200 brickstone|^25 (corporate|burlington mall)|^3 van de graaff|^headquarters$|burlington ambulance|massachusetts oil heat|^grandview commons|^burlington country club|andover sportsmen|bert hammel|robert lehman art|^deegan hall|^osgood landing|^1600 osgood|soccer field|^skilled nursing facility|st michael.?s youth|hermann youth|^555 turnpike st|^bni business|^jri\b|^wheeler village|^great woods estates|dracut access tele|^wildwood condo|trombly school bus|recreation complex|cemetar?y|honor platoon|softball fields|board of health|^princeton at|nashoba learning|suicide prevention|cub scouts|^regency at|^delmont estates|heritage heights|russell farms|kids count preschool alumni|^methuen wave|(division|department) of .* at lexington|contact lens service at|battle road visitor|landlocked forest|^lexington armory|^lexington green$|^lexington house$|^retirement home$|^funland$|massell quad|linsey pool|residence hall|brandeis|animal control|girls? scouts?|auxiliary firefighters|association of realtors|^see program$|gastroenterology association|^good neighbor project|medical office building|mt\.? auburn hosp|children.?s hospital|lawrence general hosp|bentley (univ|college)|bottle (&|and) can return")
# Doctors and offices inside a hospital: its web page is their web page.
HOSP={'burlington':r"^41 (burlington )?mall r",'winchester':r"^41 highland",'methuen':r"^70 east st",'waltham':r"^(9 hope ave|(40|52) (2nd|second) ave)",'lexington':r"^(16 hayden|482 bedford)",'tewksbury':r"^365 east st"}.get(low)

def site(b):
    best=None
    for u in b['sites'][:2]:
        h=up.urlparse(u).hostname or ''
        if DIR.search(h): r=(0,'none','no website found, just a listing on '+h.replace('www.',''))
        elif SOC.search(h): r=(0,'none','only a '+h.replace('www.','')+' page')
        else:
            d=D.get(u); 
            if not d: continue
            c=d['code'];n=N.get(h)
            if c in('000','502') and n in('NXDOMAIN','NOADDR'): r=(0,'dead','domain gone: '+h)
            elif c in('403','429','401','503','409','000','502','500','400','301','302','530','522'):
                r=(5,'security','security certificate broken') if 'certificate' in d['err'] or 'SSL' in d['err'] else (None,'check',f'could not load ({c})')
            elif c in('404','410'): r=(4,'dead','page not found: '+h)
            elif d.get('bot'): r=(None,'check','blocked the automatic check')
            elif 'plesk' in d['title'].lower() or 'default' in d['title'].lower() and 'page' in d['title'].lower(): r=(4,'dead','blank hosting page, no site')
            elif d['parked']: r=(4,'dead','parked / placeholder page')
            else:
                s=100;w=[]
                fh=up.urlparse(d['final']).hostname or h
                if SOC.search(fh): r=(0,'none','redirects to '+fh); 
                else:
                    if not d['viewport']: s-=45;w.append('not mobile friendly')
                    if d['final'].startswith('http:'): s-=20;w.append('no https')
                    if d['copy'] and d['copy']<=2021: s-=min(35,10+3*(2021-d['copy']));w.append(f"copyright {d['copy']}")
                    if d['frames'] or d['flash']: s-=40;w.append('frames/Flash')
                    if d['font']>5 or (d['tables']>8 and not d['viewport']): s-=20;w.append('1990s-style code')
                    if FREE.search(fh): s-=25;w.append('free-builder address')
                    if d['text']<400: s-=5 if d['js']>8 else 15; w.append('almost no text') if d['js']<=8 else None
                    if not d['title']: s-=10;w.append('no page title')
                    r=(max(s,5),'live',', '.join(w) or 'looks modern')
        rank=-1 if r[0] is None else r[0]
        if best is None or rank>(-1 if best[0] is None else best[0]) : best=r if not(best and best[1]=='live' and r[0] is None) else best
    return best or (0,'none','no website found')

KW=[(r'construct|remodel|roof|plumb|electric|hvac|heating|landscap|lawn|paint|fence|masonry|garage door|floor|carpentr|handyman|clean|gutter|paving|tree |concrete|window|kitchen|siding|drywall|plaster','home_service'),(r'salon|hair|barber|nail|lash|brow|beauty|spa\b|skin','personal_or_beauty_service'),(r'auto|car wash|tire|towing|collision|motors','automotive_service'),(r'pizza|restaurant|cafe|grill|sushi|bakery|catering|deli\b','restaurant'),(r'dental|dentist|orthodon','dental_clinic'),(r'law |attorney|legal','legal_service'),(r'realt|real estate|homes','real_estate_service'),(r'insur|tax|account|cpa|financ|wealth|mortgage','financial_service'),(r'yoga|fitness|gym|dance|martial|karate','gym'),(r'pet|dog|groom|vet','animal_or_pet_service'),(r'daycare|day care|preschool|child','preschool'),(r'photo|design|print|market|media','design_service'),(r'therap|massage|chiro|wellness','wellness_service')]

for b in B:
    if not b['cat'] or b['cat']=='corporate_or_business_office':
        for r_,c_ in KW:
            if re.search(r_,b['name']+' ',re.I): b['cat']=c_;break
        else: b['cat']=b['cat'] or 'corporate_or_business_office'
    n=b['name'];c=b['cat']; weak=b['sources'] in(['federal loan record'],['IRS nonprofit list'])
    chain=not OWN.search(n) and bool(CH.search(n) or MALL.search(n) or any('aspendental' in u for u in b['sites']) or (b['brand'] and (CH.search(b['brand']) or any(LOC.search(u) for u in b['sites'])))); non=bool(PUB.search(n)) or bool(HOSP and re.search(HOSP,b['addr'] or '',re.I)) or bool(NB.search(n)) and not(c in A or c in P) or c=='civic_organization'
    t,wy=('D','closed') if b['status']=='permanently_closed' else ('D','chain') if chain else ('D','not a website buyer') if non or c not in A|P|C else ('C','2020-21 record only, may be closed') if weak else ('A','customers search for this') if c in A else ('B','website builds trust') if c in P else ('C','sells mostly to other businesses')
    b.update(tier=t,tier_why=wy); b['site_score'],b['site_state'],b['site_note']=site(b)
# ---- 5. a second look: some have a working site at another address, and some only looked broken to a robot
FM=re.compile(r'gmail|yahoo|hotmail|aol|comcast|verizon|outlook|icloud|msn|live\.com|att\.net|gmal|me\.com|rcn|sbcglobal|ymail|mac\.com|earthlink')
def mail(b):
    """The first address that is plainly the business's. A Gmail or Yahoo one with nothing of the business's name in it is somebody's own, and the list is public."""
    n=re.sub(r"['’`]",'',b['name'].lower()); w=[x[:5] for x in re.findall(r'[a-z]{3,}',n) if x not in('the','and','inc','llc')]; ini=''.join(x[0] for x in re.findall(r'[a-z0-9]+',n))[:3]
    for e in b['emails']:
        l,_,d=e.partition('@'); l=re.sub(r'[^a-z]','',l.lower())
        if d and (not FM.search(d.lower()) or any(x in l for x in w) or len(ini)>2 and ini in l): return e
    return ''
def cands(b):
    w=re.sub(r"['’`]",'',b['name'].lower()).replace('&',' and '); w=re.sub(r'\b(inc|llc|llp|pc|corp|co|ltd|dmd|dds|md)\b\.?',' ',w); w=re.sub(r'[^a-z0-9 ]',' ',w).split()
    nw=[x for x in w if x not in('of','at','in',*LOWS,ST.lower(),'the')]; s=[]
    for e in b['emails']:
        d=e.split('@')[-1].lower()
        if d and not FM.search(d): s.append(d)
    j=''.join(w); k=''.join(nw)
    if len(k)>=6: s+= [j+'.com',k+'.com',k+ST.lower()+'.com',k+low.replace(' ','')+'.com',low.replace(' ','')+k+'.com']
    old={re.sub(r'^https?://(www\.)?','',u).split('/')[0].lower() for u in b['sites']} if b['site_state']=='dead' and 'gone' in b['site_note'] else set()
    return [x for x in dict.fromkeys(s) if x not in old and len(x)<50][:6]
def chk(t):
    i,d=t
    p=subprocess.run(['curl','-sSL','--compressed','-m','7','--connect-timeout','4','-A','Mozilla/5.0 (X11; Linux x86_64) Chrome/140 Safari/537.36','-w','\n@@%{http_code} %{url_effective}','https://'+d],capture_output=True)
    o=p.stdout.decode('utf8','ignore');h,_,m=o.rpartition('\n@@');c,_,f=m.partition(' ');l=h.lower();b=G[i];ph=[re.sub(r'\D','',x) for x in b['phones']];dg=re.sub(r'\D','',h)
    st=(b['addr'] or '').lower().split(',')[0]; st=' '.join(st.split()[:2])
    hit=[]
    if any(x and x in dg for x in ph): hit.append('phone')
    if any(z in l for z in ZIPS) or re.search(r'(?<!north )'+lows+r',?\s*'+stre,l): hit.append('town')
    if len(st)>5 and st in l: hit.append('street')
    return i,d,c,f,hit,'name="viewport"' in l
G=[b for b in B if b['tier']!='D' and b['site_state'] in('none','dead')]
T=[(i,d) for i,b in enumerate(G) for d in cands(b)]; AD=J('alt.json') if have('alt.json') else {'dns':{},'try':{}}; t0=time.time()
def slow(ex,f,L,k):   # save as we go, stop at 40 seconds and pick up next time
    for z in range(0,len(L),240):
        if time.time()-t0>40: json.dump(AD,open(R+'alt.json','w')); print('more to do, run again',len(L)-z); sys.exit(3)
        for r in ex.map(f,L[z:z+240]): k(r)
with cf.ThreadPoolExecutor(40) as ex:
    slow(ex,dns,sorted({d for _,d in T}-set(AD['dns'])),lambda r:AD['dns'].update([r]))
    qk=lambda i:G[i]['name'].lower()+'|'+(G[i]['addr'] or '')
    slow(ex,chk,[(i,d) for i,d in T if AD['dns'].get(d)=='OK' and qk(i)+'|'+d not in AD['try']],lambda r:AD['try'].update({qk(r[0])+'|'+r[1]:[r[1],r[3],r[4],r[5]] if r[2]=='200' and r[4] else 0}))
json.dump(AD,open(R+'alt.json','w')); res={}
for i,d in T:
    v=AD['try'].get(qk(i)+'|'+d)
    if v and qk(i) not in res: res[qk(i)]=v
print(len(G),'without a site,',len(T),'addresses tried,',len(res),'found')
json.dump([dict(n=b['name'],u=u) for b in B if b['tier']!='D' for u in b['sites'][:2] if b['site_state'] in('dead','check','security') or b['site_state']=='live' and b['site_score']<75],open(R+'look.json','w'))
LK=J('looked.json') if have('looked.json') else {}
for b in B:
    al=res.get(b['name'].lower()+'|'+(b['addr'] or ''))
    if al and b['site_state'] in('none','dead') and not re.search(r'houzz|24hourlocksmiths|bangsome|yelp|facebook',al[1]):
        b['site_score'],b['site_state'],b['site_note']=(80,'live','newer site found, works on phones') if al[3] else (50,'live','newer site found, not mobile friendly'); b['sites'].insert(0,al[1]); continue
    v=[LK[u] for u in b['sites'][:2] if u in LK]
    if not v or b['tier']=='D': continue
    good=[x for x in v if x['s']=='ok' and x['l']>200]; st=b['site_state']; put=lambda *x:b.update(site_score=x[0],site_state=x[1],site_note=x[2])
    if good and st in('dead','check','security'): put(90,'live','looks modern') if good[0]['m'] else put(50,'live','not mobile friendly')
    elif good and st=='live' and good[0]['m'] and 'not mobile friendly' in b['site_note']: put(80,'live',b['site_note'].replace('not mobile friendly','works on phones'))
    elif any(x['w']=='under construction' for x in v) and st!='dead': put(0,'dead','under construction')
    elif any(x['c'] in(404,410) and x['l']<1500 or x['w'].startswith('parked') for x in v) and not good and st in('check','security','live') and len(b['sites'])==1: put(0,'dead',next(x['w'] for x in v if x['w']))
# ---- 6. the same rows as Wakefield
RX=lambda s:re.compile(s,re.I)
NAME=[(7,RX(r"\bdent(al|ist|istry)|d\.?\s?m\.?\s?d\b|\bd\.?d\.?s\b|orthodon|endodon|periodon|\bm\.\s?d\b|pediatric|optom|\beye ?care|podiat|family medicine|dermatolog|internal medicine|primary care")),
(8,RX(r"chiropra|massage|therap|counsel|psych|\blmhc\b|\blicsw\b|acupunc|reiki|healing|mental health|behavioral|holistic|mindful|body ?work")),
(10,RX(r"\bhair|\bnails?\b|barber|beauty|\bspa\b|\bskin|\blash|\bbrows?\b|tanning|esthetic|aesthetic|tattoo|makeup|\bsalon\b|haircut|waxing")),
(6,RX(r"\bdanc|karate|martial|gymnast|\bcheer|\byoga|pilates|fitness|\bswim|\btutor|\bcrossfit|\bgym\b|taekwondo|jiu|boxing|music (school|lesson|studio)|wakefield music|personal train|child ?care|day ?care|preschool|learning center|cycling")),
(1,RX(r"pizz|\bdeli\b|\bdiner\b|donut|dunkin|bakery|bakeshop|\bcakes?\b|cookie|ice cream|coffee|\bcafe\b|\bboba|bagel|\bsubs?\b|sandwich|roast beef|burger|\bwings?\b|concession|hot dog|\bfranks\b|sweets|creamery|smoothie|juice|bread|catering")),
(2,RX(r"\bauto\b|autom|collision|\btires?\b|towing|transmission|car wash|\bmotors?\b(?! vehicle regis)|mechanic\b|detailing|car care|car service|\bmuffler|\bbrakes?\b|inspection station|truck repair|auto ?body")),
(5,RX(r"\bmoving\b|\bmovers?\b")),
(3,RX(r"plumb|heating|hvac|\bmechanical\b|electric(al|ian)?\b|roof|air condition|\bcooling|boiler|refrigerat|\boil co|solar|drain|sewer|generator")),
(4,RX(r"paint|landscap|carpent|mason|construct|contract|remodel|plaster|\btiles?\b|floor|kitchen|cabinet|clean(ing|ers?)\b|\bfenc|\btree\b|paving|concrete|builder|restoration|\bwindows?\b|handyman|\blawn|home improve|general services|drywall|siding|gutter|granite|woodwork|\binterior|excavat|chimney|insulation|janitor|\bmaid|junk|property maint")),
(9,RX(r"\blaw\b|attorney|\besq\b|\bcpa\b|account(ing|ant)|\btax\b|insurance|financial|engineer|\bsurvey|architect|wealth|mortgage|\blegal\b|bookkeep|\bp\.\s?c\b")),
(11,RX(r"liquor|package store|\bflorist|\bflowers?\b|\bgifts?\b|jewel|boutique|pharmacy|convenience|smoke shop|\bwine|\bvariety\b|\bmart\b|\bstore\b|consign|thrift|comics|\btoys?\b|\bframing|\bvape"))]
CAT={'Restaurant':0,'Bar':0,'Lounge':0,'Food and drink':0,'Alcoholic beverage venue':0,'Casual eatery':1,'Coffee shop':1,'Cafe':1,'Fast food restaurant':1,'Smoothie juice bar':1,'Food truck stand':1,
'Automotive service':2,'Auto dealer':2,'Vehicle dealer':2,'Vehicle parts store':2,'Gas station':11,'Home service':4,'Building or construction service':4,
'Gym':6,'Sport or fitness facility':6,'Fitness studio':6,'Specialty school':6,'Preschool':6,'Tutoring service':6,'Sport or recreation club':6,
'Dental clinic':7,'Vision or eye care clinic':7,'Primary care or general clinic':7,'Medical service':7,'Pediatric clinic':7,'Specialized health care':7,'Reproductive perinatal and womens care':7,'Health care':7,
'Wellness service':8,'Complementary and alternative medicine':8,'Behavioral or mental health clinic':8,'Physical medicine and rehabilitation':8,
'Attorney or law firm':9,'Legal service':9,'Financial service':9,'Personal or beauty service':10}
FOOD={'Restaurant','Casual eatery','Coffee shop','Cafe','Fast food restaurant','Food truck stand','Smoothie juice bar'}
def kind(a):
    n,t=a['n'],a['t']
    if t in('Automotive service','Auto dealer','Vehicle dealer','Vehicle parts store'): return 2
    if t in FOOD:
        if re.search(r'nursing|rehab|school|cafeteria|healthca|\bcare\b',n,re.I): return 12
        if t=='Restaurant' and re.search(r'\bmart\b|variety|convenn?ien',n,re.I): return 11
        return 1 if NAME[4][1].search(n) or CAT[t]==1 else 0
    if t in('Dental clinic','Attorney or law firm'): return CAT[t]
    if a['c']=='RED' and re.search('civic|park|school|government|worship|library|historic|community|station|lake|playground',t,re.I): return 12
    for i,r in NAME:
        if r.search(n): return i
    if t in CAT: return CAT[t]
    if re.search(r'\bstore\b|market',t,re.I): return 11
    return 12
def prob(w):
    f=w.split(';')[0].lower()
    if 'under construction' in f: return 'uc'
    if re.search(r'blocked our check|could not load|website did not load twice',f): return 'ask'
    if re.search(r'looks modern|fine on phones|works on phones|part of a larger',f): return 'fine'
    if re.search(r'only an? \S+ page',f): return 'page'
    if re.search(r'error|suspend|not found:|domain gone|parked|placeholder|blank hosting|does not load|website is gone|website is broken|only error code|certificate broken',f): return 'down'
    if re.search(r'no website|no working website',f): return 'none'
    if re.search(r'mobile friendly|https|almost no text|copyright|s-style|dated|flash|not fit phones|terrible|tiny on a phone|cramped|cut off|broken on phones|page title|free-builder|no address or hours|website is from',f): return 'old'
    return 'ask'
fp=lambda p:f'({p[:3]}) {p[3:6]}-{p[6:]}' if len(p)==10 else p
nice=lambda c:(c or '').replace('_',' ').capitalize(); f1=lambda l:(l or [''])[0]
NM=collections.defaultdict(list)
for i,b in enumerate(B): NM[nk(b['name'])].append(i)
O=[];FA=[]
for i,b in enumerate(B):
    s,k,t=b['site_score'],b['site_state'],b['tier']
    col='RED' if t=='D' else 'CHECK' if k=='check' else ('YELLOW' if (s or 0)<60 else 'RED') if t=='C' else 'GREEN' if s<=45 else 'YELLOW' if s<75 else 'RED'
    O.append(dict(n=b['name'],c=col,r=t,t=nice(b['cat']),w='; '.join(x for x in [b['site_note'],b['tier_why'] if t in 'CD' else ''] if x),a=b['addr'],k='Not yet',p=fp(f1(b['phones'])),e=mail(b),u=f1(b['sites'])))
    if len(LOWS)>1 and b.get('ct'): O[-1]['ct']=b['ct']
    O[-1]['i'],O[-1]['q']=kind(O[-1]),prob(O[-1]['w'])
    o={}; rows=[r for n in {re.sub(r'\W+',' ',b['name'].upper()).strip()} for r in LN.get(n,[])] or [r for L in LN.values() for r in L if nk(r['BorrowerName'])==b['key'] and any(r['NAICSCode'] in x for x in b['notes'])]
    q=[re.match(r'NAICS (\d+), (\d+) jobs',x) for x in b['notes']]; q=[x for x in q if x]
    if q: j=max(int(x[2]) for x in q); o['z']=1 if j<=1 else 2 if j<=10 else 3 if j<=50 else 4; o['n']=q[0][1]
    if rows:
        pay=max(float(r['CurrentApprovalAmount'] or 0)*12/(3.5 if r['ProcessingMethod']=='PPS' and r['NAICSCode'].startswith('72') else 2.5) for r in rows); o['p']=1 if pay<75000 else 2 if pay<400000 else 3
        if any(r['BusinessAgeDescription'].startswith('New') for r in rows): o['y']=1
    so=[x for x in b['socials'] if re.search(r'facebook\.com|instagram\.com',x)]
    if so: o['s']=so[0].split('?')[0]
    if 'map data' in b['sources']: o['o']=2 if b['conf']>=.9 else 1
    if b['status']=='permanently_closed': o['x']=1
    if b['brand'] or any(r['FranchiseName'] for r in rows): o['b']=1
    if any(r['FranchiseName'] for r in rows) and 'chain' not in O[-1]['w'] and not OWN.search(b['name']): O[-1].update(c='RED',r='D',w=O[-1]['w']+'; chain')
    if b['sources']==['federal loan record']: o['l']=1
    if len(NM[nk(b['name'])])>1: o['t']=[x for x in NM[nk(b['name'])] if x!=i]
    FA.append(o)
json.dump(dict(town=TOWN,all=O,facts=FA),open(R+'town.json','w')); print(len(O),collections.Counter(b['site_state'] for b in B),'to look at in a browser',len(J('look.json')),collections.Counter(k for o in FA for k in o))
