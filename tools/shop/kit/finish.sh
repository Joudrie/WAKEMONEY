# bash finish.sh <slug> [<slug> <slug>]   after merge.py: builds, makes the preview pictures, runs the real tests, films the clip, and puts it all in work/fronts/<slug>/
# Up to three at a time, about 3 minutes each. NOCLIP=1 skips the filming. Must say "bad 0" three times
. @W@/env.sh; cd $R; export SLUGS="$*"; exec 8>$W/slots/finish; flock 8
node tools/fronts/build.mjs $W/front > $W/mk.log 2>&1 || { tail -5 $W/mk.log; exit 1; }; cd $W
node preview.js $((40000 + RANDOM % 9000)) "$@"
for f in front own do; do sed -e "s#(_, k) => k % n == i)#(p, k) => process.env.SLUGS.split(' ').includes(p.slug))#" $f.test.js > only_$f.test.js; done
P=$((20000 + RANDOM % 20000)); for f in front own do; do (timeout 170 node only_$f.test.js local $((P + ${#f})) 0/1 2>&1 | tail -12 | sed "s/^/$f: /") & done; wait
if [ -z "$NOCLIP" ]; then node srv.js > /dev/null & S1=$!; sleep 1; for s in "$@"; do rm -f out/$s.mp4; echo $s; done | xargs -P 2 -I{} node clip.js 0/1 {}; kill $S1; fi
for s in "$@"; do mkdir -p $R/work/fronts/$s; cp front/$s/preview.jpg front/$s/look.webp $R/work/fronts/$s/; [ -f out/$s.mp4 ] && cp out/$s.mp4 $R/work/fronts/$s/clip.mp4; ls $R/work/fronts/$s | tr '\n' ' '; echo " $s"; done
