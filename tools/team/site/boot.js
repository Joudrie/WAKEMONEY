// Gets the small files. A town's list loads when somebody opens it.
const store={get(n){try{return localStorage.getItem(n)}catch{return null}},set(n,v){try{localStorage.setItem(n,v)}catch{}},del(n){try{localStorage.removeItem(n)}catch{}},keys(){try{return Object.keys(localStorage)}catch{return[]}}};
const HTML=document.documentElement,byId=i=>document.getElementById(i),ask=async f=>{const u='team/'+f+'?'+(window.WMV[f]||'');for(let i=0;;i++)try{const r=await fetch(u);if(!r.ok)throw Error(f);return r}catch(e){if(i>1)throw e;await new Promise(q=>setTimeout(q,500*(i+1)))}},grab=async f=>(await ask(f)).json(),raw=async u=>{const r=await fetch(u);if(!r.ok)throw Error(u);return r.blob()};
const plain0=s=>s.toLowerCase().replace(/['’`.,]/g,'');
const WX=(()=>{const all=[],stub=[],names=[],got=new Map();let C=null,NM=null,KY=null;
 const put=b=>{all[b.gi]=b;names[b.gi]=plain0(b.n);WX.loaded++;KY=null};
 // Two people tapping, or one tapping twice, still loads it once. A failed one can be tried again.
 const once=(k,f)=>{if(!got.has(k))got.set(k,f().catch(e=>{got.delete(k);throw e}));return got.get(k)};
 return{all,names,ready:checked,loaded:0,q:'',set core(c){C=c},get core(){return C},put,at:i=>all[i]||stub[i],has:i=>!!all[i],
  town:t=>once('t'+t,async()=>{const f=slug(C.cols.towns[t]),L=ahead?.[0]==f&&await ahead[1]||await grab('towns/'+f+'.json');for(const b of unpack(L))put(b)}),
  every:()=>Promise.all(C.cols.towns.map((_,t)=>WX.town(t))),
  allNames:()=>once('n',async()=>{const N=await grab('names.json');N.forEach((L,t)=>L.g.forEach((gi,j)=>{if(all[gi])return;stub[gi]={n:L.n[j],gi,i:L.i[j],c:['GREEN','YELLOW','CHECK','RED'][L.c[j]],tn:t,key:L.k[j]||slug(L.n[j])+'-'+t};names[gi]=plain0(L.n[j])}));WX.loaded++;KY=null}),
  map:()=>once('m',()=>grab('map.json')),
  keys:()=>{if(KY)return KY;const K=[],I=new Map();for(const L of[all,stub])L.forEach((b,i)=>{if(!K[i])K[i]=b.key;if(!I.has(b.key))I.set(b.key,i)});return KY={K,I}},
  find:(w,max=8)=>{if(!w)return[];const R=[],H={GREEN:0,YELLOW:1,CHECK:2,RED:3};names.forEach((n,i)=>{const p=n.indexOf(w);if(p>=0)R.push([(p?n.includes(' '+w)?1:2:0)*10+H[WX.at(i).c],i])});return R.sort((a,b)=>a[0]-b[0]||a[1]-b[1]).slice(0,max).map(r=>r[1])},
  turn:()=>0,area:n=>/ NH$/.test(n)?n:n+' MA'}})();
const msg=x=>{const m=byId('msg');m.textContent=x||'';m.hidden=!x};
// Came straight to a town? Its list starts loading right away, together with everything else.
const early=location.hash.match(/^#town\/([a-z0-9-]+)$/),ahead=early&&window.WMV['towns/'+early[1]+'.json']?[early[1],grab('towns/'+early[1]+'.json').catch(()=>null)]:null;
let WM;(async()=>{const late=setTimeout(()=>{if(location.hash.length>1)msg('Loading…')},700);
 try{const[c,l]=await Promise.all([grab('core.json'),grab('leads.json')]);WX.core=c;for(const d of l.days)for(const b of d.l){WX.put({...b.z,tn:b.z.tn||0});delete b.z}
  WM={D:{...c,all:WX.all,calls:l},store,file:i=>raw('files/'+encodeURIComponent(c.files[i])),photo:i=>raw('photos/'+encodeURIComponent(c.photos[i]))};
  startEngine();window.WMR=1;clearTimeout(late);msg('')}
 catch(e){console.error(e);clearTimeout(late);msg('The site did not load. Check your signal and reload.')}})();
