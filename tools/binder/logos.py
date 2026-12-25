# python3 logos.py   writes the three logos to work/binder/logos/ as shapes, so they need no font. pip install fonttools brotli
import os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont as inst
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
H=os.path.dirname(os.path.abspath(__file__)); OUT=H+'/../../work/binder/logos/'
_c={}
def font(w,s):
    if (w,s) not in _c: _c[w,s]=inst(TTFont(H+'/fonts/MonaSans.woff2'),{a.axisTag:({'wght':w,'wdth':s}.get(a.axisTag,a.defaultValue)) for a in TTFont(H+'/fonts/MonaSans.woff2')['fvar'].axes})
    return _c[w,s]
def raw(t,w,s,track=0):
    f=font(w,s);g=f.getGlyphSet();cm=f.getBestCmap();x=0;L=[]
    for ch in t: n=cm[ord(ch)];L.append((n,x));x+=g[n].width+track
    b=[1e9,1e9,-1e9,-1e9]
    for n,x in L:
        p=BoundsPen(g);g[n].draw(p)
        if p.bounds: q=p.bounds;b=[min(b[0],q[0]+x),min(b[1],q[1]),max(b[2],q[2]+x),max(b[3],q[3])]
    return g,L,b
# text placed so its ink starts exactly at x and its capitals stand on y; give a width or a cap height
def text(t,x,y,wght=900,wdth=125,width=None,cap=None,track=0):
    g,L,b=raw(t,wght,wdth,track); H0=raw('H',wght,wdth)[2][3]; k=width/(b[2]-b[0]) if width else cap/H0; d=''
    for n,gx in L:
        p=SVGPathPen(g,lambda v:('%.1f'%v).rstrip('0').rstrip('.'));g[n].draw(TransformPen(p,(k,0,0,-k,x+(gx-b[0])*k,y)));d+=p.getCommands()
    return d,(b[2]-b[0])*k,H0*k
def save(n,w,h,body,a='#141414'):
    s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-8 -8 {w+16:.0f} {h+16:.0f}" role="img" aria-label="Sites by Sean Joudrie" fill="currentColor">{body}</svg>'
    open(OUT+n+'.svg','w').write(s.replace('currentColor',a)); return s
P=lambda d:f'<path d="{d}"/>'
# 1. The stack: three lines, every one the same width, like letters cut for a sign
W=1000; y=0; b=''
for t,s,tr in (('SITES BY',125,30),('SEAN',125,14),('JOUDRIE',112,6)):
    _,_,h=text(t,0,0,wdth=s,width=W,track=tr); 
    if t=='SITES BY':
        d,w,h=text(t,0,64,wdth=125,cap=64,track=20); b+=P(d)+f'<path d="M{w+28:.0f} 20H{W}V44H{w+28:.0f}Z"/>'; y=64+34; continue
    d,_,h=text(t,0,y+h,wdth=s,width=W,track=tr); b+=P(d); y+=h+34
save('1-stack',W,y-34,b)
# 2. The square: the J is a carpenter's square with its inch marks
d1,w1,_=text('S',0,430,cap=430); X=w1+34; T=104; R=X+300
sq=f'<path fill-rule="evenodd" d="M{R-T:.0f} 0H{R:.0f}V430H{X:.0f}V{430-T}H{R-T:.0f}Z'
for i in range(1,7): m=i*46; l=46 if i%2==0 else 28; sq+=f'M{R-T:.0f} {m-5}h{l}v10h-{l}Z'
for i in range(1,5): m=X+i*46-18; l=46 if i%2==0 else 28; sq+=f'M{m-5:.0f} {430-T}h10v{l}h-10Z'
sq+='"/>'; N=R+70
a,_,_=text('Sites by',N,92,wght=700,wdth=110,cap=88); c,wc,_=text('Sean',N,250,cap=118,track=-15); e,we,_=text('Joudrie',N,430,cap=118,track=-15)
save('2-square',N+max(wc,we),430,P(d1)+sq+P(a)+P(c)+P(e))
save('2-square-small',R,430,P(d1)+sq)
# 3. The joint: two boards locked together the way a drawer is made. One solid shape, with the joint and the letters cut out of it
import pathops
from fontTools.svgLib.path import parse_path
def shape(d): p=pathops.Path(); parse_path(d,p.getPen()); p.simplify(); return p
def out(p): q=SVGPathPen(None,lambda v:('%.1f'%v).rstrip('0').rstrip('.')); p.draw(q); return q.getCommands()
hh=300;t=70;d,w,_=text('SITES BY',56,hh/2+36,cap=72,track=12);A=56+w+44;x0=A+t+52;g,wg,_=text('SEAN JOUDRIE',x0,hh/2+50,cap=100);tot=x0+wg+56;s=hh/6
line=pathops.Path();q=line.getPen();E=[(A,-20),(A,s*.85),(A+t,s*.35),(A+t,s*2.65),(A,s*2.15),(A,s*3.85),(A+t,s*3.35),(A+t,s*5.65),(A,s*5.15),(A,hh+20)]
q.moveTo(E[0]);[q.lineTo(e) for e in E[1:]];q.endPath();line.stroke(14,pathops.LineCap.BUTT_CAP,pathops.LineJoin.MITER_JOIN,8)
b=shape(f'M0 0H{tot:.0f}V{hh}H0Z')
for c in (line,shape(d),shape(g)): b=pathops.op(b,c,pathops.PathOp.DIFFERENCE,fix_winding=True)
save('3-joint',tot,hh,P(out(b)))
