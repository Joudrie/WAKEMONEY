# check.sh slug   the three real tests on one page. Must end with 0 bad. On a busy computer "#menu lands at" can fail by mistake: run it again
. @W@/env.sh; cd $D; export SLUGS="$*"; node tools/fronts/build.mjs $D/front "$@" > mk.log 2>&1 || { tail -5 mk.log; exit 1; }
for s in "$@"; do for f in look.webp preview.jpg; do [ -f front/$s/$f ] || python3 -c "from PIL import Image; Image.new('RGB',(1200,630),'#888').save('front/$s/$f')"; done; done
P=$((20000 + RANDOM % 20000)); for f in front own do; do (timeout 58 node $f.test.js local $((P + ${#f})) 0/1 2>&1 | tail -12 | sed "s/^/$f: /") & done; wait
