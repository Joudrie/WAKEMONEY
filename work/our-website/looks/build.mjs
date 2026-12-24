// node build.mjs   writes wall.html, neighbor.html and plain.html: the same words in three looks
import fs from 'fs'; import * as T from './words.mjs';
const D = path => new URL(path, import.meta.url), { NAV, HOW, GET, PRICE, PLANS, EXTRAS, FAQ, ABOUT, NOTE, ME, TEXT, CALL } = T;
const map = (a, f) => a.map(f).join('');
const ic = { text: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v12H10l-5 4v-4H3z"/></svg>', call: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h3l1.5 5-2.3 1.7a13 13 0 0 0 5.1 5.1L16 12.5l5 1.5v3c0 2.2-1.600 4-4 4C10 21 3 14 3 7c0-2.400 1.800-4 4-4z"/></svg>' };
const text = (s = 'Text me') => `<a class="btn text" href="${TEXT}">${ic.text}<span>${s}</span></a>`, call = (s = 'Call') => `<a class="btn call" href="${CALL}">${ic.call}<span>${s}</span></a>`;
const nav = `<nav>${map(NAV, ([t, i]) => `<a href="#${i}">${t}</a>`)}</nav>`;
const bar = `<div class="bar">${text()}${call('Call me')}</div>`;
const pic = (n, m, alt, x = '') => `<img src="img/${n}-${m}.webp" width="${m == 'p' ? 620 : 1500}" height="${m == 'p' ? 1342 : 938}" alt="${alt}" ${x}>`;
const phone = (n, alt, x) => `<span class="ph">${pic(n, 'p', alt, x)}</span>`;
const faq = map(FAQ, ([q, a], i) => `<details${i ? '' : ' open'}><summary>${q}</summary><p>${a}</p></details>`);
const foot = `<footer><p>${NOTE}</p><p>Sean Joudrie, independent web designer in Wakefield, Massachusetts</p><p><a href="mailto:${ME.email}">${ME.email}</a></p><p><a href="https://joudrie.github.io/privacy.html">Privacy and terms</a></p></footer>`;
const reviews = '<!-- Reviews go here once there is a real one. Off until then. -->';
const base = fs.readFileSync(D('base.css'), 'utf8');
const page = (id, title, theme, body, js = '') => fs.writeFileSync(D(id + '.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex"><title>Sean Joudrie, websites for local businesses (${title})</title><meta name="theme-color" content="${theme}"><style>${base}${fs.readFileSync(D(id + '.css'), 'utf8')}</style></head><body>${body}${bar}<script>addEventListener('click',e=>{const b=e.target.closest('.menu');if(b){const o=document.body.classList.toggle('open');b.setAttribute('aria-expanded',o);b.textContent=o?'Close':'Menu'}else if(e.target.closest('nav a')){document.body.classList.remove('open');const m=document.querySelector('.menu');m.textContent='Menu';m.setAttribute('aria-expanded',false)}});${js}</script></body></html>`);
const menu = '<button class="menu" aria-expanded="false">Menu</button>';
const nameForm = (label, go) => `<form class="nm" onsubmit="return false"><label for="nm">${label}</label><div><input id="nm" maxlength="48" placeholder="Your business name" autocomplete="organization" autocapitalize="words"><button>${go}</button></div></form>`;

/* 1. Wall: the page takes the colors of the shop you tap */
const S = [['Pizza', 'yours-bold-restaurant', 'pizza', 'A pizza place'], ['Barber', 'yours-classic-barber', 'barber', 'A barbershop'], ['Garage', 'yours-bold-garage', 'garage', 'A garage'], ['Salon', 'yours-photo-salon', 'salon', 'A hair salon'], ['Cafe', 'yours-warm-cafe', 'cafe', 'A cafe'], ['Dentist', 'yours-clean-dentist', 'dentist', 'A dentist']];
const WALL = [['yard-photo', 'Landscaper'], ['pets-warm', 'Dog groomer'], ['builder-classic', 'Builder'], ['restaurant-photo', 'Restaurant'], ['cafe-warm', 'Cafe'], ['garage-bold', 'Garage']];
page('wall', 'look 1', '#d8261c', `<div class="hero" data-k="pizza"><header><b class="me">Sean Joudrie</b>${nav}<a class="tel" href="${CALL}">${ME.phone}</a>${menu}</header>
<div class="say"><h1>I build websites for local places.</h1><p>I’m Sean, from Wakefield. Tap what you do and see one.</p>
<div class="kinds" role="group" aria-label="Kinds of business">${map(S, ([t, , k], i) => `<button data-k="${k}" aria-pressed="${!i}">${t}</button>`)}</div><div class="act">${text()}${call(ME.phone)}</div></div>
<div class="show">${map(S, ([, f, k, a], i) => `<figure data-k="${k}"${i ? ' hidden' : ''}>${pic(f, 'c', a + ' website on a computer', 'class="comp"')}${phone(f, a + ' website on a phone')}</figure>`)}</div></div>
<main><section id="work"><h2>Tap one and look around</h2><p class="sub">${NOTE.split('. ')[0]}.</p><div class="wall">${map(WALL, ([f, t]) => `<a href="#work">${phone(f, t + ' sample website')}<b>${t}</b></a>`)}</div></section>
<section id="how"><h2>How it goes</h2><ol>${map(HOW, ([t, p]) => `<li><h3>${t}</h3><p>${p}</p></li>`)}</ol></section>
<section id="get"><h2>What you get</h2><ul>${map(GET, ([t, p]) => `<li><h3>${t}</h3><p>${p}</p></li>`)}</ul><div class="price"><p class="big">${PRICE[0]}</p><p>${PRICE[1]}</p></div></section>
<section id="plan"><h2>After it’s done</h2><div class="two">${map(PLANS, ([t, p]) => `<div><h3>${t}</h3><p>${p}</p></div>`)}</div><h3 class="x">You can also ask for</h3><ul class="ex">${map(EXTRAS, e => `<li>${e}</li>`)}</ul></section>${reviews}
<section id="ask"><h2>Questions I get</h2><div class="qs">${faq}</div></section>
<section id="about"><h2>Hey, I’m Sean.</h2><div>${map(ABOUT, p => `<p>${p}</p>`)}</div></section>
<section id="name">${nameForm('What’s your place called?', 'See it')}<div class="act">${text()}${call(ME.phone)}</div></section></main>${foot}`,
`const H=document.querySelector('.hero');H.addEventListener('click',e=>{const b=e.target.closest('.kinds button');if(!b)return;const k=b.dataset.k;H.dataset.k=k;for(const x of H.querySelectorAll('.kinds button'))x.setAttribute('aria-pressed',x==b);for(const f of H.querySelectorAll('figure'))f.hidden=f.dataset.k!=k});`);

/* 2. Neighbor: the real towns around Wakefield, and a town line sign that says your name */
const M = JSON.parse(fs.readFileSync(D('map.json'))), near = ['Wakefield', 'Reading', 'Stoneham', 'Melrose', 'Saugus', 'Lynnfield', 'Peabody', 'Woburn', 'Malden', 'Medford', 'North Reading', 'Winchester', 'Wilmington', 'Burlington', 'Lynn', 'Middleton', 'Danvers', 'Everett', 'Revere', 'Arlington', 'Salem', 'Swampscott'], nudge = { Wakefield: [28, 72], Stoneham: [-20, 14], Reading: [-20, 10], Lynnfield: [30, -30], Woburn: [-70, 60], Lynn: [60, -20], Saugus: [0, -150], Winchester: [40, 90] };
const svg = `<svg class="map" viewBox="-760 -760 1520 1520" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Map of Wakefield and the towns around it"><rect x="-3000" y="-3000" width="6000" height="6000" fill="#8fcbe8"/>${map(M.t, ([n, d], i) => `<path class="${n == 'Wakefield' ? 'home' : 't' + i % 4}" d="${d}"/>`)}<g class="water">${map(M.w, ([, d]) => `<path d="${d}"/>`)}</g><g class="names">${map(M.t.filter(t => near.includes(t[0])), ([n, , c]) => `<text x="${c[0] + (nudge[n]?.[0] || 0)}" y="${c[1] + (nudge[n]?.[1] || 0)}"${n == 'Wakefield' ? ' class="h"' : ''}>${n}</text>`)}</g></svg>`;
const sign = (a, b, c, k = '', tag = 'p') => `<div class="sign ${k}"><svg viewBox="0 0 400 270" preserveAspectRatio="none" aria-hidden="true"><path d="M8 34C70 4 145 4 200 30C255 4 330 4 392 34V250C330 226 255 226 200 256C145 226 70 226 8 250Z"/></svg><div>${a ? `<small>${a}</small>` : ''}<${tag}>${b}</${tag}>${c ? `<small class="b">${c}</small>` : ''}</div></div>`;
page('neighbor', 'look 2', '#00573a', `<header><b class="me">Sean Joudrie</b>${nav}<a class="tel" href="${CALL}">${ME.phone}</a>${menu}</header>
<div class="hero">${svg}<div class="post">${sign('', 'Websites for local places', 'Sean Joudrie, Wakefield, Mass.', '', 'h1')}<i class="leg"></i><i class="leg r"></i></div>
<div class="say"><p>I’m Sean. I live in Wakefield and I build websites for restaurants, barbers, garages and shops around here. I’ll come to you.</p><div class="act">${text()}${call(ME.phone)}</div></div></div>
<main><section id="work"><h2>Take a look inside</h2><p class="sub">${NOTE.split('. ')[0]}.</p><div class="street">${map([['restaurant-photo', 'Restaurant'], ['barber-classic', 'Barbershop'], ['garage-bold', 'Garage'], ['salon-photo', 'Hair salon'], ['cafe-warm', 'Cafe'], ['dentist-clean', 'Dentist']], ([f, t]) => `<a href="#work">${pic(f, 'c', t + ' sample website')}<b>${t}</b></a>`)}</div></section>
<section id="name"><div>${nameForm('What’s your place called?', 'Put it up')}</div>${sign('Entering', '<span id="yours">Your Place</span>', 'Open today', 'mine')}</section>
<section id="how"><h2>How we get there</h2><ol>${map(HOW, ([t, p]) => `<li><h3>${t}</h3><p>${p}</p></li>`)}</ol></section>
<section id="get"><h2>What you get</h2><ul>${map(GET, ([t, p]) => `<li><h3>${t}</h3><p>${p}</p></li>`)}</ul><div class="price"><p class="big">${PRICE[0]}</p><p>${PRICE[1]}</p></div></section>
<section id="plan"><h2>If you want me around after</h2><div class="two">${map(PLANS, ([t, p]) => `<div><h3>${t}</h3><p>${p}</p></div>`)}</div><p class="exl"><b>You can also ask for:</b> ${EXTRAS.map((e, i) => i ? e[0].toLowerCase() + e.slice(1) : e).join(', ').replace('google', 'Google')}.</p></section>${reviews}
<section id="ask"><h2>What people ask me</h2><div class="qs">${faq}</div></section>
<section id="about"><h2>I’m right up the road.</h2><div>${map(ABOUT, p => `<p>${p}</p>`)}<div class="act">${text()}${call(ME.phone)}</div></div></section></main>${foot}`,
`const I=document.getElementById('nm'),Y=document.getElementById('yours'),B=Y.closest('div');const put=()=>{Y.textContent=I.value.trim()||'Your Place';let s=0;Y.style.fontSize='';while(s++<40&&(Y.scrollWidth>B.clientWidth||Y.offsetHeight>B.clientHeight*.62))Y.style.fontSize=parseFloat(getComputedStyle(Y).fontSize)*.94+'px'};I.addEventListener('input',put);document.fonts.ready.then(put);addEventListener('resize',put);`);

/* 3. Plain: quiet. Every heading is the owner's own question. Slide from outline to finished. */
page('plain', 'look 3', '#ffffff', `<header><b class="me">Sean Joudrie</b>${nav}<a class="tel" href="${CALL}">${ME.phone}</a>${menu}</header>
<div class="hero"><h1>Hi, I’m Sean. <br>I make websites for local businesses.</h1><div class="say"><p>I’m from Wakefield, Massachusetts, and I work with places here and in the towns around it.</p><div class="act">${text()}${call(ME.phone)}</div></div></div>
<figure class="slide"><div class="fr">${['c', 'p'].map(m => `<div class="m-${m}">${pic('yours-photo-salon', m, 'The finished sample website')}${pic('wire', m, 'The same website as a rough outline', 'class="wire"')}</div>`).join('')}<i class="ln" aria-hidden="true"></i><input type="range" min="0" max="100" value="45" aria-label="Slide from the outline to the finished website"></div><figcaption><span>The outline I show you first</span><span>The finished website</span></figcaption></figure>
<main><section id="work"><h2>What does your work look like?</h2><div><p>${NOTE.split('. ')[0]}. Open any of them and tap around.</p><div class="grid">${map([['builder-classic', 'Builder'], ['cafe-warm', 'Cafe'], ['garage-bold', 'Garage'], ['restaurant-photo', 'Restaurant']], ([f, t]) => `<a href="#work">${pic(f, 'c', t + ' sample website')}<b>${t}</b></a>`)}</div></div></section>
<section id="get"><h2>What do I get?</h2><div><dl>${map(GET, ([t, p]) => `<div><dt>${t}</dt><dd>${p}</dd></div>`)}</dl></div></section>
<section id="how"><h2>How does it go?</h2><div><ol>${map(HOW, ([t, p]) => `<li><b>${t}.</b> ${p}</li>`)}</ol></div></section>
<section id="price"><h2>What does it cost?</h2><div><p class="big">${PRICE.join(' ')}</p></div></section>
<section id="plan"><h2>What about after?</h2><div>${map(PLANS, ([t, p]) => `<p><b>${t}.</b> ${p}</p>`)}<p>${'You can also ask for ' + EXTRAS.map(e => e[0].toLowerCase() + e.slice(1)).join(', ').replace('google', 'a Google').replace(', a month', ' or a month')}.</p></div></section>${reviews}
<section id="ask"><h2>Anything else?</h2><div class="qs">${faq}</div></section>
<section id="about"><h2>Who am I talking to?</h2><div>${map(ABOUT, p => `<p class="big">${p}</p>`)}</div></section>
<section id="name"><h2>What’s your place called?</h2><div>${nameForm('Type it in and see it on a sample.', 'Show me')}<div class="act">${text()}${call(ME.phone)}</div></div></section></main>${foot}`,
`const R=document.querySelector('.slide input'),F=document.querySelector('.fr');R.addEventListener('input',()=>F.style.setProperty('--x',R.value+'%'));`);
