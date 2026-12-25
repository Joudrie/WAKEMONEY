# bash tools/maker/styles.sh [engine folder]   gets the newest styles from chat 5 into engine/, with what they stand on: base.css, the trade patterns, icons, lettering. Theirs are only copied, never changed here
set -e; cd "$(dirname "$0")/../.."; T=tools/templates/engine; O=${1:-tools/maker/engine}; W=$(mktemp -d); trap 'rm -rf "$W"' EXIT
if [ -d "$T/styles" ]; then cp -r "$T" "$W/engine"; else git fetch -q origin claude/chat-5-templates; git archive FETCH_HEAD "$T" | tar -x -C "$W" --strip-components=2; fi
E="$W/engine"; mkdir -p "$O/styles" "$O/fonts" "$O/icons"; cp -r "$E/styles/." "$O/styles/"; cp -r "$E/icons/." "$O/icons/"; cp "$E/base.css" "$E/motifs.mjs" "$O/"; [ ! -f "$E/colors.json" ] || cp "$E/colors.json" "$O/"; cp "$E"/fonts/*.woff2 "$O/fonts/"
# our own lettering stays, theirs is added
node -e 'const fs = require("fs"), [a, b] = process.argv.slice(1), r = f => fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : {}; fs.writeFileSync(b, JSON.stringify({ ...r(b), ...r(a) }, null, 1) + "\n")' "$E/fonts/fonts.json" "$O/fonts/fonts.json"
[ -n "$1" ] || bash tools/maker/slot.sh node tools/maker/wide.mjs   # how wide the new lettering runs
[ -n "$1" ] || echo "Styles: $(ls "$O/styles" | tr '\n' ' ')"
