// The agreement maker: fits the phone, warns before printing an unsigned one, asks before clearing, copies with the date and price, prints on two pages. Run it after tools/shop/setup.sh: node ~/shop/con.test.js
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const W='@R@',S='@W@/shots/';const T={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',woff2:'font/woff2'};
const s=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(W,'docs',p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'application/octet-stream'});r.end(fs.readFileSync(f))}).listen(0,async()=>{
 const U=`http://localhost:${s.address().port}/`;const b=await chromium.launch();let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('FAIL',m)}};
 const run=async(n,o,data,sign)=>{const c=await b.newContext({permissions:['clipboard-read','clipboard-write'],...o}),p=await c.newPage();p.on('pageerror',e=>{bad++;console.log('ERR',e.message)});await p.goto(U);
  await p.waitForSelector('#tabs button');await p.evaluate(d=>localStorage.setItem('wm-con2',d),JSON.stringify(data));await p.evaluate(()=>history.replaceState({g:'documents',v:'con'},''));await p.reload();await p.waitForSelector('.con');
  ok(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=0,n+' wide');
  if(sign)for(const i of [0,1]){const q=p.locator('.pad canvas').nth(i);await q.scrollIntoViewIfNeeded();const r=await q.boundingBox();await p.mouse.move(r.x+30,r.y+80);await p.mouse.down();for(let k=0;k<20;k++)await p.mouse.move(r.x+30+k*9,r.y+70+Math.sin(k)*25);await p.mouse.up()}
  await p.screenshot({path:S+'con_'+n+'.png',fullPage:true});
  await p.evaluate(()=>{window.__p=0;window.print=()=>window.__p++});
  const pr=p.locator('.chip:text-is("Print or save as PDF")');await pr.click();
  if(!sign){ok(await p.evaluate(()=>window.__p)==0,n+' warns first');console.log(await p.textContent('.warn'));await pr.click()}ok(await p.evaluate(()=>window.__p)==1,n+' prints');
  const f=await p.pdf({path:S+'con_'+n+'.pdf',preferCSSPageSize:true,printBackground:true});ok((f.toString('latin1').match(/\/Type\s*\/Page[^s]/g)||[]).length==2,n+' is one sheet, front and back');
  await p.click('.chip:text-is("Copy to text or email")');const t=await p.evaluate(()=>navigator.clipboard.readText());fs.writeFileSync(S+'con_'+n+'.txt',t);
  ok(/\nI agree to \$[^\n]+$/.test(t.trim())&&/Date: /.test(t),n+' text');
  // A plan that renews by itself has to say so, and how to stop it, before they sign.
  if(+data.plan)ok(/renews by itself every/.test(t)&&/To stop, text \(781\) 281-9615 or email/.test(t)&&/remind you in writing 5 to 30 days ahead|Every monthly bill shows/.test(t)&&/30 days after your website is live/.test(t)&&/and the plan \(/.test(t),n+' says the plan renews and how to stop');else ok(/No plan\. After the first 7 days/.test(t)&&!/renews by itself every/.test(t),n+' no plan');
  let asked=0;p.on('dialog',d=>{asked++;d.dismiss()});await p.click('.chip:text-is("Start a new one")');ok(asked==1&&await p.inputValue('[data-k=biz]')==data.biz,n+' asks before wiping');await c.close()};
 const base={biz:'Fake Place Pizza, 1 Example Street',owner:'Pat Example',cell:'(781) 555-0100',mail:'pat@fakeplacepizza.example',price:'800',look:'2026-12-30',wait:'0',plan:'1',rem:'text',what:'Homepage, menu page with prices, photo page, order button that opens Toast, hours, reviews, map and call button',how:'half',by:'cash',down:'',n:'2',on:'2026-12-23'};
 await run('phone',{viewport:{width:390,height:780},deviceScaleFactor:2},base,false);
 await run('desk',{viewport:{width:1280,height:900}},base,true);
 await run('none',{viewport:{width:390,height:780}},{...base,plan:'0',rem:'',wait:'30'},true);
 await run('month',{viewport:{width:390,height:780}},{...base,plan:'2',price:'700',how:'full'},true);
 await run('yrmonth',{viewport:{width:390,height:780}},{...base,plan:'7'},true);
 await run('works',{viewport:{width:390,height:780}},{...base,plan:'4',price:'950',rem:'mail'},true);
 await run('plan',{viewport:{width:390,height:780}},{...base,how:'plan',down:'250',n:'3',by:'card'},true);
 console.log('bad',bad);await b.close();s.close()});
