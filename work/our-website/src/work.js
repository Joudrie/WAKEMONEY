import{load,rename}from'@@names.js';
const V=$('.view'),I=$('#nm'),A=$$('.grid a'),L=A.map(a=>{const[k,s]=new URL(a.href).searchParams.get('see').split('-');return{k,s,t:$('b',a).textContent}});let at=null,shown;const F=$('.view iframe');
I.value=name;let t;I.oninput=()=>{clearTimeout(t);t=setTimeout(()=>{name=I.value.trim().slice(0,48);carry()},200)};
$('.nm').onsubmit=e=>{e.preventDefault();name=I.value.trim().slice(0,48);if(!name)return I.focus();carry();I.blur();$('.all').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
// The viewer. ?see=barber-classic opens right to one, and the phone's back button closes it
const show=(k,s)=>{const x=L.find(l=>l.k==k);if(!x)return hide();s=$(`.v-sty [data-s="${CSS.escape(s||'')}"]`)?s:x.s;at={k,s};$('.v-top b').textContent=name||x.t;for(const b of $$('.v-sty button'))b.setAttribute('aria-pressed',b.dataset.s==s);if(!V.open)V.showModal();const u=new URL(`../samples/${k}/${s}/index.html`,location.href.split('?')[0]).href;if(shown!=u){shown=u;F.classList.remove('on');load(F,u,s,()=>name,()=>F.classList.add('on'))}else rename(F,s,name)};
const hide=()=>{at=null;if(V.open)V.close()};
const go=(k,s,push)=>{const u=new URL(location.href);u.searchParams.set('see',k+'-'+s);history[push?'pushState':'replaceState'](push?{in:1}:history.state,'',u.href);show(k,s)};
const out=()=>{const u=new URL(location.href);u.searchParams.delete('see');history.replaceState(null,'',u.href);hide()};
for(const[i,a]of A.entries())a.onclick=e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();go(L[i].k,L[i].s,1)};
$('.shut').onclick=out;V.addEventListener('cancel',e=>{e.preventDefault();out()});$('.next').onclick=()=>{const x=L[(L.findIndex(l=>l.k==at.k)+1)%L.length];go(x.k,x.s)};$('.v-sty').onclick=e=>{const b=e.target.closest('button');if(b)go(at.k,b.dataset.s)};
const read=()=>{const v=new URLSearchParams(location.search).get('see');v?show(...v.split('-')):hide()};addEventListener('popstate',read);read();
