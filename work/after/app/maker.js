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
  const near = (b, L) => b.tn ? L.map(x => x.replace(/\bhere in Wakefield\b/g, 'over in Wakefield').replace('with businesses in town', 'with local businesses')) : L;
  const write = (b, o, P) => near(b, draft(b, o, P));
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
      ['What do I pay after that?', 'Your web address, about $10 to $20 a year, straight to the company you register it with. Nothing to me unless you want me to keep making changes.' + (/order|book|sign-up|reserv/.test(p.of.p + t.inc) ? ' If you use an ordering or booking service, they have their own fees.' : '')],
      ['Will it get me more customers?', "I can't promise that, and I wouldn't trust anyone who does. But when people look you up, they'll find the right info and a way to reach you."],
      ['Have you done this before?', "I'm just starting out with businesses in town, so you'd be one of my first. That's why you get to see it before you pay anything."]];
  };
  return { HOW, TONE, SITE, write, answers: (b, o, P) => answers(b, o, P).map(x => near(b, x)), facts, price, usd, up, low };
};
// The board both phones share. A list of marks that only ever grows: nothing is changed or taken out, an undo is one more line.
// So two phones can't overwrite each other and nothing goes missing. Plain in, plain out, so it can be tested without a browser.
const BOARD = (() => {
  const ST = { na: 'No answer', vm: 'Left a voicemail', dm: 'Sent a message', back: 'Call back', ring: 'Call booked', yes: 'Wants a sample', meet: 'Meeting', met: 'Met, thinking it over', deal: 'Said yes', half: 'Half paid', build: 'Building', live: 'Live', paid: 'Paid in full', due: 'Upkeep due', no: 'Not interested', bad: 'Closed or wrong' };
  // The order on the board: what needs Sean first. The three at the bottom fold up when they get long.
  const GROUPS = [['deal', 'Said yes'], ['live', 'Live'], ['due', 'Upkeep due'], ['half', 'Paid, ready to build'], ['build', 'Building'], ['met', 'Met, thinking it over'], ['meet', 'Meetings'], ['ring', 'Calls booked'], ['yes', 'Want a sample'], ['back', 'Call back'], ['paid', 'Paid in full'], ['try', 'Contacted, no answer yet'], ['no', 'Not interested'], ['bad', 'Closed or wrong']];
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
  // Every mark has its own tag, 20 letters with the time in front. The same mark sent twice is still one mark.
  const A = '-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz'; let last = 0;
  const makeTag = (ms, r = Math.random) => { let n = ms, s = ''; for (let i = 0; i < 8; i++) { s = A[n % 64] + s; n = Math.floor(n / 64); } for (let i = 0; i < 12; i++) s += A[Math.floor(r() * 64)]; return s; };
  const nextTag = (ms = Date.now()) => makeTag(last = Math.max(last + 1, ms)), tagTime = g => { let n = 0; for (const c of g.slice(0, 8)) n = n * 64 + A.indexOf(c); return n; };
  const isTag = g => /^[-\w]{20}$/.test(g), pack = e => [e.g, e.u ? 'u' : e.s, e.u || e.b, e.n || '', e.k ?? 12, e.d || '', e.w, e.t || 0], unpack = ([g, s, x, n, k, d, w, t]) => s == 'u' ? { g, u: x, w, t } : { g, s, b: x, n, k, d, w, t };
  // The shared place has 300 numbered spots a day, so nobody can fill it up. A spot is the day number and three digits.
  const SPOTS = 300, dayNo = ms => Math.floor(ms / 864e5), spot = (day, n) => day + '-' + String(n).padStart(3, '0'), freeSpot = (day, used, r = Math.random) => { const L = []; for (let i = 0; i < SPOTS; i++) { const k = spot(day, i); if (!used.has(k)) L.push(k); } return L.length ? L[Math.floor(r() * L.length)] : ''; };
  const wire = e => e.u ? { g: e.g, u: e.u, w: e.w } : { g: e.g, b: e.b, n: e.n, k: e.k, s: e.s, d: e.d, w: e.w };
  // Days are plain yyyy-mm-dd.
  const add = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10), diff = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5), monday = d => add(d, -((new Date(d).getUTCDay() + 6) % 7)), isDay = d => /^20\d\d-[01]\d-[0-3]\d$/.test(d) && !isNaN(Date.parse(d));
  const when = e => Math.min(tagTime(e.g), e.t || Infinity), ok = e => !!e && isTag(e.g) && (e.u ? isTag(e.u) : !!ST[e.s] && typeof e.b == 'string' && typeof e.n == 'string' && isDay(e.d));
  // All the marks in, where each business stands out.
  const fold = list => {
    const gone = new Set(), M = new Map(), L = [], seen = new Set();
    for (const e of list) if (ok(e) && !seen.has(e.g)) { seen.add(e.g); e.u ? gone.add(e.u) : L.push(e); }
    for (const e of L.filter(e => !gone.has(e.g)).map(e => [when(e), e]).sort(([x, a], [y, b]) => x - y || (a.g < b.g ? -1 : 1)).map(x => x[1])) {
      const o = M.get(e.b); if (!o) { M.set(e.b, { ...e, ev: [e] }); continue; }
      o.ev.push(e); if (o.s == 'no' && SOFT.test(e.s)) continue; // a no stays a no, even when the other phone tried them again without knowing
      Object.assign(o, e);
    }
    return M;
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
  // The holidays when places change their hours.
  const holidays = y => { const f = n => String(n).padStart(2, '0'), wd = (m, w) => 1 + (w - new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 7) % 7, on = (m, w, n) => `${y}-${f(m)}-${f(wd(m, w) + (n - 1) * 7)}`, a = y % 19, b = y / 100 | 0, c = y % 100, h = (19 * a + b - (b >> 2) - ((b - ((b + 8) / 25 | 0) + 1) / 3 | 0) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * (c >> 2) - h - c % 4) % 7, m = (a + 11 * h + 22 * l) / 451 | 0, q = h + l - 7 * m + 114;
    return [[`${y}-01-01`, 'New Year’s'], [`${y}-${f(q / 31 | 0)}-${f(q % 31 + 1)}`, 'Easter'], [on(5, 1, wd(5, 1) + 28 > 31 ? 4 : 5), 'Memorial Day'], [`${y}-07-04`, 'July 4'], [on(9, 1, 1), 'Labor Day'], [on(11, 4, 4), 'Thanksgiving'], [`${y}-12-25`, 'Christmas']]; };
  const soon = today => [...holidays(+today.slice(0, 4)), ...holidays(+today.slice(0, 4) + 1)].filter(([d]) => { const n = diff(today, d); return n > 0 && n <= 14; });
  const days = n => n == 1 ? '1 day' : n + ' days';
  // What to do today, worked out from the stages and the days. o: today, me, notes and done are this phone's own, day() and time() write them out.
  // h is the heading on the Reminders page, and l the line under it, that has the words to send.
  const todo = (M, o) => {
    const T = [], hol = soon(o.today);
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
      // The second half counts from the day it's due, the way number 9 in the agreement does. Only this phone knows that day. Without it, count from the day it went live and never say it's time to take it down.
      if (at == 'live') {
        const day = N.half, due = day || b.d, m = diff(due, o.today), H = 'Second half due', x = { ref: b.g + '/' + (day || ''), ...(day ? {} : { set: 1 }) }, late = `Second half ${days(m)} late.`;
        if (day && m < 0) { if (n == 0) put(4, 'up', 'It’s live. Tell them', 'The day it goes live', 'It’s live', x); if (m >= -3) put(6, m == -1 ? 'soon1' : 'soon3', `The second half is due ${m == -1 ? 'tomorrow' : o.day(due)}`, H, m == -1 ? 'You gave them more time: the day before' : 'You gave them more time: 3 days before', { ...x, till: due }); }
        else if (m < 7) put(4, 'live0', !day ? 'It’s live. The second half is due, unless you gave them more time' : m ? `The second half was due ${o.day(due)}` : 'The second half is due today', H, 'The day it’s live', x);
        else if (m < 21) put(4, 'live7', day ? late + ' Remind them' : `Live ${days(m)}. Is the second half in yet?`, H, 'A week late', { ...x, till: due });
        else if (m < 30) put(4, 'live21', day ? `${late} It can go offline ${o.day(add(due, 30))}` : `Live ${days(m)}. Check the day you agreed on for the second half`, H, 'Three weeks late', { ...x, warn: 1, ...(day ? { till: add(due, 30) } : {}) });
        else put(3, 'live30', day ? late + ' If they haven’t picked a new day, take it offline' : `${days(m)} since it went live. Check the day you agreed on before you take it offline`, H, day ? '30 days' : 'Three weeks late', { ...x, warn: 1, off: 1 });
      }
      if (at == 'paid' || at == 'due') {
        const was = has(b, 'paid'), on = has(b, 'live') || was, x = was && { ref: was.g };
        if (was) { const p = diff(was.d > on.d ? was.d : on.d, o.today); put(10, 'review', 'Paid in full. Ask for a review', 'Ask for a review', 'The day they’re paid in full', x); if (p >= 3) put(11, 'name', 'Ask who else needs a website', 'Ask for a name', 'A few days later', x); if (!N.up && diff(on.d, o.today) >= 7) put(12, 'week', 'The free week is over. Offer upkeep', 'The free week is over', '7 days after it’s live', x); }
        // A year of upkeep counts from the day it went live. Two weeks before it's up, ask about the next one.
        if (at == 'due') put(5, 'due', 'Upkeep is due', 'Upkeep due', 'Two weeks before the year is up'); else if (N.up && on) { let y = 0; while (o.today >= add(years(on.d, y + 1), -14)) y++; if (y) { const till = years(on.d, y); put(8, 'year', `Their year of upkeep is up ${o.day(till)}`, 'Upkeep due', 'Two weeks before the year is up', { ref: on.g + y, till }); } }
      }
      if (/^(live|paid|due)$/.test(at)) for (const [d, h] of hol) put(13, 'hol', `Ask about their ${h} hours`, 'Holiday hours', N.up ? 'They have upkeep' : 'No upkeep', { ref: d, hol: h });
    }
    return T.sort((a, b) => a.p - b.p || (a.n < b.n ? -1 : 1));
  };
  return { ST, GROUPS, FOLD, LATER, COLS, TRY, WON, PAID, SPOTS, taken, has, place, next, slug, name, who, makeTag, nextTag, tagTime, isTag, pack, unpack, dayNo, spot, freeSpot, wire, add, diff, monday, isDay, ok, fold, tries, first, steps, numbers, money, more, oneIn, holidays, soon, days, todo };
})();
if (typeof module != 'undefined') { MAKER.BOARD = BOARD; module.exports = MAKER; }
