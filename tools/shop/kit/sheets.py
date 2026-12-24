# python3 sheets.py slug ...   lays out the tall pictures from look.js so they can be read in one go
from PIL import Image; import sys,os
for s in sys.argv[1:]:
    for m,w,h in (('phone',402,1500),('desk',760,1300)):
        f=f'shots/{m}_{s}_all.png'
        if not os.path.exists(f): continue
        a=Image.open(f).convert('RGB'); a=a if m=='phone' else a.resize((760,a.height*760//1280),Image.LANCZOS); n=-(-a.height//h); W=Image.new('RGB',(n*(w+10),h),'#777')
        for i in range(n): W.paste(a.crop((0,i*h,w,min(a.height,(i+1)*h))),(i*(w+10),0))
        W.save(f'shots/{m[0].upper()}_{s}.png')
