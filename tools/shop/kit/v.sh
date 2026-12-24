# v.sh phone|desk k,k,k slug …   builds, takes a picture of each page at each scroll step k (0 to 3), puts them all in shots/v.png
. @W@/env.sh; cd $D; m=$1; k=$2; shift 2
node tools/fronts/build.mjs $D/front "$@" > mk.log 2>&1 || { grep -vE "^\s+at " mk.log | tail -12; exit 1; }
for s in "$@"; do rm -f shots/at_${s}_*.png; (timeout 55 node at.js $m $s $k $T 2>&1 | grep -v 404 | cut -c1-300 | head -8) & done; wait; python3 -I ats.py v ${W0:-330} "$@"
