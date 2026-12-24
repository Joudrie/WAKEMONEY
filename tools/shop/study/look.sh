# From any work folder outside the repo: bash <repo>/tools/shop/study/look.sh <group> '[["tag","url"],…]'   waits for one of 3 free turns, then opens the sites (up to 4) and makes <group>/sheet_<first tag>.jpg: one row per site, 5 phone screens then the computer view
S=$(cd "$(dirname "$0")" && pwd); mkdir -p slots; while :; do for i in 1 2 3; do exec 9>slots/$i; flock -n 9 && break 2; done; sleep .5; done
timeout 100 node "$S/look.js" "$1" "$2" 9>&-
python3 -I - "$1" "$2" <<'P'
import sys,json,glob,os; from PIL import Image
g=sys.argv[1]; T=[t for t,_ in json.loads(sys.argv[2])][:4]; rows=[]
for t in T:
    a=[Image.open(f).convert('RGB').resize((214,417)) for f in sorted(glob.glob(f'{g}/{t}_p*.jpg'))]; b=[Image.open(f).convert('RGB').resize((354,208)) for f in sorted(glob.glob(f'{g}/{t}_d*.jpg'))[:2]]
    if not a: continue
    r=Image.new('RGB',(5*218+358,421),'#666')
    for i,m in enumerate(a[:5]): r.paste(m,(i*218,0))
    for i,m in enumerate(b): r.paste(m,(5*218,i*211))
    rows.append(r)
if rows:
    S=Image.new('RGB',(rows[0].width,421*len(rows)),'#666')
    for i,r in enumerate(rows): S.paste(r,(0,i*421))
    o=f'{g}/sheet_{T[0]}.jpg'; S.save(o,quality=80); print('picture:',os.path.abspath(o))
P
