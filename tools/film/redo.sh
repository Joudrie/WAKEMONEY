# blend the menu shot, then redo only the seconds that used refilmed shots
python3 - <<'P'
import numpy as np, glob
from PIL import Image
for i in range(44,105):
    a=sum((np.asarray(Image.open(f'foot/morphb/{i:04d}_{k}.jpg'),float)/255)**2.2 for k in range(4))/4
    Image.fromarray((a**(1/2.2)*255+.5).astype('uint8')).save(f'foot/morph/{i:04d}.jpg',quality=94,subsampling=0)
P
python3 cnt.py
for r in "480 620" "2880 3120" "3114 3372"; do set -- $r; for f in $(seq -f %05g $1 $(($2-1))); do rm -f out/$f.jpg; done; done
(node render.js 480 620 1 out & node render.js 2880 3000 1 out & node render.js 3000 3120 1 out & node render.js 3120 3372 1 out & wait)
ls out | wc -l
