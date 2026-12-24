# save.sh <slug> [<slug> …]   for pages already merged into the repo: builds them, makes preview.jpg, look.webp and the 10 second clip, and puts all three in work/fronts/<slug>/
. @W@/env.sh; cd $W; node $R/tools/fronts/build.mjs $W/front "$@" > save.log 2>&1 || { tail -5 save.log; exit 1; }
for s in "$@"; do node preview.js $((21000 + RANDOM % 9000)) $s 2>/dev/null || node preview.js $((21000 + RANDOM % 9000)) $s || { echo "no preview for $s"; exit 1; }; done
curl -s -o /dev/null localhost:8131/ || { setsid node srv.js > srv.log 2>&1 < /dev/null & echo $! > srv.pid; sleep 1; }
one() { rm -f out/$1.mp4; node clip.js 0/1 $1; d=$R/work/fronts/$1; mkdir -p $d; cp front/$1/preview.jpg front/$1/look.webp $d/; cp out/$1.mp4 $d/clip.mp4; ls -la $d | awk -v s=$1 'NR>3{print s, $5, $9}'; }; export -f one; export R
printf '%s\n' "$@" | xargs -P ${P:-2} -I{} bash -c 'one {}'
[ -f srv.pid ] && kill $(cat srv.pid) 2>/dev/null; rm -f srv.pid
