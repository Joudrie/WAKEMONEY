const fs=require('fs'),P='@R@/private/',J=f=>JSON.parse(fs.readFileSync(P+f));
const S=J('script.json'),all=J('all.json'),batch=J('batch.json'),pr=J('prices.json').types,M=require(P+'app/maker.js')(S);
const get=a=>a.b!=null?{...a,...batch[a.b],q:a.q,i:a.i}:a;let n=0,bad=0;const seen=new Set();
const chk=(txt,id)=>{n++;for(const l of txt)if(/undefined|null|NaN|\[object|  |\.\.|\?\?|\{x\}| ,|\?\.| \.|^[a-z]/.test(l)||!l.trim()){bad++;if(bad<12)console.log('BAD',id,JSON.stringify(l))}};
const pool=[...all.filter(a=>a.b!=null).map(get),...S.types.map((t,i)=>({n:'Test Place',i,q:'none',w:''}))];
for(const b of pool)for(const how in M.HOW)for(const tone in M.TONE)for(const site of[...Object.keys(M.SITE),'ask'])for(const built of[0,1])for(const been of[0,1])for(const v of[0,1,2])for(const them of['','Maria'])for(const offer of S.types[b.i].o.keys()){
 const o={type:b.i,how,tone,site,built,been,like:been&&v?'the pasta':'',v,them,offer,me:'Sean',num:'781-555-0100'};chk(M.write(b,o,pr),[b.n,how,tone,site,v].join())}
for(const b of pool)for(const offer of S.types[b.i].o.keys())for(const[q,a]of M.answers(b,{type:b.i,offer,site:b.q},pr))chk([a],'answer '+b.n+q);
for(const a of all){const b=get(a);chk(M.write(b,{type:b.i,how:'call',tone:'nums',site:b.q,offer:0,v:0,me:'Sean'},pr),b.n)}
console.log('scripts checked',n,'bad',bad);
const show=(nm,o)=>{const b=get(all.find(a=>a.n.startsWith(nm)));console.log('\n## '+b.n,JSON.stringify(o));console.log(M.write(b,{type:b.i,how:'call',tone:'nice',site:b.q,offer:0,v:0,me:'Sean',num:'781-555-0100',...o},pr).join('\n'))};
show('Ciao Amici',{been:1,like:'the chicken parm'});show('Ciao Amici',{tone:'nums',v:1});show('Caffe Italia',{});show('Casale Law',{tone:'nums',v:1});show('Pilot Plumbing',{tone:'short'});show("Joe's Auto",{tone:'nums'});show('Joy Dental',{how:'walk'});show('Mitrano',{how:'walk',built:1});show('Slice Pizza',{how:'vm'});show('Synergy',{how:'text'});show('Hayes',{how:'email',tone:'nums'});
const b=get(all.find(a=>a.n.startsWith('Slice')));console.log('\nANSWERS',M.answers(b,{type:b.i,offer:2,site:b.q},pr).slice(0,3));
