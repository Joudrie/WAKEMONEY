# bash tools/maker/new.sh <folder or name> [--front <slug>]   makes a customer's folder with its own copy of the maker. A plain name goes to ~/sites/<name>
set -e; H=$(cd "$(dirname "$0")" && pwd); D=; FRONT=; while [ $# -gt 0 ]; do case $1 in --front) FRONT=$2; shift 2 ;; -*) echo "I don't know $1"; exit 1 ;; *) D=$1; shift ;; esac; done
[ -n "$D" ] || D=$FRONT; [ -n "$D" ] || { echo 'Say where: bash tools/maker/new.sh ~/sites/<name> [--front <slug>]'; exit 1; }; case $D in */*) ;; *) D=$HOME/sites/$D ;; esac; mkdir -p "$D"; D=$(cd "$D" && pwd)
case $D/ in "$(cd "$H/../.." && pwd)"/*) echo 'Not inside WAKEMONEY: that repo is public. Use ~/sites/<name>.'; exit 1 ;; esac; [ ! -e "$D/site.json" ] || { echo "$D is already a website. Pick another name, or work in it."; exit 1; }
mkdir -p "$D/photos/in" "$D/docs" "$D/shots"; [ -f "$D/times.txt" ] || echo "$(date -u +%Y-%m-%dT%H:%M:%S.000Z) started" > "$D/times.txt"; [ -f "$D/answers.txt" ] || : > "$D/answers.txt"
cp -r "$H/engine" "$D/"; cp "$H/slot.sh" "$H/SITE.md" "$D/engine/"; [ -f "$H/taken.md" ] && cp "$H/taken.md" "$D/engine/"; [ ! -d "$H/../templates/engine/styles" ] || bash "$H/styles.sh" "$D/engine"; mkdir -p "$D/engine/fonts"; cp "$H"/../../docs/demo/fonts/* "$D/engine/fonts/"
printf 'node_modules\nshots\n.cache\nsite.json.bak\n' > "$D/.gitignore"
cat > "$D/package.json" <<J
{ "name": "$(basename "$D" | tr -cs 'a-zA-Z0-9\n' '-' | tr A-Z a-z)", "private": true, "type": "module", "scripts": { "build": "node engine/build.mjs" }, "dependencies": { "axe-core": "4.11.0", "esbuild": "0.28.2", "lucide-static": "1.96.0", "three": "0.188.0" } }
J
[ -d "$D/.git" ] || git -C "$D" init -q -b main; (cd "$D" && bash engine/ready.sh)
if [ -n "$FRONT" ]; then node "$H/front.mjs" "$FRONT" "$D"; elif [ ! -f "$D/site.json" ]; then printf '{\n  "kind": "",\n  "style": "",\n  "wants": {},\n\n  "name": "",\n  "town": "",\n  "state": "MA",\n  "phone": ""\n}\n' > "$D/site.json"; fi
echo "Ready: $D"
