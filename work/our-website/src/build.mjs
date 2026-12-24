// node build.mjs   writes the whole site into ../site (the samples come from samples.mjs)
import fs from 'fs'; import * as T from './words.mjs';
const D = p => new URL(p, import.meta.url), O = p => D('../site/' + p), { NAV, HOW, GET, PRICE, PLANS, EXTRAS, FAQ, ABOUT, NOTE, REVIEWS, KINDS, STYLES, HERO, ME, CALL, say } = T, URL0 = 'https://joudrie.github.io/';
const logo = fs.readFileSync(D('logo.svg'), 'utf8').trim(); // chat 9's logo 1, in whatever color the bar's words are
const map = (a, f) => a.map(f).join(''), css = fs.readFileSync(D('site.css'), 'utf8').replace(/\n/g, ''), kindOf = Object.fromEntries(KINDS.map(k => [k[0], k]));
const svg = p => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`, ic = { text: svg('M3 5h18v12H10l-5 4v-4H3z'), call: svg('M7 3h3l1.500 5-2.300 1.700a13 13 0 0 0 5.100 5.100L16 12.500l5 1.500v3c0 2.200-1.600 4-4 4C10 21 3 14 3 7c0-2.400 1.800-4 4-4z') };
const sms = `sms:+17812819615?&amp;body=${encodeURIComponent(say(''))}`, text = `<a class="btn text" href="${sms}">${ic.text}<span>Text me</span></a>`, call = s => `<a class="btn call" href="${CALL}">${ic.call}<span>${s}</span></a>`, act = `<div class="act">${text}${call(ME.phone)}</div>`;
const page = (file, up, { title, desc, cls, body, js = '', head = '', index = 1, mark }) => { fs.mkdirSync(O(file).pathname.replace(/[^/]+$/, ''), { recursive: true });
  const url = URL0 + file.replace(/index\.html$/, ''), nav = `<nav aria-label="Pages">${map(NAV, ([t, h]) => `<a href="${up}${h.replace(/^\.\//, up ? '' : './')}"${t == mark ? ' aria-current="page"' : ''}>${t}</a>`)}</nav>`;
  const top = `<header><a class="me" href="${up || './'}" aria-label="Sites by Sean Joudrie, front page">${logo}</a>${nav}<a class="tel" href="${CALL}">${ME.phone}</a><button class="menu" aria-expanded="false">Menu</button></header>`;
  fs.writeFileSync(O(file), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title}</title><meta name="description" content="${desc}">${index ? `<link rel="canonical" href="${url}">` : '<meta name="robots" content="noindex">'}
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:type" content="website"><meta property="og:url" content="${url}"><meta property="og:image" content="${URL0}img/wall/share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${{ home: '#d8261c', work: '#ffc62a', asks: '#2340ad' }[cls] || '#d8261c'}"><link rel="icon" href="${up}img/wall/icon.svg"><link rel="preload" href="${up}fonts/MonaSans.woff2" as="font" type="font/woff2" crossorigin>${head}
<style>${css.replace(/@@/g, up)}</style></head>
<body class="${cls}">${body.replace('@TOP@', top)}
<footer><p>${NOTE}</p><p>Sean Joudrie, independent web designer in Wakefield, Massachusetts</p><p><a href="mailto:${ME.email}">${ME.email}</a></p><p><a href="${up}privacy.html">Privacy and terms</a></p></footer>
<div class="bar">${text}${call('Call me')}</div>
<script type="module">${fs.readFileSync(D('all.js'), 'utf8')}${js.replace(/@@/g, up || './')}</script></body></html>
`); };
const pic = (n, m, alt, x = 'loading="lazy"') => `<img src="@@img/wall/${n}-${m}.webp" width="${m == 'p' ? 520 : 1400}" height="${m == 'p' ? 1125 : 875}" alt="${alt}" ${x}>`;
const nameForm = (id, label, go) => `<form class="nm"><label for="${id}">${label}</label><div><input id="${id}" maxlength="48" placeholder="Your business name" autocomplete="organization" autocapitalize="words" spellcheck="false" enterkeyhint="go"><button>${go}</button></div></form>`;
const faq = (n, all) => map(FAQ.slice(0, n), ([q, a], i) => all ? `<div class="q"><h2>${q}</h2><p>${a}</p></div>` : `<details${i ? '' : ' open'}><summary>${q}</summary><p>${a}</p></details>`);
const wall = (up, list) => `<div class="wall">${map(list, ([k, t, s]) => `<a href="${up}work/?see=${k}-${s}"><span class="ph">${pic(k, 'p', '').replace('@@', up)}</span><b>${t}</b></a>`)}</div>`;
const photo = fs.existsSync(O('img/wall/sean.jpg')) ? '<img class="face" src="img/wall/sean.jpg" alt="Sean Joudrie" loading="lazy">' : '';
const said = REVIEWS.length ? `<section id="said"><h2>What owners say</h2><div class="two">${map(REVIEWS, ([q, w]) => `<blockquote><p>${q}</p><cite>${w}</cite></blockquote>`)}</div></section>` : '';

page('index.html', '', { cls: 'home', title: 'Sean Joudrie, websites for local places', desc: 'I build websites for restaurants, barbers, garages and shops. Tap what you do, type your name and see one.', js: fs.readFileSync(D('home.js'), 'utf8'), body: `<div class="hero" data-k="pizza">@TOP@
<div class="say"><h1>I build websites for local places.</h1><p class="who">I’m Sean, from Wakefield. Put your name on one.</p>${nameForm('nm', 'What’s your place called?', 'See it')}
<div class="kinds" role="group" aria-label="Kinds of business">${map(HERO, ([t, k, f, s], i) => `<button data-k="${k}" data-f="${f}" data-s="${s}" aria-pressed="${!i}">${t}</button>`)}</div>${act}</div>
<div class="show"><a class="open" href="work/?see=restaurant-bold" aria-label="Open this sample website"></a><div class="comp">${map(HERO, ([t, k], i) => pic('hero-' + k, 'c', '', `data-k="${k}" loading="lazy"${i ? ' hidden' : ''}`).replace('@@', ''))}</div><div class="ph">${map(HERO, ([t, k], i) => pic('hero-' + k, 'p', i ? '' : 'A pizza place’s website on a phone', `data-k="${k}" ${i ? 'loading="lazy" hidden' : 'fetchpriority="high"'}`).replace('@@', ''))}</div></div></div>
<main><section id="work"><h2>Tap one and look around</h2><p class="sub">${NOTE.split('. ')[0]}.</p>${wall('', KINDS.slice(0, 8))}<p class="more"><a class="btn dark" href="work/">See them all, in five styles</a></p></section>
<section id="how"><h2>How it goes</h2><ol>${map(HOW, ([t, p]) => `<li><h3>${t}</h3><p>${p}</p></li>`)}</ol></section>
<section id="get"><h2>What you get</h2><ul>${map(GET, ([t, p]) => `<li><h3>${t}</h3><p>${p}</p></li>`)}</ul><div class="price"><p class="big">${PRICE[0]}</p><p>${PRICE[1]}</p></div></section>
<section id="plan"><h2>After it’s done</h2><div class="two">${map(PLANS, ([t, p]) => `<div><h3>${t}</h3><p>${p}</p></div>`)}</div><p class="renew">Plans start 30 days after your site goes live and renew by themselves. I remind you before a year renews, and a text stops them any time. Your website stays up either way.</p><h3 class="x">You can also ask for</h3><ul class="ex">${map(EXTRAS, e => `<li>${e}</li>`)}</ul></section>${said}
<section id="ask"><h2>Questions I get</h2><div class="qs">${faq(4)}<p class="more"><a class="btn dark" href="questions/">More common questions</a></p></div></section>
<section id="about"${photo ? ' class="has-face"' : ''}><h2>Hey, I’m Sean.</h2><div>${map(ABOUT, p => `<p>${p}</p>`)}</div>${photo}</section>
<section id="end"><div><h2>I’ll sketch yours for free.</h2><p>Text me the name of your place and I’ll send you a rough outline of your website.</p></div>${act}</section></main>` });

page('work/index.html', '../', { cls: 'work', mark: 'Our work', title: 'Our work, Sean Joudrie', desc: 'Sample websites you can open and tap around in. Ten kinds of business, five styles each, with your name on them.', js: fs.readFileSync(D('work.js'), 'utf8'), body: `@TOP@
<main><section class="first"><h1>Tap one and look around</h1><p class="sub">Ten kinds of places, five styles each. ${NOTE.split('. ')[0]}.</p>${nameForm('nm', 'What’s your place called?', 'Put it on')}<div class="all">${wall('../', KINDS).replace('class="wall"', 'class="grid"')}</div></section>
<section id="end"><div><h2>Don’t see yours?</h2><p>I can build one for any kind of place. Text me what you do and I’ll sketch it for free.</p></div>${act}</section></main>
<dialog class="view" aria-label="A sample website"><div class="v-top"><button class="shut">Close</button><p><b></b><span>Sample</span></p><button class="next">Next</button></div><div class="v-in"><iframe title="Sample website"></iframe></div><div class="v-sty" role="group" aria-label="Styles">${map(STYLES, ([s, t]) => `<button data-s="${s}">${t}</button>`)}</div></dialog>` });

page('questions/index.html', '../', { cls: 'asks', mark: 'Common questions', title: 'Common questions, Sean Joudrie', desc: 'Who owns it, what it costs each year, what happens if it breaks, and who just called you.', body: `<div class="q-top">@TOP@<div class="intro"><h1>Common questions</h1><p>I’m Sean. I build websites for local places like restaurants, barbers and garages. Here’s what owners ask me.</p></div></div>
<main><section class="list">${faq(99, 1)}</section><section id="work"><h2>See what they look like</h2><p class="sub">${NOTE.split('. ')[0]}.</p>${wall('../', KINDS.slice(0, 6))}</section>
<section id="end"><div><h2>Got another one?</h2><p>Text or call. I’m happy to just answer a question.</p></div>${act}</section></main>` });

const old = fs.readFileSync(D('../../../docs/sean/privacy.html'), 'utf8').match(/<h1>[\s\S]*?(?=<\/div>)/)[0].replace('Last updated December 22, 2026', 'Last updated December 24, 2026').replace('If I make you a free sample homepage, it stays mine until you buy the website.', 'If I make you a free outline or a sample, it stays mine until you buy the website.');
page('privacy.html', '', { cls: 'plain', index: 0, title: 'Privacy and terms, Sean Joudrie', desc: 'Privacy and terms', body: `<div class="q-top">@TOP@</div><main><section>${old}</section></main>` });
page('404.html', '/', { cls: 'plain', index: 0, title: 'Nothing here, Sean Joudrie', desc: 'Nothing at this address', body: '<div class="q-top">@TOP@</div><main><section><h1>Nothing at this address</h1><p>The link may be old or missing a letter.</p><p class="more"><a class="btn dark" href="/">Go to the front page</a></p></section></main>' });
fs.writeFileSync(O('sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${map(['', 'work/', 'questions/', 'privacy.html'], u => `  <url><loc>${URL0}${u}</loc></url>\n`)}</urlset>\n`);
fs.writeFileSync(O('img/wall/icon.svg'), "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><path fill='#d8261c' d='M0 0h32v32H0z'/><path fill='#ffc62a' d='M10 5h12v22H10z'/><path fill='#d8261c' d='M12 8h8v5h-8zM12 15h8v2h-8zM12 19h5v2h-5z'/></svg>");
fs.copyFileSync(D('names.js'), O('names.js')); console.log('built');
