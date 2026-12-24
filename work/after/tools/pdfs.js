const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const W=process.argv[2],OUT=process.argv[3];const T={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',woff2:'font/woff2'};
const s=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(W,'docs',p);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'application/octet-stream'});r.end(fs.readFileSync(f))}).listen(0,async()=>{
 const U=`http://localhost:${s.address().port}/`;const b=await chromium.launch(),p=await b.newPage({viewport:{width:1000,height:1200}});await p.goto(U);await p.waitForSelector('#tabs button');
 const go=async(v,k,d)=>{await p.evaluate(([v,k,d])=>{localStorage.clear();if(d)localStorage.setItem(k,JSON.stringify(d));history.replaceState({g:'documents',v},'')},[v,k,d]);await p.reload();await p.waitForSelector('.con')};
 const pdf=async(n,t)=>{await p.evaluate(t=>{document.title=t},t);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);await p.pdf({path:OUT+n,preferCSSPageSize:true,printBackground:true})};
 await go('con','wm-con2',{biz:'Fake Place Pizza LLC, 1 Example Street',owner:'Pat Example',cell:'(781) 555-0100',mail:'pat@fakeplacepizza.example',price:'800',look:'2027-01-12',wait:'0',plan:'1',rem:'text',what:'Homepage, menu page, hours, map and an order button that opens their Toast page. Thrown in free: a counter sign with a scan code and a holiday note',how:'half',by:'cash',on:'2027-01-05'});await pdf('Agreement-sample.pdf','Website agreement, sample');
 await go('con','wm-con2',{how:'',by:'',wait:'',plan:'',rem:'',on:'2027-01-05'});await p.evaluate(()=>{for(const d of document.querySelectorAll('.con .r>div'))if(d.querySelector('b')?.textContent=='Date')d.querySelector('span').textContent=''});await pdf('Agreement.pdf','Website agreement');
 await go('rec','wm-rec',{blank:true,biz:'',owner:'',date:'',web:'',ext:'',before:'',total:'',due:'',what:''});await pdf('Receipt.pdf','Receipt');
 await go('talk','x',null);await pdf('Talk-sheet.pdf','Talk sheet');await p.click('.chip:text-is("See one filled in")');await pdf('Talk-sheet-sample.pdf','Talk sheet, sample');

 await b.close();s.close()});
