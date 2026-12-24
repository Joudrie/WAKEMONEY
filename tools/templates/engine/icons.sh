# bash icons.sh <lucide name> …   adds icons (Lucide, ISC license) to icons/
cd "$(dirname "$0")/icons"; for n in "$@"; do f=${LUCIDE:-$HOME/shop/node_modules/lucide-static/icons}/$n.svg; [ -f "$f" ] && grep -v 'license' "$f" | tr '\n' ' ' | sed -E 's/ +/ /g; s/.*<svg[^>]*> ?//; s/ ?<\/svg>.*//' > $n.txt || echo "no icon $n"; done
