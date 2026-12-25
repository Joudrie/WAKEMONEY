// The board, the swipe cards, the script maker, the agreement and the receipt are chat 4's app (app.js and maker.js in private/app).
// This hooks them up to the new front and the small files. Every hook has to find its spot exactly once, or the build stops.
export const hook = (maker, app) => {
  const swap = (what, a, b) => { const n = typeof a == 'string' ? app.split(a).length - 1 : (app.match(new RegExp(a.source, a.flags.replace('g', '') + 'g')) || []).length; if (n != 1) throw new Error(`Hook "${what}" found ${n} spots in app.js. Chat 4's app changed there, so fix it in tools/team/engine.mjs.`); app = app.replace(a, () => b); };
  swap('names', 'NAMES=D.all.map(a=>plain(a.n))', 'NAMES=WX.names');
  swap('find', /const find=q=>\{const w=plain\(q\).+/, 'const find=q=>WX.find(plain(q).trim());');
  swap('one business', 'const biz=i=>{const a=D.all[i];', 'const biz=i=>{const a=WX.at(i);');
  swap('short names', /let KY=null;const keys=\(\)=>\{.+?return KY=\{K,I\}\}/, 'const keys=()=>WX.keys()');
  swap('a mark on one', 'n:D.all[i].n,k:D.all[i].i}', 'n:WX.at(i).n,k:WX.at(i).i}');
  swap('place in the list', 'IX=new Map(D.all.map((b,i)=>[b,i]))', 'IX={get:b=>b.gi}');
  swap('answers', 'if(SAY.c!==C){SAY.c=C;', 'if(SAY.c!==C||SAY.l!==WX.loaded){SAY.c=C;SAY.l=WX.loaded;');
  swap('board search', 'const r=refAt(i),a=D.all[i];', 'const r=refAt(i),a=WX.at(i);');
  swap('pick a town', "v=x===''?'all':'all:'+x;SH.t=x===''?null:+x;history.replaceState({g,v},'')", "go('documents',x===''?'all':'all:'+x)");
  swap('list row', "m.onclick=()=>go('scripts','make:'+IX.get(b));x.append(m);return r};", "m.onclick=()=>go('scripts','make:'+IX.get(b));x.append(m,WX.interested(refAt(b.gi),b));return r};");
  swap('ready mark', "c(b.n,'s-n');", "c((WX.ready(b)==2?'★ ':'')+b.n,'s-n');");
  swap('ready words', "are'} green. Gray means a guess.`", "are'} green, ${num(SR.filter(b=>WX.ready(b)==2).length)} ready to call (★). Gray means a guess.`");
  // The day's 20 from the call plan come first, in its order. Then whoever got missed on the days before.
  swap('order of the cards', "||dueNow(b,M,N))).sort((a,b)=>at(a)-at(b)||dueNow(b,M,N)-dueNow(a,M,N)||!!b.fp-!!a.fp||pts(b)-pts(a)||a.j-b.j)", "||dueNow(b,M,N))).filter(b=>WX.turn(b)<9||dueNow(b,M,N)).sort((a,b)=>at(a)-at(b)||dueNow(b,M,N)-dueNow(a,M,N)||WX.turn(a)-WX.turn(b)||a.j-b.j)");
  swap('offer on the card', "kv('What we found',b.w),", "kv('What we found',b.w),kv('Ask for',b.o)||'',kv('Offer',b.of)||'',");
  swap('offer day by day', "ln('Open',b.hr);", "ln('Ask for',b.o);ln('Offer',b.of);ln('When to call',b.hr);ln('Front page made',b.fp&&link(b.fp,'Open it'));");
  swap('proof day by day', "el('i','',again?'':b.h),el('b','',b.n)", "el('i','',again?'':b.h),el('b','',(b.c?'✓ ':'')+b.n)");
  swap('stand in the list', "&&F.every(([k,,,f])=>k==skip||SH.f[k]==null||f(b)==SH.f[k]))};", "&&WX.pass(b)&&F.every(([k,,,f])=>k==skip||SH.f[k]==null||f(b)==SH.f[k]))};");
  swap('stand chips', "const drawSheet=()=>{", "const drawSheet=()=>{WX.chips();");
  swap('demo in the list', "ln('Front page',L?.fp&&link(L.fp,'Open it'));", "if(L?.fp)x.append(WX.demo(L));");
  swap('after the last card', "if(t==null||SEE.all)return[el('p','',x)];", "if(t==null||SEE.all)return[el('p','',x),WX.doneBtn()];");
  swap('offer in the list', "ln('What we found',b.w);if(S.no)", "ln('What we found',b.w);ln('Say first',b.wr&&'“'+b.wr+'”');ln('Offer',b.of);if(S.no)");
  swap('card in the deck', "call.draggable=false;bd.append(call);", "call.draggable=false;bd.append(call,WX.demo(b)||'',WX.interested(refOf(b),b));");
  swap('back from the cards', "bk.onclick=()=>go('documents','')", "bk.onclick=()=>WX.back()");
  swap('old menu', 'v||menu();return}', 'v;return}');
  swap('go', /const go=\(a,b\)=>\{.+/, 'const go=(a,b)=>WX.go(a,b);');
  swap('show', /const show=\(a,b\)=>\{.+/, "const show=(a,b)=>{g=a;v=b;n=200;$('q').value=WX.q||'';WX.q='';draw()};");
  swap('old tabs', /for\(const k in GROUPS\)\{const b=el\('button','',GROUPS\[k\]\).+/, '');
  swap('old back', /\$\('back'\)\.onclick=.+popstate.+/, '');
  swap('old start', /brd\.start\(\(\)=>redo\(\)\);const at=history\.state;.+\s*\}\s*$/, '');
  for (const a of ["TOWN[b.tn||0]+' MA'", "TOWN[tnOf(b)]+' MA'"]) if (app.includes(a)) app = app.replaceAll(a, a.replace("+' MA'", '').replace(/^/, 'WX.area(') + ')');
  return maker + '\n' + app;
};
