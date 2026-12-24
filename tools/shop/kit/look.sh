# look.sh <slug ...>   builds the pages and takes the whole page on a phone and on a computer: shots/P_<slug>.png and shots/D_<slug>.png
# SIZE=se, tiny, side, tab or big takes only the first screen at that size: shots/<size>_<slug>_0.png
. @W@/env.sh; cd $D; node tools/fronts/build.mjs $D/front "$@" > mk.log 2>&1 || { grep -vE "^\s+at " mk.log | tail -12; exit 1; }
N=; for s in "$@"; do [ -f front/$s/b3.webp ] || N="$N $s"; done; [ -z "$N" ] || ONLY="look stills" node @W@/preview.js $((40000 + RANDOM % 9000)) $N
for s in "$@"; do (if [ -n "$SIZE" ]; then node @W@/look.js $SIZE $s 0; else node @W@/look.js phone $s all; node @W@/look.js desk $s all; fi) 2>&1 | cut -c1-300 & while [ $(jobs -r | wc -l) -ge 2 ]; do sleep .3; done; done; wait
[ -n "$SIZE" ] && ls shots/${SIZE}_* || python3 -I @W@/sheets.py "$@"
