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
  swap('ready mark', "c(b.n,'s-n');", "c((WX.ready(b)==2?'✓ ':'')+b.n,'s-n');");
  swap('ready words', "are'} green. Gray means a guess.`", "are'} green, ${num(SR.filter(b=>WX.ready(b)==2).length)} ready to call (✓). Gray means a guess.`");
  swap('card in the deck', "call.draggable=false;bd.append(call);", "call.draggable=false;bd.append(call,WX.interested(refOf(b),b));");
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
