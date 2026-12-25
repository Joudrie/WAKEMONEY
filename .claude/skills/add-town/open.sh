# bash ~/leads/open.sh <url> [picture.png]    Opens a page as a phone, at most two at a time on this computer. The rest wait their turn.
D=$(cd "$(dirname "$0")" && pwd); while :; do for n in 1 2; do exec 9>"/tmp/browser$n.lock"; flock -n 9 && { timeout 70 node "$D/open.js" "$@"; exit; }; done; sleep 1; done
