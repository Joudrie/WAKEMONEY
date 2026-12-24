const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)];
const Q=new URLSearchParams(location.search);let name=(Q.get('for')||'').trim().slice(0,48);
const menu=$('.menu'),shutMenu=()=>{document.body.classList.remove('open');menu.setAttribute('aria-expanded',false);menu.textContent='Menu'};
menu.onclick=()=>{if(document.body.classList.contains('open'))return shutMenu();document.body.classList.add('open');menu.setAttribute('aria-expanded',true);menu.textContent='Close'};
$('header nav').addEventListener('click',e=>e.target.closest('a')&&shutMenu());addEventListener('keydown',e=>{if(e.key=='Escape'&&document.body.classList.contains('open')){shutMenu();menu.focus()}});
// The name they typed goes into the text to Sean, the links and the address bar, so the link can be shared
const carry=()=>{for(const a of $$('a[href^="sms:"]'))a.href='sms:+17812819615?&body='+encodeURIComponent(`Hi Sean, I'd like to see a website for my business. It's called ${name?name+'.':''}`);
for(const a of $$('a[href]')){const h=a.getAttribute('href');if(/^(sms|tel|mailto|https?|#)/.test(h)||/privacy/.test(h))continue;const u=new URL(a.href);name?u.searchParams.set('for',name):u.searchParams.delete('for');a.href=u.href}
const u=new URL(location.href);name?u.searchParams.set('for',name):u.searchParams.delete('for');if(u.href!=location.href)history.replaceState(history.state,'',u.href)};
if(name)document.head.append(Object.assign(document.createElement('meta'),{name:'robots',content:'noindex'}));carry();
