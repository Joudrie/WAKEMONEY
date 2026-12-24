import sys,glob; from PIL import Image
out,w=sys.argv[1],int(sys.argv[2]); R=[sorted(glob.glob(f'shots/at_{s}_*.png')) for s in sys.argv[3:]]
I=[[Image.open(f).convert('RGB') for f in r] for r in R]; h=int(w*I[0][0].height/I[0][0].width); W=Image.new('RGB',(max(map(len,I))*(w+5),len(I)*(h+5)),'#777')
for y,r in enumerate(I):
    for x,m in enumerate(r): W.paste(m.resize((w,h),Image.LANCZOS),(x*(w+5),y*(h+5)))
W.save(f'shots/{out}.png')
