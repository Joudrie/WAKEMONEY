// Fills in the columns for every business, scores each one and puts the best first.
//   node tools/columns.mjs                    private/all.json + calls.json + facts.json + towns.json -> all.json, calls.json, cols.json
//   node tools/columns.mjs add town.json      first puts in a new town made by tools/town.py (or swaps in a fresh copy of it), then scores everything
// Every town gets the same columns and the same points. The points are our best guess until owners start answering.
import { readFileSync as rd, writeFileSync as wr } from 'node:fs';
import { join } from 'node:path';
const P = join(import.meta.dirname, '..', 'private'), J = f => JSON.parse(rd(join(P, f), 'utf8'));
let A = J('all.json'), F = J('facts.json'); const C = J('calls.json'), L = C.days.flatMap(d => d.l), TOWNS = J('towns.json');
if (process.argv[2] == 'add') {
  const D = JSON.parse(rd(process.argv[3], 'utf8')), T = TOWNS.findIndex(t => t.n == D.town); if (T < 1) throw new Error('Put ' + D.town + ' in private/towns.json first.');
  const keep = A.map((a, i) => (a.tn || 0) == T ? -1 : i).filter(i => i >= 0), to = new Map(keep.map((i, j) => [i, j])), n = keep.length, key = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  F = keep.map(i => { const f = { ...F[i] }; if (f.t) { f.t = f.t.filter(j => to.has(j)).map(j => to.get(j)); if (!f.t.length) delete f.t; } return f; }); A = keep.map(i => A[i]); for (const b of L) b.i = to.get(b.i);
  const at = {}; A.forEach((a, i) => (at[key(a.n)] ||= []).push(i));
  D.all.forEach((a, i) => { const f = D.facts[i], t = (f.t || []).map(j => j + n), same = at[key(a.n)] || []; a.tn = T; if (same.length && !/chain|not a website/.test(a.w)) { t.push(...same); if (same.some(j => a.p && A[j].p == a.p)) f.d = 1; } if (t.length) f.t = t; A.push(a); F.push(f); });
  wr(join(P, 'facts.json'), JSON.stringify(F));
}
const LEAD = new Map(L.map(b => [b.i, b])), BUSY = TOWNS.map(t => new RegExp(`^(${t.busy})$`));

// ---- What each kind of business is like. All of this row is a guess by type.
// name, one new customer is worth 1-3, how customers come 0-4, how people find them 0-3, usual size 1-4, days of cash, best time
const WALK = 0, BOOK = 1, HOUSE = 2, BIZ = 3, SEARCH = 0, WORD = 1, DRIVE = 2;
const KIND = [
  ['Restaurant', 1, WALK, WORD, 2, 16, 'January, when it’s slow'], ['Takeout, bakery, cafe', 1, WALK, DRIVE, 2, 16, 'January, when it’s slow'], ['Garage, body shop', 2, BOOK, SEARCH, 2, 18, ''], ['Car or parts dealer', 3, WALK, SEARCH, 3, 19, ''],
  ['Plumber, electrician, heating, roofer', 3, HOUSE, SEARCH, 2, 20, 'Cold weather now, roofs in spring'], ['Remodeler, builder', 3, HOUSE, WORD, 2, 20, 'Winter, before spring jobs'], ['Painter, yard, cleaning, home help', 2, HOUSE, SEARCH, 2, 20, 'Winter, before spring jobs'], ['Mover, driver, towing', 2, HOUSE, SEARCH, 2, 18, 'Before May'],
  ['Classes, gym, dance', 2, BOOK, SEARCH, 2, 21, 'Now, for January sign-ups'], ['Daycare, preschool', 3, BOOK, WORD, 3, 21, 'January, for fall sign-ups'], ['Dentist', 2, BOOK, SEARCH, 3, 30, ''], ['Doctor, clinic', 2, BOOK, SEARCH, 3, 30, ''], ['Home care, senior living', 3, HOUSE, SEARCH, 3, 30, ''],
  ['Chiropractor, massage, wellness', 2, BOOK, SEARCH, 1, 30, 'January'], ['Counselor, therapist', 2, BOOK, SEARCH, 1, 30, ''], ['Lawyer', 3, BOOK, SEARCH, 2, 33, ''], ['Accountant, bookkeeper', 2, BOOK, WORD, 2, 33, 'After April 15'], ['Insurance, money advice', 2, BOOK, WORD, 2, 33, ''], ['Architect, engineer, design', 3, BOOK, WORD, 2, 33, ''],
  ['Hair, nails, barber, spa', 2, BOOK, WORD, 2, 21, 'January, after the holidays'], ['Shop', 1, WALK, DRIVE, 2, 19, 'January, after the holidays'], ['Gas, corner store, liquor', 1, WALK, DRIVE, 2, 19, ''], ['Real estate agent', 3, BOOK, WORD, 1, 33, 'Winter, before spring sales'], ['Property manager, landlord', 3, BIZ, WORD, 2, 33, ''], ['Pet care', 2, BOOK, SEARCH, 2, 21, ''],
  ['Photo, music, events', 2, BOOK, SEARCH, 1, 21, 'January, for summer dates'], ['Dry cleaner, laundry', 1, WALK, DRIVE, 2, 21, ''], ['Printing, signs, shipping', 2, WALK, SEARCH, 2, 33, ''], ['Hotel, storage, rentals', 2, BOOK, SEARCH, 2, 27, ''], ['Travel', 2, BOOK, SEARCH, 2, 27, 'January'], ['Tech, consulting, office', 3, BIZ, WORD, 2, 33, ''], ['Maker, supplier', 3, BIZ, WORD, 3, 27, ''], ['Something else', 2, BOOK, SEARCH, 2, 27, ''], ['Not sure what they do', 2, BIZ, WORD, 2, 27, ''], ['Not a business to sell to', 1, WALK, WORD, 2, 27, '']];
const K = Object.fromEntries(KIND.map((k, i) => [k[0], i])), kn = s => { const i = KIND.findIndex(k => k[0].startsWith(s)); if (i < 0) throw new Error(s); return i; };
// The government's industry number is the best clue, then the name, then the map's own type.
const CODE = [[/^7225|^7223|^7224/, a => a.i == 1 ? 'Takeout' : 'Restaurant'], [/^2381[6]|^2382[12]/, 'Plumber'], [/^236|^2381|^2383|^2389|^4442/, 'Remodeler'], [/^23832|^5617[23]/, 'Painter'], [/^8111/, 'Garage'], [/^441/, 'Car'], [/^48[45]|^4922|^4889|^4884/, 'Mover'], [/^7139|^6116|^7131/, 'Classes'], [/^6244/, 'Daycare'], [/^6212|^3391/, 'Dentist'], [/^6211|^6214|^6215|^6219|^622/, 'Doctor'], [/^6216|^623|^6241/, 'Home care'], [/^62133|^62142/, 'Counselor'], [/^6213/, 'Chiropractor'], [/^5411/, 'Lawyer'], [/^5412/, 'Accountant'], [/^52/, 'Insurance'], [/^5413|^5414/, 'Architect'], [/^8121/, 'Hair'], [/^4453|^4471|^44512/, 'Gas'], [/^44|^45/, 'Shop'], [/^5312/, 'Real estate'], [/^531/, 'Property'], [/^81291/, 'Pet'], [/^54192|^7111|^7115|^5121/, 'Photo'], [/^8123/, 'Dry'], [/^3231/, 'Printing'], [/^721|^532/, 'Hotel'], [/^5615/, 'Travel'], [/^5415|^5416|^5419|^5418|^5613|^5614|^5616|^51/, 'Tech'], [/^3|^42/, 'Maker']];
const NAME = [[/funeral|memorials?$|cremation/, 'Something'], [/salon equipment|\bsuppl(y|ies)\b|wholesale|distribut/, 'Maker'], [/cobbler|shoe repair|bridal|boutique|jewel/, 'Shop'], [/locksmith|lock (&|guys)|appliance|home inspect|junk|handyman/, 'Painter'], [/roast beef|franks\b|bbq|hot dog/, 'Takeout'], [/office park/, 'Property'], [/plumb|electric(?!al instr)|heating|hvac|mechanical|roof(ing|er)|oil burner|temperature|air cond/, 'Plumber'], [/landscap|lawn|\btrees?\b|paint(ing|er)|clean(ing|ers? of)|maid|janitor|irrigation|plaster|snow/, 'Painter'], [/cleaners|laundro|laundry/, 'Dry'], [/dental|dentist|orthodon|\bdds\b|\bdmd\b/, 'Dentist'], [/day ?care|preschool|montessori|childr|early (learning|education)|learning center/, 'Daycare'], [/counsel|psycho|therapy.*(speech|music)|mental health|behavioral|mindful/, 'Counselor'], [/massage|chiropract|acupunct|reiki|wellness|bodywork|yoga|healing|physical therapy|aromather/, 'Chiropractor'], [/\blaw\b|attorney|esq/, 'Lawyer'], [/\bcpa\b|account(ing|ant|able)|bookkeep|tax\b|payroll/, 'Accountant'], [/insurance|financial|wealth|mortgage|retirement|pension/, 'Insurance'], [/architect|engineer(ing|s)?\b|survey/, 'Architect'],
  [/salon|barber|\bhair|nails?\b|beauty|\bspa\b|esthetic|lash|brow|skin/, 'Hair'], [/dance|fitness|gym|karate|martial|school of|tutor|music school|lacrosse|crossfit/, 'Classes'], [/auto|motors?\b|collision|\btire|garage(?! door)|towing/, 'Garage'], [/mov(ing|ers)|transport|limo|\btaxi|livery|trucking|relocation/, 'Mover'], [/realt(y|or)|real estate/, 'Real estate'], [/pet\b|pets|paws|dog|groom|veterin|animal/, 'Pet'], [/photo|wedding|event|catering|\bdj\b|studio|party/, 'Photo'], [/pizza|bak(ery|eshop)|cafe|café|coffee|deli\b|donut|cake|cookie|sub(s| shop)|ice cream/, 'Takeout'], [/restaurant|grill|kitchen|bistro|\bpub\b|tavern|sushi/, 'Restaurant'], [/construct|remodel|carpent|contract(ing|or)|building|mason|floor|kitchen|garage door|concrete|window|awning/, 'Remodeler'], [/print|graphics|signs?\b|shipping/, 'Printing'], [/travel|cruise|tours/, 'Travel'], [/liquor|convenience|mart\b|variety|wine/, 'Gas'], [/home ?care|hospice|nursing|senior|assisted/, 'Home care']];
const MAP = { 'Restaurant': 'Restaurant', 'Bar': 'Restaurant', 'Casual eatery': 'Takeout', 'Coffee shop': 'Takeout', 'Cafe': 'Takeout', 'Fast food restaurant': 'Takeout', 'Smoothie juice bar': 'Takeout', 'Food and drink': 'Takeout', 'Food truck stand': 'Takeout', 'Automotive service': 'Garage', 'Auto dealer': 'Car', 'Vehicle dealer': 'Car', 'Vehicle parts store': 'Car', 'Home service': 'Remodeler', 'Building or construction service': 'Remodeler', 'Gym': 'Classes', 'Sport or fitness facility': 'Classes', 'Fitness studio': 'Classes', 'Specialty school': 'Classes', 'Tutoring service': 'Classes', 'Sport or recreation club': 'Classes', 'Sports and recreation': 'Classes', 'Educational service': 'Classes', 'Place of learning': 'Classes', 'Preschool': 'Daycare', 'Family service': 'Daycare', 'Dental clinic': 'Dentist', 'Health care': 'Doctor', 'Medical service': 'Doctor', 'Specialized health care': 'Doctor', 'Vision or eye care clinic': 'Doctor', 'Diagnostics imaging or lab service': 'Doctor', 'Outpatient care facility': 'Doctor', 'Surgery': 'Doctor', 'Specialized medical facility': 'Doctor', 'Primary care or general clinic': 'Doctor', 'Pediatric clinic': 'Doctor', 'Reproductive perinatal and womens care': 'Doctor', 'Senior living facility': 'Home care', 'Wellness service': 'Chiropractor', 'Complementary and alternative medicine': 'Chiropractor', 'Physical medicine and rehabilitation': 'Chiropractor', 'Behavioral or mental health clinic': 'Counselor', 'Attorney or law firm': 'Lawyer', 'Legal service': 'Lawyer', 'Financial service': 'Insurance', 'Bank or credit union': 'Insurance', 'Design service': 'Architect', 'Personal or beauty service': 'Hair', 'Real estate service': 'Real estate', 'Animal or pet service': 'Pet', 'Animal and pet store': 'Pet', 'Event or party service': 'Photo', 'Art gallery': 'Photo', 'Music venue': 'Photo', 'Media service': 'Photo', 'Laundry service': 'Dry', 'Printing service': 'Printing', 'Shipping or delivery service': 'Printing', 'Hotel': 'Hotel', 'Lodging': 'Hotel', 'Inn': 'Hotel', 'Storage facility': 'Hotel', 'Rental service': 'Hotel', 'Travel service': 'Travel', 'Gas station': 'Gas', 'Fueling station': 'Gas', 'Convenience store': 'Gas', 'Supplier or distributor': 'Maker', 'Manufacturer': 'Maker', 'Wholesaler': 'Maker', 'Taxi or ride share service': 'Mover', 'Technical service': 'Tech', 'Professional service': 'Tech', 'Corporate or business office': 'Not sure', 'Security service': 'Tech' };
const PT = ['Restaurant', 'Takeout', 'Garage', 'Plumber', 'Remodeler', 'Mover', 'Classes', 'Doctor', 'Chiropractor', 'Insurance', 'Hair', 'Shop'];
const NOT = /walsh field|\bymca\b|marines assoc|health board|^town of|public schools|high school|\bchurch\b|parish|ministr|area office|running group|t stop$|\batm$|redbox|amazon locker|concert|festival|\belks\b|knights of|boosters|friends of|post office|writers/;
const kind = (a, f) => {
  const n = a.n.toLowerCase(); if (/not a website buyer/.test(a.w) || NOT.test(n)) return kn('Not a business'); const by = NAME.find(([r]) => r.test(n));
  if (f.n) { const c = CODE.find(([r]) => r.test(f.n)); if (c) { const k = typeof c[1] == 'function' ? c[1](a) : c[1]; return kn(/^(Remodeler|Architect)$/.test(k) && by && /^(Plumber|Painter|Architect)$/.test(by[1]) || /^Tech|^Shop|^Not/.test(k) && by ? by[1] : k); } }
  if (/store|shop(ping)?$|market/i.test(a.t) && !/coffee|vehicle|convenience|pet|liquor/i.test(a.t)) return kn(/liquor|mart\b|convenience/.test(n) ? 'Gas' : 'Shop');
  const m = MAP[a.t] || (/^B2b/.test(a.t) ? 'Tech' : a.i < 12 ? PT[a.i] : 'Not sure');
  if (by && (/^(Remodeler|Doctor|Tech|Not sure|Insurance|Chiropractor|Architect|Restaurant|Classes|Photo|Garage|Hair|Daycare)/.test(m)) && !(m == 'Restaurant' && !/^(Takeout|Maker)$/.test(by[1])) && !(m == 'Garage' && by[1] != 'Mover') && !(/^(Hair|Daycare)/.test(m) && !/^(Something|Maker|Shop)$/.test(by[1])) && !(m == 'Classes' && by[1] != 'Daycare')) return kn(by[1]);
  return kn(m); };

// ---- The columns. A letter in v[] is the place in the list below.
const COLS = [
  { k: 'kind', n: 'Type', o: KIND.map(k => k[0]) },
  { k: 'web', n: 'Website', o: ['None found', 'Broken or gone', 'Old', 'Only a booking or social page', 'Being built', 'Couldn’t check', 'Good', 'A little dated'] },
  { k: 'loc', n: 'Locations', o: ['Single', 'A few', 'Part of a bigger one', 'Chain'] },
  { k: 'size', n: 'Size', o: ['One person', 'Small, 2 to 10', 'Medium, 11 to 50', 'Large, 50 and up'] },
  { k: 'worth', n: 'One new customer is worth', o: ['$', '$$', '$$$'] },
  { k: 'money', n: 'Money they have', o: ['$', '$$', '$$$'] },
  { k: 'pay', n: 'How they’d pay', o: ['Up front', 'Half and half', 'Payment plan'] },
  { k: 'come', n: 'How customers come', o: ['Walk in', 'Book ahead', 'They go to the house', 'Sells to businesses'] },
  { k: 'find', n: 'How people find them', o: ['Searching online', 'Word of mouth', 'Driving by'] },
  { k: 'open', n: 'Open?', o: ['Yes, checked', 'Probably', 'Not sure', 'Maybe closed', 'Closed'] },
  { k: 'street', n: 'Street', o: ['Busy street', 'Side street', 'Office park', 'No address'] },
  { k: 'age', n: 'Years open', o: ['20 or more', '6 or more', 'About 2 to 8', 'New', 'Don’t know'] }];
const st = s => s.toLowerCase().replace(/^[\d\-\/ ]+[a-z]?\s+/, '').split(/[,#]| (?:ste|suite|unit|apt|fl|rm|rear|door)\b/)[0].replace(/\bstreet\b/, 'st').replace(/\bavenue\b/, 'ave').trim();
const PARK = /edgewater|audubon|quannapowitt p|harvard mill|pleasure island|del carmine|bay state rd|teal rd/;
const CHAIN = /^(the maids|club z|regus|experis|parallon|anheuser|osco|alamo|afc|radios? ?shack|edward jones|state farm|allstate|smart start|mediweightloss|medi ?weight ?loss|lapels|securities america|boston medical center|tufts medicine|liberty hospice|arbella|cross insurance|eastern insurance|crosscountry|u ?-?haul|blue rhino|western union|bank of america|atm\b|honey dew|dunkin|ups\b|united states postal|regalcare|cruises|sentinel|genesis|the center for medical weight|cvs|rsc |nxstage|kirkwood|remax|re\/max|century 21|coldwell|keller|aftermath|argo|jersey mike|great clips|supercuts|planet fitness|orangetheory|goldfish|kumon|mathnasium|sylvan|h&r block|jackson hewitt|liberty tax|valvoline|jiffy|midas|meineke|junkluggers|junk king|speedpro|gentle dental|kindercare|vca |vip petcare|radiocat|enterprise rent|extra space|rockland trust|embrace home loans|prudential|marriott|citizens|santander|td bank|eastern bank|salem five|the savings bank)/i;
const now = 2026, txt = (a, b) => [a.w, b?.w, b?.r, b?.f].filter(Boolean).join(' '), months = d => { const [y, m] = d.split('-').map(Number); return (now - y) * 12 + 12 - m; };
// What the one by one checks found, in our own words. Each of these ends it, so they come before any points.
const DONE = [['Do not contact', /do not contact|i would skip/i], ['Listed twice', /duplicate entry|same office and phone as/i], ['Closed', /^looks closed|^closed\b|\bclosed (in|april|july)|^likely (gone|closed)|probably gone|marked closed|is there now|no sign it[’']s open|looks replaced/i], ['Moved or merged', /not wakefield|rhode island|may not be here|joined (a|another) |is at this address now|^it[’']s .* now\b|now part of|^part of |^now |^(likely )?moved(?!\. \d+[^.]*wakefield)\b(?! to a new)|looks like (it|they) moved|not a local owner/i], ['Can’t find it', /^no listing|no trace of|no wakefield listing|different salon/i], ['Not taking work', /not taking new/i]];
const GOOD = /has (a|its own)( (good|working|full|newer|good newer|good modern))* website(?! says)|(^|has a )good website|newer (site found|website)|website is fine|may have just got a website/i;
export const state = (t, q) => /under construction/i.test(t) ? 'uc' : /^(Old website|Works, but)|just a “future|says 2016/.test(t) ? 'old'
  : /(website|web address|page|site)(?:[^.]|\.\w)*(is dead|are dead|is gone|deleted|expired|does ?n[o’']t load|does not load|shows? (an |only )?error|error on every|error code)|Lost their web address|Account Suspended|is dead/i.test(t) ? 'lost'
  : /booking page|just (goes|sends you) to|Only (a|Instagram|a Facebook)|small directory page|takes? bookings|Books on|Taking bookings|Has a Facebook page/i.test(t) ? 'page' : q == 'down' ? 'lost' : q == 'old' ? 'old' : 'none';
const S2W = { none: 0, lost: 1, old: 2, page: 3, uc: 4 }, Q2W = { none: 0, down: 1, old: 2, page: 3, uc: 4, ask: 5, fine: 6 };
const real = (x, y) => x !== undefined && x !== null ? [x, 1] : [y, 0];

const R = A.map((a, i) => {
  const f = { ...F[i] }, b = LEAD.get(i), T = txt(a, b), sib = (f.t || []), twin = sib.filter(j => F[j].l && !F[j].o), k = kind(a, f), kd = KIND[k];
  if (!f.l) for (const j of twin) for (const c of ['z', 'p', 'n']) f[c] ??= F[j][c];            // same name, only in the loan record: same place
  const dup = f.l ? sib.find(j => !F[j].l) : undefined, kk = dup === undefined ? k : kind(A[dup], F[dup]);
  const [, star, rev] = /(\d\.\d)(?: stars,? (?:from |, )?| \()(\d+)?/.exec([b?.r, a.w, b?.w].filter(Boolean).join(' ')) || [];
  const chain = /; chain|^chain|chain;|part of a larger company/i.test(a.w) || CHAIN.test(a.n), agent = !chain && (/ at (cameron|crosscountry|.*real estate)|,.*(real estate|barrett|baystate)|baystate financial| - (leading edge|cameron|.*real estate)/i.test(a.n));
  const loc = chain ? 3 : agent ? 2 : sib.some(j => !F[j].l && F[j].o && !f.l && A[j].a != a.a) ? 1 : 0;
  const person = !f.z && !f.n && !/\b(inc|llc|corp|co|company|group|the|of|and|services?|center|studio|shop|salon|pc|associates|school|&)\b|&|'s/i.test(a.n) && /^[A-Z][a-z]+ ([A-Z]\.? )?[A-Z][a-z]+$/.test(a.n) && [15, 16, 17, 18, 13, 14, 22].includes(kk);
  const [size, sz] = real(f.z ? f.z - 1 : null, chain && [30, 31, 11, 20].includes(kk) ? 3 : agent || person ? 0 : KIND[kk][4] - 1);
  const poor = KIND[kk][5] <= 21, pro = [10, 11, 15, 16, 17, 18, 22].includes(kk);
  const [money, mz] = real(f.p ? f.p - 1 : null, size >= 2 ? 2 : size == 0 ? (pro ? 1 : 0) : poor && KIND[kk][1] < 2 || kk == kn('Hair') ? 0 : 1);
  const pay = money == 2 || KIND[kk][5] >= 27 && money > 0 ? 0 : money == 0 && KIND[kk][5] <= 21 ? 2 : 1;
  const come = /sells mostly to other/.test(a.w) ? BIZ : kd[2];
  const web = b ? S2W[state(b.w, a.q)] : a.q == 'fine' || GOOD.test(a.w) ? 6 : a.q == 'old' && a.c == 'RED' ? 7 : Q2W[a.q] ?? 5, seen = b || /^Yes/.test(a.k) || a.q != 'none';
  const done = f.d ? 'Listed twice' : b ? undefined : DONE.find(([, r]) => r.test(a.w))?.[0]; const said = /temporarily closed|may be closed|may be gone|not on google/i.test(T), sure = /it’s open|is open|review from (last week|about a week)|posted on google/i.test(T) && !/make sure/i.test(T);
  const open = f.x || /(^|; ?)closed(;|$)|permanently closed|yelp says closed/i.test(a.w) || /^Yes, closed/.test(a.k) ? 4 : b?.c || sure && b || /^Open/.test(a.w) ? 0 : said || /record only|no recent reviews|could not confirm/i.test(T) ? (/no recent reviews/.test(T) && !said ? 2 : 3) : f.i || b && /looks open/i.test(T) ? 0 : f.o == 2 && !(web == 1 && !/^Yes/.test(a.k)) ? 1 : 2;
  const s = st(a.a || ''), street = !a.a || /^po box/i.test(a.a) ? 3 : PARK.test(s) ? 2 : BUSY[a.tn || 0].test(s) ? 0 : 1;
  const y = +(/(?:since|opened in|established|founded in|est\.?) (?:about )?((?:19|20)\d\d)/i.exec(T) || [])[1] || 0, yrs = y ? now - y : 0;
  const age = y ? (yrs >= 20 ? 0 : yrs >= 6 ? 1 : yrs >= 2 ? 2 : 3) : /brand new|just opened|new: license/i.test(T) ? 3 : f.n ? (f.y ? 2 : 1) : 4;
  const fb = b?.fb || b?.ig || (chain ? '' : f.s || '');
  return { a, b, f, i, dup, done, k: kk, web, seen, loc, size, sz, worth: KIND[kk][1] - 1, money, mz, pay, come, find: KIND[kk][3], open, street, age, star: +star || 0, rev: +rev || 0, fb, chain, person }; });

// How many places like them in the same town already have a good website.
const good = TOWNS.map((_, t) => KIND.map((_, k) => { const L = R.filter(r => (r.a.tn || 0) == t && r.k == k && r.open < 3 && r.dup === undefined && !r.chain && r.web != 5); return L.length < 5 ? null : Math.round(L.filter(r => r.web == 6).length / L.length * 100); }));

// ---- The score, 100 points.
const W = ['None', 'Their website is broken or gone.', 'Their website is old.', 'They only have a booking or social page.', 'Somebody may be building one already.', 'Their website blocked our check.', 'They already have a good one.', 'It’s a little dated, but it works.'];
for (const r of R) {
  const { a, b, f } = r, S = [], add = (n, p, of, x) => S.push([n, Math.round(p), of, x]), dead = r.k == kn('Not a business') || r.chain || r.open == 4 || r.dup !== undefined || !!r.done;
  add('They need a website', [r.seen ? 21 : 18, b || /^Yes/.test(a.k) ? 25 : 20, 14, 20, 5, 6, 0, 8][r.web], 25, r.web ? W[r.web] : r.seen ? 'We looked and found no website.' : 'No website in our records.');
  add('One new customer is worth', [4, 14, 20][r.worth], 20, ['Under $100 to them.', '$100 to $500 to them.', 'More than $500 to them.'][r.worth]);
  add('Money they have', [5, 12, 14][r.money], 14, `${['Probably not a lot', 'Some', 'Probably plenty'][r.money]}${r.mz ? ', going by what they paid workers in 2020 or 2021.' : ' (guess by type).'}`);
  add('Easy yes', [[8, 10, 6, 1][r.size] - (r.loc == 1 ? 1 : 0) - (r.loc == 2 ? 6 : 0)].map(x => Math.max(0, x))[0], 10, (r.loc == 2 ? 'Works under a bigger company. ' : r.loc == 1 ? 'More than one place. ' : 'One place. ') + ['One person.', 'About 2 to 10 people.', 'About 11 to 50 people.', 'More than 50 people.'][r.size]);
  add('People look online', [9, 5, 3][r.find] + (r.come == BIZ ? -2 : 0), 9, ['People search online for this.', 'Mostly word of mouth.', 'Mostly people passing by.'][r.find] + (good[a.tn || 0][r.k] != null ? ` ${good[a.tn || 0][r.k]}% of the others in town have a good site.` : ''));
  add('Open and busy', [8, 6, 3, 0, 0][r.open] + (r.star >= 4.5 && r.rev >= 20 ? 4 : r.star ? 2 : 0), 12, ['It’s open.', 'Probably open.', 'Not sure it’s open.', 'It may be closed.', 'Closed.'][r.open] + (r.star ? ` ${r.star.toFixed(1)} stars${r.rev ? ' from ' + r.rev : ''}.` : ''));
  const home = /from a house|from home|online visits/i.test(txt(a, b)), walk = r.street != 3 && r.come != HOUSE && r.come != BIZ && !home, who = b ? b.o && !/^(the|an?) /.test(b.o) && !/may be|so ask/i.test(b.f) : r.person;
  const ways = [a.p || b?.p ? 'call' : '', a.e || b?.e ? 'email' : '', r.fb ? 'message' : '', walk ? 'walk in' : ''].filter(Boolean);
  add('Easy to reach', (a.p || b?.p ? 3 : 0) + (a.e || b?.e ? 2 : 0) + (r.fb ? 3 : 0) + (walk ? 1 : 0) + (who ? 1 : 0), 10, ways.length ? `You can ${ways.join(', ').replace(/, ([^,]*)$/, ' or $1')}.${who ? ' We have a name.' : ''}` : 'No phone, email or page yet.');
  let t = S.reduce((n, x) => n + x[1], 0); const cut = r.web == 6 ? .35 : r.web == 5 ? .75 : r.web == 7 ? .85 : 1, shut = [1, 1, .92, .7, 0][r.open], biz = r.come == BIZ ? .85 : 1;
  r.ways = ways; r.know = [r.seen, r.open == 0 || r.open == 4, r.sz, r.mz, r.age != 4, !!r.star, !!(a.p || b?.p), !!r.fb, r.street != 3, who].filter(Boolean).length;
  const sure = .85 + .15 * Math.min(1, r.know / 6);   // the less we know, the lower it goes
  r.S = S; r.t = dead ? 0 : Math.max(1, Math.min(100, Math.round(t * cut * shut * biz * sure)));
  r.no = r.k == kn('Not a business') ? 'Not a business to sell to' : r.chain ? 'Chain' : r.open == 4 ? 'Closed' : r.done || (r.dup !== undefined ? 'Listed twice' : '');
}
// Everything new sits under S, so nothing else on the site changes: t score, v columns, pt points, k things we know, g what is a real number and not a guess.
R.forEach(r => { const { a, b } = r; delete a.S; a.S = { t: r.t, v: [r.k, r.web, r.loc, r.size, r.worth, r.money, r.pay, r.come, r.find, r.open, r.street, r.age], pt: r.S.map(x => x[1]), k: r.know, g: (r.sz ? 1 : 0) + (r.mz ? 2 : 0) + (r.seen ? 4 : 0) };
  if (r.no) a.S.no = r.no; if (r.star) a.S.rv = r.star.toFixed(1) + (r.rev ? ` (${r.rev})` : ''); if (r.fb) a.S.fb = r.fb; if (b?.fp) a.S.fp = 1;
  if (b) { b.sc = r.t; b.sw = r.S; b.st = state(b.w, a.q); b.lk ??= 0; } });
// The ones with a front page stay on top, then best first.
// o is the place in its own town, m is the place in the big list of every town.
const top = r => r.b?.fp ? 1 : 0, nth = {}; [...R].sort((x, y) => top(y) - top(x) || y.t - x.t || y.know - x.know || x.i - y.i).forEach((r, n) => { r.a.S.o = nth[r.a.tn || 0] = (nth[r.a.tn || 0] || 0) + 1; r.a.S.m = n + 1; });
L.sort((x, y) => (y.fp ? 1 : 0) - (x.fp ? 1 : 0) || y.sc - x.sc || x.j - y.j).forEach((b, i) => { b.j = i + 1; });
wr(join(P, 'all.json'), JSON.stringify(A, null, 1)); wr(join(P, 'calls.json'), JSON.stringify(C, null, 1)); wr(join(P, 'cols.json'), JSON.stringify({ towns: TOWNS.map(t => t.n), cols: COLS, good, time: KIND.map(k => k[6]), pts: R[0].S.map(x => [x[0], x[2]]), of: 10 }));
const ten = t => Math.round(t / 10) * 10; TOWNS.forEach((t, k) => { const H = {}, Q = R.filter(r => (r.a.tn || 0) == k); for (const r of Q) H[ten(r.t)] = (H[ten(r.t)] || 0) + 1; console.log(t.n, Q.length, 'scored.', H); });
