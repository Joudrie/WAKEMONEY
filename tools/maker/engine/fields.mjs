// Every field site.json can have. The build says one line for each one it doesn't know, with the place it belongs when there is one.
const w = s => s.split(/\s+/).filter(Boolean), SPAN = 'from until when else', ACT = 'act label for';
const TOP = w('kind type style styles wants name full voice at town state zip spot area phone text email phones web social license hours hoursNote holidays break kitchen notice colors vars fonts motif what letters logo piece home hero first second dock do actions list listAsOf photos beforeAfter book quote order declines classes classesUrl about people insurance faq said homes docs pages ask asked askOnly ok left gift jobs sample credit season words ride zone css front notes speaks come');
const FORM = 'url with how what whatAsk ask label photo words message', EVERY = `head say tone id form quiet ${SPAN} ${ACT}`;
const PLACE = {   // what each block at the top of site.json can have
  home: 'head say photo parts rows google above id nav stairs', hero: 'above', about: 'text photo caption sign say max more act label words tel url subject for', logo: 'file mark plate light pale named', piece: 'file what hint opt big back ink bg standin seconds label', letters: 'size w st ls lh name caps line',
  colors: 'main second third set ours', fonts: 'head text name title', social: 'facebook instagram google yelp tiktok youtube linkedin nextdoor pinterest x', insurance: 'takes some no else act label', declines: 'items text act label',
  book: `${FORM} lead step beside pick min`, quote: `${FORM} photos type about notice no pick one try only beside date anyDay opening then before need`, order: 'url with how only pay label photo words note toppings ready last days', hours: 'mon tue wed thu fri sat sun', break: 'mon tue wed thu fri sat sun', kitchen: 'mon tue wed thu fri sat sun', notice: `say to act label ${SPAN}`, come: 'label mon tue wed thu fri sat sun until hours after',
};
const EACH = {   // and each line of a list
  list: `name note cols items photo extra order ${ACT}`, photos: 'file alt say in focus hide small tone credit', beforeAfter: 'before after say alt', people: 'name job say photo pt with book', homes: 'at town price facts status photo url say name', docs: 'name file url say', said: 'say who url from', holidays: 'on until name hours say', phones: 'number label say', speaks: 'say lang guess', season: 'look from until say to quiet',
  classes: 'name day from to who price with group ages note ask drop try url say start', declines: 'name note', faq: 'q a', pages: 'id nav head say photo parts google above',
}, ITEM = `name note price to cols photo only url say guess id extra pick order ${ACT} ${SPAN}`;
const PART = {   // and each section, next to the ones all of them have
  list: 'only max more index cards as', pick: 'only draw act label', declines: 'items text', facts: 'items steps more', feature: 'photo caption price text words tel url subject flip', photos: 'only max more small', beforeafter: 'only max more', book: `${FORM} lead step beside`, quote: `${FORM} photos type about notice no pick only beside`, order: 'only label', classes: 'group max more', hours: 'photo', find: 'photo', area: 'ask', about: 'text photo caption sign max more words tel url subject', people: 'max only more', insurance: '', faq: 'items max more', said: 'max more', homes: 'status max more', docs: 'only max', note: 'line second', do: 'do', html: 'html file', piece: 'k steps small beats ride bg ink', try: 'ages',
};
const SAME = { title: 'head', headline: 'head', heading: 'head', text: 'say', subtitle: 'say', description: 'say', button: 'act', cta: 'act', primary: 'main', secondary: 'second', address: 'at', image: 'photo', picture: 'photo', tel: 'phone', author: 'who', role: 'job' };   // what other people call it
const obj = x => x && typeof x == 'object' && !Array.isArray(x), arr = x => Array.isArray(x) ? x : x == null ? [] : [x];
const near = (a, b) => { if (Math.abs(a.length - b.length) > 2) return 9; let r = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const p = r; r = [i]; for (let j = 1; j <= b.length; j++) r[j] = Math.min(p[j] + 1, r[j - 1] + 1, p[j - 1] + (a[i - 1] != b[j - 1])); } return r[b.length]; };
// raw = site.json as it was written, own(name) = this site has a section of its own with that name
export default (raw, own = () => 0) => {
  const out = new Map(), hint = (k, L) => {
    const l = k.toLowerCase(), like = L.find(x => x.toLowerCase() == l) || (L.includes(SAME[l]) && SAME[l]) || L.filter(x => x.length > 2 && l.startsWith(x.toLowerCase())).sort((a, b) => b.length - a.length)[0] || L.filter(x => x.length > 3 && near(l, x.toLowerCase()) < (x.length > 4 ? 3 : 2)).sort((a, b) => near(l, a) - near(l, b))[0]; if (like) return `Is it “${like}”?`;
    if (TOP.includes(k) && L != TOP) return 'It goes at the top of site.json.'; const b = Object.keys(PLACE).find(n => n != 'home' && w(PLACE[n]).includes(k)) || Object.keys(EACH).find(n => w(EACH[n]).includes(k)); return b ? `It’s a field of “${b}”.` : ''; };
  const see = (x, L, where) => { if (obj(x)) for (const k of Object.keys(x)) if (!L.includes(k) && !/^[_/$]/.test(k)) { const id = where + '|' + k; out.has(id) ? 0 : out.set(id, `${where ? where + ': ' : ''}“${k}” isn’t a field${where ? ' there' : ' of site.json'}, so it does nothing. ${hint(k, L)}`.trim()); } };
  see(raw, TOP, '');
  for (const [n, L] of Object.entries(PLACE)) see(raw[n], w(L), n);
  for (const [n, L] of Object.entries(EACH)) for (const x of arr(raw[n])) if (n != 'declines' || !x?.items) see(x, w(L), n);
  for (const g of [...arr(raw.list), ...arr(raw.declines?.items)]) { for (const i of arr(g?.items)) see(i, w(ITEM), 'an item in list'); }
  for (const [n, a] of Object.entries(obj(raw.actions) ? raw.actions : {})) see(a, w(`label short url icon text say words ${SPAN}`), `actions, ${n}`);
  for (const p of [raw.home, ...arr(raw.pages)]) for (const s of arr(p?.parts)) if (Array.isArray(s) && PART[s[0]] != null && !own(s[0])) see(s[1], w(`${EVERY} ${PART[s[0]]}`), `the section ${s[0]}${p.id ? ` on ${p.id}` : ' on the front page'}`);
  return [...out.values()];
};
