# check.sh <slug ...>   builds, makes the pictures again, and runs the real test. Must end with "bad 0". About a minute a page
. @W@/env.sh; cd $D; node tools/fronts/build.mjs $D/front "$@" > mk.log 2>&1 || { tail -5 mk.log; exit 1; }; [ -n "$FAST" ] || node @W@/preview.js $((40000 + RANDOM % 9000)) "$@"; node @W@/front.test.js "$@"
