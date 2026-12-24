# own.sh slug   the lower half of one page on phone and computer, in shots/own.png
. @W@/env.sh; cd $D; node tools/fronts/build.mjs $D/front "$1" > mk.log 2>&1 || { tail -5 mk.log; exit 1; }; rm -f shots/own_*.png; timeout 55 node own.js "$1" 2>&1 | grep -v 404
python3 -I - <<'P'
import glob; from PIL import Image
R=[[Image.open(f).convert('RGB') for f in sorted(glob.glob('shots/own_%s*.png'%n))] for n in 'pd']; hs=[560,400]; rows=[[m.resize((int(m.width*h/m.height),h),Image.LANCZOS) for m in r] for r,h in zip(R,hs)]
W=max(sum(m.width+6 for m in r) for r in rows); S=Image.new('RGB',(W,sum(hs)+6),'#777'); y=0
for r,h in zip(rows,hs):
    x=0
    for m in r: S.paste(m,(x,y)); x+=m.width+6
    y+=h+6
S.save('shots/own.png')
P
