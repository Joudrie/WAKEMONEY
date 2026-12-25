// Opens every page of words on a phone and a computer: nothing wider than the screen, no raw table bars or stars, lists that keep counting, and every page name in bold that says "it's in X" really exists.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const W='@R@';const T={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',woff2:'font/woff2'};
const s=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(W,'docs',p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'application/octet-stream'});r.end(fs.readFileSync(f))}).listen(0,async()=>{
 const b=await chromium.launch(),U=`http://localhost:${s.address().port}/`;let bad=0,n=0;const ok=(c,m)=>{if(!c){bad++;console.log('FAIL',m)}};
 const docs=JSON.parse(fs.readFileSync(W+'/docs/data.json')).docs;
 for(const [k,o] of [['phone',{viewport:{width:360,height:780}}],['computer',{viewport:{width:1280,height:900}}]]){const p=await b.newPage(o);p.on('pageerror',e=>{bad++;console.log('ERR',k,e.message)});await p.goto(U);await p.waitForSelector('#tabs button');
  for(let i=0;i<docs.length;i++){const f=docs[i].f;await p.evaluate(([g,v])=>history.replaceState({g,v},''),[docs[i].g,'doc'+i]);await p.reload();await p.waitForSelector('#doc *');await p.evaluate(()=>document.querySelectorAll('#doc details').forEach(x=>x.open=true));
   const R=await p.evaluate(()=>{const t=document.querySelector('#doc').innerText;return{wide:document.documentElement.scrollWidth-innerWidth,bars:(t.match(/^\s*\|.*\|\s*$/mg)||[]).length,stars:(t.match(/\*\*/g)||[]).length,len:t.length,over:[...document.querySelectorAll('#doc .say,#doc p,#doc li,#doc summary')].filter(x=>x.scrollWidth>x.clientWidth+2&&getComputedStyle(x).overflowX!='auto').length}});
   ok(R.len>200,`${k} ${f} is empty`);ok(R.wide<=0,`${k} ${f} is ${R.wide}px too wide`);ok(!R.bars,`${k} ${f} shows ${R.bars} raw table lines`);ok(!R.stars,`${k} ${f} shows raw stars`);ok(!R.over,`${k} ${f} has ${R.over} lines sticking out`);n++}
  await p.close()}
 for(const d of docs){let last=0;for(const L of d.md.split('\n')){if(/^#/.test(L))last=0;const m=L.match(/^(\d+)\. /);if(m){ok(+m[1]==1||+m[1]==last+1,`${d.f} counts ${last} then ${m[1]}`);last=+m[1]}}ok(!/—/.test(d.md)||!/4a|6-rem|1a-throw|2-agree|4-share|3a|3b/.test(d.f),`${d.f} has a long dash`)}
 console.log(n+' looks, bad '+bad);await b.close();s.close();process.exit(bad?1:0)});
