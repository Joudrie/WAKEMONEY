import{load,rename}from'@@names.js';
const H=$('.hero'),I=$('#nm'),pc=matchMedia('(min-width:900px)'),spots=[$('.show .comp'),$('.show .ph')];let kind=H.dataset.k;
const on=()=>$(`.kinds [data-k="${kind}"]`);
// Once there's a name, the picture is swapped for the real sample with their name on it. Only the ones on screen load.
const size=b=>{const f=$('iframe',b);if(!f)return;const w=b==spots[0]?1280:390,k=b.clientWidth/w;f.style.width=w+'px';f.style.height=Math.ceil(b.clientHeight/k)+'px';f.style.transform=`scale(${k})`};
const live=()=>{const b=on().dataset;for(const s of spots){if(s==spots[0]&&!pc.matches)continue;let f=$('iframe',s);const url=new URL(`samples/${b.f}/${b.s}/index.html`,location.href.split('?')[0]).href;
if(name&&f&&f.dataset.u==url){rename(f,b.s,name);continue}f?.remove();if(!name)continue;f=document.createElement('iframe');f.tabIndex=-1;f.inert=true;f.setAttribute('aria-hidden','true');f.dataset.u=url;s.append(f);size(s);load(f,url,b.s,()=>name,()=>{f.classList.add('on')})}
$('.show .open').href=new URL(`work/?see=${b.f}-${b.s}${name?'&for='+encodeURIComponent(name):''}`,location.href.split('?')[0]).href};
const pick=k=>{kind=k;H.dataset.k=k;for(const x of $$('.kinds button'))x.setAttribute('aria-pressed',x.dataset.k==k);for(const m of $$('.show img'))m.hidden=m.dataset.k!=k;live()};
const who=$('.who'),hi=who.textContent,tell=()=>{who.textContent=name?'I’m Sean, from Wakefield. This is a sample with your name on it.':hi};
$('.kinds').onclick=e=>{const b=e.target.closest('button');if(b)pick(b.dataset.k)};
let t;const put=now=>{name=I.value.trim().slice(0,48);clearTimeout(t);t=setTimeout(()=>{carry();tell();live()},now?0:260)};
I.oninput=()=>put();$('.nm').onsubmit=e=>{e.preventDefault();if(!I.value.trim())return I.focus();I.blur();put(1);if(!pc.matches)$('.kinds').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})};
let r;addEventListener('resize',()=>{clearTimeout(r);r=setTimeout(()=>{live();spots.forEach(size)},150)});
// Links Sean already sent: ?for=Their+Name&kind=food, garage, office or salon
const was={food:'pizza',office:'dentist'}[Q.get('kind')]||Q.get('kind');if(name){tell();I.value=name;$('h1').textContent=`This could be ${name}.`;document.title=`A sample for ${name}, by Sean Joudrie`}
if(was&&$(`.kinds [data-k="${CSS.escape(was)}"]`))pick(was);else if(name)live();
