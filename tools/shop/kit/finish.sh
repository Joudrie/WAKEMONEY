# bash finish.sh <slug ...>   after merge.py: builds, makes the preview pictures, runs the real test, films the clip, and puts it all in work/fronts/<slug>/
# Three at a time is best. NOCLIP=1 skips the filming (about 2 minutes a page). Must say "bad 0"
. @W@/env.sh; cd $R; exec 8>$W/slots/finish; flock 8
node tools/fronts/build.mjs $W/front > $W/mk.log 2>&1 || { tail -5 $W/mk.log; exit 1; }; cd $W
node preview.js $((40000 + RANDOM % 9000)) "$@"; [ -n "$NOTEST" ] || node front.test.js "$@"
if [ -z "$NOCLIP" ]; then for s in "$@"; do rm -f out/$s.mp4; echo $s; done | xargs -P 2 -I{} node clip.js {}; fi
for s in "$@"; do mkdir -p $R/work/fronts/$s; cp front/$s/{preview.jpg,look.webp,b1.webp,b2.webp,b3.webp} $R/work/fronts/$s/; [ -z "$NOCLIP" ] && [ -f out/$s.mp4 ] && cp out/$s.mp4 $R/work/fronts/$s/clip.mp4; ls $R/work/fronts/$s | tr '\n' ' '; echo " $s"; done
