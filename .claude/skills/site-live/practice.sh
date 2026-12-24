# bash .claude/skills/site-live/practice.sh [name]   makes the pretend garage for Sean's practice run and says the first step. No owner, no money
set -e; H=$(cd "$(dirname "$0")" && pwd); W=$(cd "$H/../../.." && pwd); D=$HOME/sites/${1:-practice}; P=$W/work/1-proof/02-body-shop
if [ -f "$D/live.json" ]; then cd "$D"; if grep -q '"job"' live.json; then node engine/live.mjs next --again; echo "(It was here already: $D. To start over: cd $D && node engine/live.mjs tour)"; else node engine/live.mjs tour; fi; exit; fi
[ -e "$D/site.json" ] || bash "$W/tools/maker/new.sh" "$D"
cp "$P/answers.txt" "$D/"; cp "$P/photos/20261120_070918.jpg" "$D/photos/in/door.jpg"; cp "$H/practice/site.json" "$D/"   # the only photo that's free to use without naming anybody: work/1-proof/CREDITS.md
cd "$D"; python3 engine/photo.py; node engine/build.mjs; node engine/check.mjs || echo '(Claude: look at those. It’s only practice, so it can go on)'; node engine/live.mjs tour
