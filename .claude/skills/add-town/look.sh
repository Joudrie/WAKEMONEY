# bash look.sh ~/towns/danvers    Opens the odd websites in a real browser until none are left, then sorts the town out once more.
D=$(cd "$1" && pwd); R=$(cd "$(dirname "$0")/../../.." && pwd)
for i in $(seq 1 60); do timeout 400 node "$R/tools/look.js" "$D" > "$D/look.log" 2>&1; tail -n 1 "$D/look.log"
  N=$(grep -oE '[0-9]+ left' "$D/look.log"); [ -z "$N" ] && grep -q done "$D/look.log" && break
  [ "$N" = "$WAS" ] && SAME=$((SAME+1)) || SAME=0; WAS=$N; [ "$SAME" -ge 3 ] && break; done   # a few websites never answer: stop after four rounds with no change
read -r T Z B ST X < "$D/args.txt"; env -u AWS_ACCESS_KEY_ID -u AWS_SECRET_ACCESS_KEY -u AWS_SESSION_TOKEN "$(dirname "$D")/py/bin/python" -I "$R/tools/town.py" "${T//_/ }" "$Z" "$B" "$D" "${ST:-MA}" "${X//_/ }" 2>&1 | tail -n 1 | cut -c1-300
