# bash look.sh ~/towns/danvers    Opens the odd websites in a real browser until none are left, then sorts the town out once more.
D=$(cd "$1" && pwd); R=$(cd "$(dirname "$0")/../../.." && pwd)
for i in $(seq 1 60); do timeout 400 node "$R/tools/look.js" "$D" > "$D/look.log" 2>&1; tail -n 1 "$D/look.log"; grep -qE '(^| )0 left' "$D/look.log" && break; done
read -r T Z B < "$D/args.txt"; env -u AWS_ACCESS_KEY_ID -u AWS_SECRET_ACCESS_KEY -u AWS_SESSION_TOKEN "$(dirname "$D")/py/bin/python" -I "$R/tools/town.py" "${T//_/ }" "$Z" "$B" "$D" 2>&1 | tail -n 1 | cut -c1-300
