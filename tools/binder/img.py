# python3 img.py <shots/raw> <out>   makes the pictures small enough for the pages
import sys,glob,os
from PIL import Image
a,o=sys.argv[1:3];os.makedirs(o,exist_ok=True)
for f in glob.glob(a+'/*.png')+glob.glob(a+'/*.webp'):
    n=os.path.basename(f).rsplit('.',1)[0];im=Image.open(f).convert('RGB');w=560 if n.startswith('mix-') else 1000
    if im.width>w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    im=im.crop((0,0,im.width,min(im.height,round(im.width*2.17)))); im.save(f'{o}/{n}.jpg',quality=82 if w<900 else 86)
