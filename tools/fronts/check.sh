# bash tools/fronts/check.sh <slug …>   the engine's own check on each place's pages (phone and computer, every tap, every fact). One line each, and what's bad
cd "${FRONTS:-$HOME/fronts}/w"; for s in "$@"; do (cd "$s" && node engine/check.mjs 2>&1 | grep -E "^(BAD|[0-9]+ bad|Error|.*Error:)" | cut -c1-330 | sed "s/^/$s  /"); done
