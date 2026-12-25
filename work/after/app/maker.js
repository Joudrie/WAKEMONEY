// Script maker. write(b, o) is plain text in, plain text out, so it can be tested without a browser.
const MAKER = S => {
  const HOW = { call: 'Call', walk: 'Walk in', vm: 'Voicemail', text: 'Text', email: 'Email' };
  const TONE = { nice: 'Friendly', short: 'Straight', nums: 'Numbers' };
  const SITE = { none: 'None', down: 'Broken', old: 'Old', page: 'Just social media', uc: 'Under construction', fine: 'Looks fine' };
  const usd = n => '$' + n.toLocaleString('en-US'), up = s => s[0].toUpperCase() + s.slice(1), low = s => s.replace(/^(I|I'\w+)\b|^(.)/, (m, i, c) => i || c.toLowerCase());
  const page = w => { const m = (w || '').match(/only an? (\S+) page/); return !m ? 'Facebook or Instagram' : /instagram/.test(m[1]) ? 'Instagram' : /facebook/.test(m[1]) ? 'Facebook' : /linktr/.test(m[1]) ? 'Linktree' : 'booking'; };
  const noticed = (b, o, t) => {
    if (b.o2 && o.site == b.q) return b.o2;
    return { none: `I was looking for ${t.look} and couldn't find a website for you. Do you have one?`, page: `I was looking for ${t.look} and all I could find was your ${page(b.w)} page.`,
      down: `I went to look up ${t.look} and the website I found isn't loading. Do you have a newer one?`, old: `I was on your website on my phone and it's hard to use.`,
      uc: `I went to look up ${t.look} and your website still says Under Construction. Is somebody already working on a new one?`,
      fine: `I was on your website and it looks good. I had one idea for it.` }[o.site] || `I was looking you up and had an idea for your website.`;
  };
  // Which survey line the Numbers version says. "Another version" switches between them.
  const KEEP = { clio: n => /\blaw|esq|attorney|legal/i.test(n), saw: n => !/gym|fitness|yoga|pilates|personal train|cycl|sweat|bowl/i.test(n), ach: n => /heat|hvac|cool|mechanical|air|oil/i.test(n) };
  const facts = (b, o, t) => [...t.f.filter(k => !KEEP[k] || KEEP[k](b.n)), ...(o.site == 'none' || o.site == 'page' ? ['dh'] : o.site == 'old' ? ['old'] : [])].flatMap((k, i) => i ? [k] : o.site == 'none' || o.site == 'page' ? ['smb', k] : o.site == 'down' ? [k, 'town'] : [k]);
  // Every website is one price now, so the type and the lead don’t change it.
  const ONE = 800, price = (b, o, t) => ({ x: ONE, of: t.o[o.offer] || t.o[0] });
  // Outside Wakefield, Sean isn’t “here in Wakefield” or “in town” anymore.
  // Somebody calling for Sean says who they work with, not that they live in Wakefield.
  const VIA = [['I build websites here in Wakefield', 'I work with Sean Joudrie, and we design websites'], ["I'm here in Wakefield", 'I work with Sean Joudrie'], [' here in Wakefield.', ', I work with Sean Joudrie.'], [' from Wakefield.', ', I work with Sean Joudrie.'], ['I build websites, and', 'We build websites, and'], ['I design websites for a living, so', 'We design websites, so'], ["I'm just starting out with businesses in town, so you'd be one of my first", "Sean's just starting out with local businesses, so you'd be one of the first"]];
  const via = (me, L) => /^sean\b/i.test(me || 'Sean') ? L : L.map(x => VIA.reduce((y, [a, z]) => y.replace(a, z), x));
  const near = (b, L) => b.tn ? L.map(x => x.replace(/\bhere in Wakefield\b/g, 'over in Wakefield').replace('with businesses in town', 'with local businesses')) : L;
  const write = (b, o, P) => near(b, via(o.me, draft(b, o, P)));
  const draft = (b, o, P) => {
    const t = S.types[o.type], me = o.me || '[your name]', num = o.num || '[your number]', p = price(b, o, t, P), offer = p.of.p, v = o.v % 3, made = o.built;
    const who = o.them || t.who || 'the owner', see = noticed(b, o, t), F = facts(b, o, t), stat = S.facts[F[o.v % F.length]].s;
    const been = o.been ? (o.like ? t.been[1].replace('{x}', o.like) : t.been[0]) : '';
    const extra = o.tone == 'nice' ? t.why : o.tone == 'nums' ? stat : '';
    const mid = (/\?$/.test(see) ? [been, extra, see] : [been, see, extra]).filter(Boolean).join(' '), ifNot = /already (working|doing)|Do you have/.test(see) ? 'If not, ' : '';
    const free = made ? `${/\?$/.test(see) ? 'I' : 'So I'} made you a sample homepage with ${offer}. It's free to look.` : `${ifNot}I'd like to make you a sample homepage with ${offer}, free.`;
    const easy = o.tone == 'nice' ? " If you like it, we can talk. If not, no hard feelings." : '';
    if (o.how == 'call') {
      const open = [`Hi, this is ${me}. I build websites here in Wakefield. Is ${who} around?`, `Hi, this is ${me}, I'm here in Wakefield. Is ${who} around?`, `Hi, is ${who} around? This is ${me}, I build websites here in Wakefield.`][v];
      const next = ['', "You don't know me. Can I take 30 seconds to tell you why I called?", 'Quick question about your website.'][v];
      return [open, next, mid, free + easy, `Can I bring it by ${t.time}?`].filter(Boolean);
    }
    if (o.how == 'walk') {
      const open = o.them ? `Hi, are you ${o.them}? I'm ${me}. I build websites here in Wakefield.` : t.who ? `Hi, I'm ${me}. I build websites here in Wakefield. Is ${t.who} here?` : `Hi, are you the owner? I'm ${me}. I build websites here in Wakefield.`;
      return [open, v == 1 ? "I'll be quick." : '', mid, free, made ? 'Here, scroll through it. What would you change?' : `${easy.trim()} Can I come back ${t.time} and show you?`.trim()].filter(Boolean);
    }
    if (o.how == 'vm') return [`Hi${o.them ? ' ' + o.them : ''}, this is ${me} here in Wakefield. ${see} I build websites, and ${made ? 'I made' : "I'd like to make"} you a sample homepage, free. I'm at ${num}. Again, ${me}, ${num}. I'll try you again tomorrow.`];
    if (o.how == 'text') return [`Hi${o.them ? ' ' + o.them : ''}, it's ${me} from Wakefield. ${see} ${made ? "I made you a sample homepage, free to look: [link]. What would you change?" : `Want me to make you a sample homepage with ${offer}? It's free to look.`}`];
    const subj = { none: `Couldn't find ${b.n} online`, page: `Couldn't find a website for ${b.n}`, down: 'Is this still your website?', old: 'Your website on a phone', uc: 'Your website still says Under Construction' }[o.site] || `An idea for ${b.n}'s website`;
const hi = /^sean\b/i.test(me) ? "I'm Sean Joudrie, a Wakefield resident for pretty much my whole 25 years." : `My name is ${me}, I'm here in Wakefield.`;
    return [`Subject: ${made ? 'A sample homepage for ' + b.n : subj}`, `Hi${o.them ? ' ' + o.them : ' there'},`, hi, mid,
      `I design websites for a living, so I figured I should probably reach out. ${made ? `I made you a quick little sample with ${offer}, just to show you what I'd do.` : `I'd be happy to put together a quick little sketch with ${offer}, free, just so you can see it.`}`,
      "I don't want to send you any links, I know how annoying that is. If you're interested, we can do a quick call, or I can stop by and show you. Whatever your budget is, we can make something work.",
      `Have a good one!`, `${me}\n${num}\n${o.addr || '[your mailing address]'}`,
      `And if you're not interested, totally OK. Just let me know, I won't email again, and I'll still wish you the best.`];
  };
  const answers = (b, o, P) => {
    const t = S.types[o.type], p = price(b, o, t);
    return [['How much is it?', `It's ${usd(p.x)}, one time. That's ${t.inc}. Half now, half when it's live. It's $25 off for cash or check, and $25 off if you pay it all at once.`],
      ["That's too much", `Then let's do less. One page with ${t.look.replace(/^info on your (firm|business)$/, 'what you do').replace(/^info on /, '')}, your phone number and directions. That costs less, and we can add the rest later.`], t.a,
      ...(o.site == 'down' ? [['We have a new website', "Oh good, sorry about that. The old address is still listed online, so other people could hit it too. Want me to show you where?"]] : []),
      ['How long does it take?', 'You\'ll see it a few days after I have your photos and info. Then you get two rounds of changes before it goes live.'],
      ['What do I pay after that?', 'Your web address, about $10 to $20 a year, straight to the company you register it with. Nothing to me unless you want a plan. It\'s $50 a year, starting 30 days after it\'s live, and if it breaks, I fix it. For $100 a year I also make one small change a month and dress it up four times. Stop any time.' + (/order|book|sign-up|reserv/.test(p.of.p + t.inc) ? ' If you use an ordering or booking service, they have their own fees.' : '')],
      ['Will it get me more customers?', "I can't promise that, and I wouldn't trust anyone who does. But when people look you up, they'll find the right info and a way to reach you."],
      ['Have you done this before?', "I'm just starting out with businesses in town, so you'd be one of my first. That's why you get to see it before you pay anything."]];
  };
  return { HOW, TONE, SITE, write, answers: (b, o, P) => answers(b, o, P).map(x => near(b, via(o.me, x))), facts, price, usd, up, low };
};
// The board every phone shares, for any number of people. A list of marks that only ever grows: nothing is changed or taken out, an undo is one more line.
// So two phones can't overwrite each other and nothing goes missing. Plain in, plain out, so it can be tested without a browser.
const BOARD = (() => {
  const ST = { na: 'No answer', vm: 'Left a voicemail', dm: 'Sent a message', back: 'Call back', ring: 'Call booked', yes: 'Wants a sample', meet: 'Meeting', met: 'Met, thinking it over', deal: 'Said yes', half: 'Half paid', build: 'Building', live: 'Live', paid: 'Paid in full', due: 'Plan due', no: 'Not interested', bad: 'Closed or wrong' };
  // The order on the board: what needs Sean first. The three at the bottom fold up when they get long.
  const GROUPS = [['deal', 'Said yes'], ['live', 'Live'], ['due', 'Plan due'], ['half', 'Paid, ready to build'], ['build', 'Building'], ['met', 'Met, thinking it over'], ['meet', 'Meetings'], ['ring', 'Calls booked'], ['yes', 'Want a sample'], ['back', 'Call back'], ['paid', 'Paid in full'], ['try', 'Contacted, no answer yet'], ['no', 'Not interested'], ['bad', 'Closed or wrong']];
  const FOLD = ['try', 'no', 'bad'], LATER = ['met', 'deal', 'half', 'build', 'live', 'paid', 'due'];
  const TRY = /^(na|vm|dm)$/, WON = /^(met|deal|half|build|live|paid|due)$/, PAID = /^(half|build|live|paid|due)$/, SOFT = /^(na|vm|dm|back|ring)$/;
  const taken = s => !!s && !TRY.test(s), has = (o, s) => o.ev.find(e => e.s == s);
  // Which part of the board it's under. Somebody who paid it all up front still needs a website built, and once it's live there's nothing left to collect.
  const place = o => TRY.test(o.s) ? 'try' : (o.s == 'live' || o.s == 'paid') && has(o, 'paid') ? has(o, 'live') ? 'paid' : has(o, 'build') ? 'build' : 'half' : o.s;
  // What usually comes next, the likely one first. An empty first one means nothing is waiting.
  const NEXT = { try: ['back', 'meet', 'yes', 'no'], back: ['meet', 'yes', 'no'], ring: ['meet', 'yes', 'no'], yes: ['meet', 'deal', 'no'], meet: ['met', 'deal', 'no'], met: ['deal', 'back', 'no'], deal: ['half', 'paid', 'no'], half: ['build', 'live'], build: ['live', 'paid'], live: ['paid'], paid: ['', 'due'], due: ['paid'], no: [''], bad: [''] };
  const next = o => NEXT[place(o)].filter(k => k != 'paid' || o.s == 'due' || !has(o, 'paid'));
  // Names and stages only. Phone numbers, emails, links and long notes can't go in a name.
  const slug = n => n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 44).replace(/-$/, '') || 'x';
  const name = n => { n = String(n || '').replace(/[<>@\s]+/g, ' ').replace(/\d[\d ().-]{5,}\d/g, ' ').replace(/https?:\/*|www\./gi, '').replace(/\s+/g, ' ').trim(); return n.length > 60 ? n.slice(0, 59).trim() + '…' : n; };
  const who = n => (String(n || '').normalize('NFD').replace(/[^A-Za-z ]/g, '').trim().split(' ')[0] || 'Sean').slice(0, 12);
  // Two people with the same first name: the second one gets the first letter of their last name too.
  const who2 = n => { const L = String(n || '').normalize('NFD').replace(/[^A-Za-z ]/g, '').trim().split(/ +/); return L.length > 1 ? who(n) + ' ' + L.at(-1)[0].toUpperCase() : ''; };
  // Every mark has its own tag, 20 letters with the time in front. The same mark sent twice is still one mark.
  const A = '-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz'; let last = 0;
  const makeTag = (ms, r = Math.random) => { let n = ms, s = ''; for (let i = 0; i < 8; i++) { s = A[n % 64] + s; n = Math.floor(n / 64); } for (let i = 0; i < 12; i++) s += A[Math.floor(r() * 64)]; return s; };
  const nextTag = (ms = Date.now()) => makeTag(last = Math.max(last + 1, ms)), tagTime = g => { let n = 0; for (const c of g.slice(0, 8)) n = n * 64 + A.indexOf(c); return n; };
  const isTag = g => /^[-\w]{20}$/.test(g), pack = e => [e.g, e.u ? 'u' : e.z != null ? 'z' : e.s, e.u || (e.z ?? e.b), e.n || '', e.k ?? 12, e.d || '', e.w, e.t || 0], unpack = ([g, s, x, n, k, d, w, t]) => s == 'u' ? { g, u: x, w, t } : s == 'z' ? { g, z: x, w, t } : { g, s, b: x, n, k, d, w, t };
  // The shared place has 300 numbered spots a day, so nobody can fill it up. A spot is the day number and three digits.
  const SPOTS = 300, dayNo = ms => Math.floor(ms / 864e5), spot = (day, n) => day + '-' + String(n).padStart(3, '0'), freeSpot = (day, used, r = Math.random) => { const L = []; for (let i = 0; i < SPOTS; i++) { const k = spot(day, i); if (!used.has(k)) L.push(k); } return L.length ? L[Math.floor(r() * L.length)] : ''; };
  const wire = e => e.u ? { g: e.g, u: e.u, w: e.w } : e.z != null ? { g: e.g, z: e.z, w: e.w } : { g: e.g, b: e.b, n: e.n, k: e.k, s: e.s, d: e.d, w: e.w };
  // Days are plain yyyy-mm-dd.
  const add = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10), diff = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5), monday = d => add(d, -((new Date(d).getUTCDay() + 6) % 7)), isDay = d => /^20\d\d-[01]\d-[0-3]\d$/.test(d) && !isNaN(Date.parse(d));
  const when = e => Math.min(tagTime(e.g), e.t || Infinity), ok = e => !!e && isTag(e.g) && (e.u ? isTag(e.u) : e.z != null ? Number.isInteger(e.z) && e.z >= -1 && e.z <= 30 && !!e.w : !!ST[e.s] && typeof e.b == 'string' && typeof e.n == 'string' && isDay(e.d));
  // All the marks in, where each business stands out.
  const fold = list => {
    const gone = new Set(), M = new Map(), L = [], seen = new Set();
    for (const e of list) if (ok(e) && !seen.has(e.g)) { seen.add(e.g); if (e.u) gone.add(e.u); else if (e.z == null) L.push(e); }
    for (const e of L.filter(e => !gone.has(e.g)).map(e => [when(e), e]).sort(([x, a], [y, b]) => x - y || (a.g < b.g ? -1 : 1)).map(x => x[1])) {
      const o = M.get(e.b); if (!o) { M.set(e.b, { ...e, ev: [e] }); continue; }
      o.ev.push(e); if (o.s == 'no' && SOFT.test(e.s)) continue; // a no stays a no, even when the other phone tried them again without knowing
      Object.assign(o, e);
    }
    return M;
  };
  // Who has which town. z is the town's number in cols.towns, so new towns go last there. Somebody's newest pick counts, and -1 is every town.
  const towns = list => { const W = {}; for (const e of [...list].filter(e => ok(e) && e.z != null).sort((a, b) => when(a) - when(b) || (a.g < b.g ? -1 : 1))) W[e.w] = e.z; return W; };
  // One line for each person: calls, call times and meetings booked, sales. The sale goes to whoever booked them first, or to whoever got to them first.
  const team = (M, W, me) => {
    const P = {}, at = w => P[w] ||= [0, 0, 0]; if (me) at(me); for (const w in W) if (W[w] >= 0) at(w);
    for (const o of M.values()) {
      const call = new Set(), book = new Set(); for (const e of o.ev) { at(e.w); if (/^(na|vm|back|ring|yes|meet|no)$/.test(e.s)) call.add(e.w + '|' + e.d); if (/^(ring|meet)$/.test(e.s)) book.add(e.w); }
      for (const c of call) at(c.split('|')[0])[0]++; for (const w of book) at(w)[1]++;
      if (o.ev.some(e => PAID.test(e.s))) at((o.ev.find(e => /^(ring|meet)$/.test(e.s)) || o.ev.find(e => e.s != 'bad')).w)[2]++;
    }
    return Object.entries(P).sort(([x, a], [y, b]) => b[2] - a[2] || b[1] - a[1] || b[0] - a[0] || (x < y ? -1 : 1));
  };
  const tries = o => o ? new Set(o.ev.filter(e => TRY.test(e.s)).map(e => e.d + e.w)).size : 0, first = (o, f) => o.ev.find(f)?.d || '';
  // Contacted, answered, met, paid. A business counts once in each, on the day it first got there.
  const COLS = ['Contacted', 'Answered', 'Met', 'Paid'];
  const steps = o => { let met = '', was = 0; for (const e of o.ev) { if (e.s == 'meet') was = 1; if (!met && (WON.test(e.s) || e.s == 'no' && was)) met = e.d; } return [first(o, e => e.s != 'bad'), first(o, e => e.s != 'bad' && !TRY.test(e.s)), met, first(o, e => PAID.test(e.s))]; };
  const numbers = (M, today) => {
    const all = [0, 0, 0, 0], weeks = {}, kinds = {}, people = {}, now = monday(today);
    for (const o of M.values()) {
      steps(o).forEach((d, i) => { if (!d) return; all[i]++; (weeks[monday(d)] ||= [0, 0, 0, 0])[i]++; (kinds[o.k] ||= [0, 0, 0, 0])[i]++; });
      for (const w of new Set(o.ev.filter(e => e.s != 'bad' && !WON.test(e.s) && monday(e.d) == now).map(e => e.w))) people[w] = (people[w] || 0) + 1;
    }
    return { all, week: weeks[now] || [0, 0, 0, 0], weeks: Object.entries(weeks).sort((a, b) => a[0] < b[0] ? 1 : -1), kinds: Object.entries(kinds).map(([k, v]) => [+k, v]).sort((a, b) => b[1][0] - a[1][0] || b[1][3] - a[1][3]), people };
  };
  // Year one runs through December 31, 2027 and counts anything paid before that. After that it's the calendar year. Money is in cents.
  const YEAR1 = '2027-12-31', money = (cash, today) => { const end = today <= YEAR1 ? YEAR1 : today.slice(0, 4) + '-12-31', from = end == YEAR1 ? '' : today.slice(0, 4) + '-01-01', now = monday(today); let week = 0, year = 0; for (const c of cash) { if (monday(c.d) == now) week += c.a; if (c.d >= from && c.d <= end) year += c.a; } return { week: week / 100, year: year / 100, end }; }, SITE = 700, more = (have, of) => Math.max(0, Math.ceil((of - have) / SITE));
  const oneIn = (n, of) => of / n < 1.75 ? n + ' of them' : '1 in ' + Math.round(of / n);
  const years = (d, n) => { const x = +d.slice(0, 4) + n + d.slice(4); return x.endsWith('02-29') && +x.slice(0, 4) % 4 ? x.slice(0, 8) + '28' : x; };
  const months = (d, n) => { const m = +d.slice(5, 7) - 1 + n, y = +d.slice(0, 4) + Math.floor(m / 12), z = new Date(Date.UTC(y, m % 12 + 1, 0)).getUTCDate(); return `${y}-${String(m % 12 + 1).padStart(2, '0')}-${String(Math.min(z, +d.slice(8))).padStart(2, '0')}`; };
  // The plans. fy and fm: Fix-it by the year or the month, ry and rm: Year-round the same way, fr: a free year for sending a friend, which ends by itself. '' is no plan, and not there at all is not set yet. The price is for one location, then more than one.
  const PLAN = { fy: ['Fix-it', 50, 70, 'a year'], fm: ['Fix-it', 5, 5, 'a month'], ry: ['Year-round', 100, 140, 'a year'], rm: ['Year-round', 10, 10, 'a month'], fr: ['Fix-it', 0, 0, ''] };
  // A plan from the agreement starts 30 days after the website is live, and its year counts from there. If they still owe the second half, that comes first. One they took later starts the day they said yes.
  // Where their plan stands. A bill that went out around the renew day and then got paid moves it a year. That comes from the marks, so an undo moves it back.
  const planOf = (o, N = {}) => {
    const k = N.plan ?? (N.up ? 'fy' : undefined); if (!k || !PLAN[k]) return { k: k && !PLAN[k] ? '' : k };
    const on = has(o, 'live'), [name, a, z, per] = PLAN[k], full = N.multi ? z : a, from = N.from || (on ? add(on.d, 30) : ''); let till = N.till || (from ? years(from, 1) : '');
    if (till && /^[fr]y$/.test(k)) o.ev.forEach((e, i) => { const w = o.ev[i - 1]; if (e.s == 'paid' && w && w.s == 'due' && w.d >= add(till, -60)) till = years(till, 1); });
    const off = N.off && N.off.t == till ? N.off.n * 50 : 0; return { k, name, per, full, off, price: Math.max(0, full - off), from, till, mo: per == 'a month' };
  };
  // The days a plan picked today starts and runs to.
  const starts = (o, N, k, today) => {
    const P = planOf(o, N), on = has(o, 'live'), go = from => ({ from, till: years(from, 1) }), same = { from: P.from, till: P.till }; if (!k) return { from: '', till: '' };
    if (P.k == null || P.k && !P.till) return go(add(on ? on.d : today, 30)); if (!P.k) return go([on ? add(on.d, 30) : today, today].sort()[1]); if (P.k == 'fr') return k == 'fr' ? same : go(P.till > today ? P.till : today);
    return P.mo && !/m$/.test(k) && P.from <= today ? go(today) : same;
  };
  // A friend they sent paid in full: a free year of Fix-it, or $50 off Year-round, which is 5 months of it by the month.
  const friend = (o, N, today) => { const P = planOf(o, N), x = P.k == 'ry' ? { off: { t: P.till, n: P.off / 50 + 1 } } : P.mo ? { free: (d => P.k == 'fm' ? years(d, 1) : months(d, 5))([N.free || '', P.from, today].sort()[2]) } : P.k == 'fy' || P.k == 'fr' && P.till >= today ? { plan: P.k, till: years(P.till, 1) } : { plan: 'fr', from: today, till: years(today, 1) }; return { ...x, was: { plan: N.plan, from: N.from, till: N.till, free: N.free, off: N.off } }; };
  const plans = (M, notes, today) => { let n = 0, y = 0; for (const o of M.values()) { const P = planOf(o, notes[o.b]); if (!P.k || !/^(live|paid|due)$/.test(place(o)) || P.k == 'fr' && P.till < today) continue; n++; y += P.mo ? P.full * 12 : P.full; } return { n, y }; };
  // Four looks a year, asked about three weeks ahead.
  const seasons = today => [['03-20', 'spring'], ['06-20', 'summer'], ['09-22', 'fall'], ['12-01', 'the holidays']].map(([d, s]) => [today.slice(0, 5) + d, s]).filter(([d]) => { const n = diff(today, d); return n > 0 && n <= 21; });
  // The holidays when places change their hours.
  const holidays = y => { const f = n => String(n).padStart(2, '0'), wd = (m, w) => 1 + (w - new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 7) % 7, on = (m, w, n) => `${y}-${f(m)}-${f(wd(m, w) + (n - 1) * 7)}`, a = y % 19, b = y / 100 | 0, c = y % 100, h = (19 * a + b - (b >> 2) - ((b - ((b + 8) / 25 | 0) + 1) / 3 | 0) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * (c >> 2) - h - c % 4) % 7, m = (a + 11 * h + 22 * l) / 451 | 0, q = h + l - 7 * m + 114;
    return [[`${y}-01-01`, 'New Year’s'], [`${y}-${f(q / 31 | 0)}-${f(q % 31 + 1)}`, 'Easter'], [on(5, 1, wd(5, 1) + 28 > 31 ? 4 : 5), 'Memorial Day'], [`${y}-07-04`, 'July 4'], [on(9, 1, 1), 'Labor Day'], [on(11, 4, 4), 'Thanksgiving'], [`${y}-12-25`, 'Christmas']]; };
  const soon = today => [...holidays(+today.slice(0, 4)), ...holidays(+today.slice(0, 4) + 1)].filter(([d]) => { const n = diff(today, d); return n > 0 && n <= 14; });
  const days = n => n == 1 ? '1 day' : n + ' days';
  // What to do today, worked out from the stages and the days. o: today, me, notes and done are this phone's own, day() and time() write them out.
  // h is the heading on the Reminders page, and l the line under it, that has the words to send.
  const todo = (M, o) => {
    const T = [], hol = soon(o.today), looks = seasons(o.today);
    for (const b of M.values()) {
      const N = o.notes[b.b] || {}, n = diff(b.d, o.today), set = N.when && (!N.s || N.s == b.s) && (!N.g || N.g == b.g) ? N.when : '', left = set ? diff(o.today, set) : null;
      const put = (p, type, say, h = '', l = '', x = {}) => { const key = b.b + '|' + type + '|' + (x.ref || b.g); if (!o.done[key]) T.push({ p, type, key, b: b.b, n: b.n, s: b.s, say: /\?$/.test(say) ? say : say + '.', h, l, ...x }); };
      if (b.s == 'meet' && set) left == 0 ? put(1, 'today', `Meeting today${N.time ? ' at ' + o.time(N.time) : ''}. Bring the folder`) : left == 1 ? put(7, 'eve', `Meeting tomorrow${N.time ? ' at ' + o.time(N.time) : ''}`, 'The day before a meeting', 'The day before') : left < 0 && put(2, 'how', 'How did the meeting go?', '', '', { ask: 1 });
      if (b.s == 'ring' && set && left <= 0) put(left ? 3 : 1, 'ring', left ? `You had a call booked ${o.day(set)}` : `Call booked ${N.time ? 'for ' + o.time(N.time) : 'today'}`, '', '', { ask: 1 });
      if (b.s == 'back' && set && left <= 0) put(8, 'back', left ? `Call them back, since ${o.day(set)}` : 'Call them back today', '', '', { ask: 1 });
      if (TRY.test(b.s) && b.w == o.me && n > 0) { const t = Math.max(tries(b), N.tries || 0), f = diff(first(b, e => TRY.test(e.s)), o.today), dm = b.ev.every(e => e.s == 'dm' || !TRY.test(e.s));
        if (dm) { if (t == 1 && f >= 3) put(24, 'dm', 'Message them once more. After that, leave them alone', 'You messaged on Instagram or Facebook', '', { ask: 1 }); }
        else if (t == 1 && f >= 1) put(21, 'try', 'Call again, at a different time of day', '', '', { ask: 1 }); else if (t == 2 && f >= 3) put(22, 'try', 'Stop by if they have a shop, or call', '', '', { ask: 1 }); else if (t == 3 && f >= 6) put(23, 'try', 'One last message. After that, leave them alone', 'You called or left a voicemail', '', { ask: 1 }); }
      if (b.s == 'deal') n >= 9 ? put(5, 'deal9', `Said yes ${days(n)} ago, nothing paid. Ask one last time`, 'They said yes but haven’t paid', 'A week later') : n >= 2 && put(5, 'deal2', `Said yes ${days(n)} ago. Nothing paid yet`, 'They said yes but haven’t paid', 'Two days later');
      const at = place(b); if (at == 'half') put(6, 'start', 'Start building, and text them the day you do', 'The day you start', 'The day you start', { to: 'build' });
      const bn = at == 'build' ? diff(b.ev.filter(e => e.s == 'build').at(-1).d, o.today) : 0; if (bn >= 7) put(9, 'look', `Building for ${days(bn)}. Show them something`, 'Show them the first look', 'The first look');
      // The second half is due the day it went live, or the day they agreed on. It can come down 30 days after it went live, or the day after a later day they agreed on. Only this phone knows that day.
      const up = has(b, 'live'), home = /^(live|paid|due)$/.test(at);
      // On a payment plan that day is the next payment, and it's 30 days from there.
      if (at == 'live' && N.pay && N.half) {
        const m = diff(N.half, o.today), H = 'Payment plan', x = { ref: up.g + '/' + N.half, set: 1, till: N.half }, late = `Payment ${days(m)} late.`;
        if (up.d == o.today) put(4, 'up', 'It’s live. Tell them', 'The day it goes live', 'It’s live', x);
        if (m >= 30) put(3, 'live30', late + ' If they haven’t picked a new day, take it offline', H, '30 days late on one', { ...x, warn: 1, off: 1 });
        else if (m >= 7) put(4, m < 21 ? 'live7' : 'live21', late + (m < 21 ? ' Remind them' : ` It can go offline ${o.day(add(N.half, 30))}`), H, 'A week late on one', { ...x, warn: m >= 21 });
        else if (m >= -3) put(m < 0 ? 6 : 4, m < 0 ? 'soon3' : 'live0', m > 0 ? `A payment was due ${o.day(N.half)}` : `A payment is due ${m ? m == -1 ? 'tomorrow' : o.day(N.half) : 'today'}`, m > 0 ? '' : H, '3 days before each one', x);
      } else if (at == 'live') {
        const day = N.half, due = day || up.d, m = diff(due, o.today), cut = [add(up.d, 30), add(due, 1)].sort()[1], H = 'Second half due', x = { ref: up.g + '/' + (day || ''), ...(day ? {} : { set: 1 }) }, late = `Second half ${days(m)} late.`, since = `Live ${days(m)}, second half not in.`;
        if (m < 0) { if (up.d == o.today) put(4, 'up', 'It’s live. Tell them', 'The day it goes live', 'It’s live', x); if (m >= -3) put(6, m == -1 ? 'soon1' : 'soon3', `The second half is due ${m == -1 ? 'tomorrow' : o.day(due)}`, H, m == -1 ? 'You gave them more time: the day before' : 'You gave them more time: 3 days before', { ...x, till: due }); }
        else if (m && o.today >= cut) put(3, 'live30', day ? late + ' If they haven’t picked a new day, take it offline' : since + ' If you didn’t give them more time, take it offline', H, '30 days', { ...x, warn: 1, off: 1 });
        else if (m && diff(o.today, cut) <= 9) put(4, 'live21', `${day ? late : since} It can go offline ${o.day(cut)}`, H, 'Three weeks late', { ...x, warn: 1, till: cut });
        else if (m < 7) put(4, 'live0', !day ? 'It’s live. The second half is due, unless you gave them more time' : m ? `The second half was due ${o.day(due)}` : 'The second half is due today', H, 'The day it’s live', x);
        else put(4, 'live7', day ? late + ' Remind them' : `Live ${days(m)}. Is the second half in yet?`, H, 'A week late', { ...x, till: due });
      }
      const was = home && has(b, 'paid'); if (was) { const x = { ref: was.g }, on = up && up.d > was.d ? up.d : was.d; put(10, 'review', 'Paid in full. Ask for a review', 'Ask for a review', 'The day they’re paid in full', x); if (diff(on, o.today) >= 3) put(11, 'name', 'Ask who else needs a website', 'Ask for a name', /^r/.test(planOf(b, N).k) ? 'A few days later, and they have Year-round' : 'A few days later', x); }
      // Their plan. Only this phone knows which one. The written reminder has to go out before the last day to stop, or it can't renew by itself.
      if (home) {
        const P = planOf(b, N), k = P.k, R = P.till, r = R ? diff(o.today, R) : 99, H = 'A plan is about to renew', x = { ref: R, renew: R }, did = t => o.done[b.b + '|' + t + '|' + R], bill = P.price ? `Send the bill, $${P.price}` : 'Nothing to pay this time';
        if (N.fp) put(0, 'friend', 'A friend they sent paid. ' + (k == 'ry' ? 'Tell them it’s $50 off next year' : P.mo ? `Stop their invoice for ${k == 'fm' ? 12 : 5} months and tell them` : 'Tell them about the free year'), 'Ask for a name', /^r/.test(k) ? 'The friend paid, and they have Year-round' : 'The friend paid', { ref: N.fp.id, renew: P.mo ? N.free : R, unf: 1 });
        if (at == 'due') { if (n >= 30) put(4, 'late30', `Plan bill not paid in ${days(n)}. The plan ends, the website stays up`, H, '30 days, still not paid', { ...x, ref: b.g, warn: 1, end: 1 }); else if (n >= 14) put(6, 'late14', `Plan bill sent ${days(n)} ago, not paid yet`, H, 'A plan bill didn’t get paid', { ...x, ref: b.g }); }
        else if (up) {
          const on = diff(up.d, o.today), free = N.free > o.today, go = P.from && o.today >= P.from && (at != 'live' || N.pay);
          if (k == 'ry' && N.works) go && put(5, 'first', 'Year-round starts. The first year is in the price, so no bill', 'Start their plan', '30 days after it’s live, and they got the works', { ref: up.g + (N.end || ''), renew: R });
          else if (/^[fr][ym]$/.test(k) && N.plan && go && !N.pp && !free) put(5, 'first', `${P.name} start${o.today > P.from ? 'ed ' + o.day(P.from) : 's today'}. Send the first bill, $${P.full}`, 'Start their plan', '30 days after it’s live', { ref: up.g + (N.end || ''), renew: P.mo ? months(o.today, 1) : R, ...(P.mo ? { also: 'Paying by the month?', say2: 'Put this in the note on the PayPal invoice' } : {}) });
          if (!k && !N.end && on >= 7 && (k == null || was)) k == null ? put(9, 'which', 'Which plan did they pick?', '', '', { ref: up.g, pick: 1 }) : put(12, 'offer', `Live ${days(on)} with no plan. Offer one`, 'Offer a plan', '7 days after it’s live', { ref: up.g, also: 'They say yes?', say2: 'When they say yes' });
          if (/^[fr]y$/.test(k) && r <= 28) {
            if (r >= 7) put(r < 12 ? 3 : 8, 'renew', `${P.name} renews ${o.day(R)}. Send the reminder by ${o.day(add(R, -7))}`, H, 'Yearly: 2 to 4 weeks before', { ...x, warn: r < 12 });
            else if (!did('renew') && !did('forgot')) put(3, 'forgot', `${P.name} ${r < 0 ? 'was' : 'is'} up ${o.day(R)}. Too late for it to renew by itself. Ask first`, H, 'You forgot the reminder', { ...x, warn: 1 });
            else if (r <= 0) put(4, 'bill', did('renew') ? `${P.name} ${r ? 'renewed ' + o.day(R) : 'renews today'}. ${bill}` : `Their year ${r ? 'was up ' + o.day(R) : 'is up today'}. If they said yes: ${bill[0].toLowerCase() + bill.slice(1)}`, H, 'The day it renews', { ...x, ...(P.price ? { to: 'due' } : { next: 1 }) });
          }
          if (P.mo && N.free && !free) put(5, 'again', `Their free months are over. Start the $${P.full} a month again`, '', '', { ref: N.free });
          if (k == 'fm') { const F = N.free > R ? N.free : R, q = diff(o.today, F); if (q <= 45) put(9, 'cents', q > 30 ? `Their first year is up ${o.day(F)}. Want $5.99 a month after that? Tell them by ${o.day(add(F, -30))}` : 'They’ve had monthly a year. $5.99 can start 30 days after you tell them', H, 'Monthly: a month before the first year is up', { ref: up.g, renew: q >= 30 ? F : add(o.today, 30) }); }
          if (k == 'fr' && r >= 0 && r <= 28) put(8, 'free', `Their free year is up ${o.day(R)}`, H, 'A free year is almost up', x);
        }
        const group = /^r/.test(k) ? 'They have Year-round' : 'Everybody else';
        for (const [d, h] of looks) { const s = h == 'the holidays' ? 'holiday' : h; put(14, 'look4', /^r/.test(k) ? `Time for their ${s} look. Ask what they want on it` : `Offer a ${s} look, $${N.multi ? 35 : 25}`, 'Seasonal looks', group, { ref: d, season: h }); }
        for (const [d, h] of hol) put(13, 'hol', `Ask about their ${h} hours`, 'Holiday hours', group, { ref: d, hol: h });
      }
    }
    return T.sort((a, b) => a.p - b.p || (a.n < b.n ? -1 : 1));
  };
  return { ST, GROUPS, FOLD, LATER, COLS, TRY, WON, PAID, SPOTS, taken, has, place, next, slug, name, who, who2, towns, team, makeTag, nextTag, tagTime, isTag, pack, unpack, dayNo, spot, freeSpot, wire, add, diff, monday, isDay, ok, fold, tries, first, steps, numbers, money, more, oneIn, holidays, soon, days, years, months, PLAN, planOf, starts, friend, plans, seasons, todo };
})();
if (typeof module != 'undefined') { MAKER.BOARD = BOARD; module.exports = MAKER; }
