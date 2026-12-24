# bash tools/shop/setup.sh   gets a new computer ready to build and test front pages and the team site
# Makes a work folder outside the repo (default ~/shop, or set WORK=/some/folder). Safe to run again.
set -e
R=$(cd "$(dirname "$0")/../.." && pwd); W=${WORK:-$HOME/shop}; S=${SITE:-$(dirname "$R")/joudrie.github.io}; mkdir -p "$W/shots" "$W/out" "$W/w" "$W/slots" "$W/facts" "$W/media" "$W/front/demo"; W=$(cd "$W" && pwd)
[ -d "$W/node_modules/three" ] || (cd "$W" && npm init -y >/dev/null && npm i --silent --no-fund --no-audit esbuild@0.28 three@0.188 lucide-static@1.96 axe-core@4)
for f in "$R"/tools/shop/kit/* "$R"/tools/shop/tests/*; do n=$(basename "$f"); case $n in *.jpg) cp "$f" "$W/";; *) sed -e "s#@W@#$W#g" -e "s#@R@#$R#g" -e "s#@S@#$S#g" "$f" > "$W/$n";; esac; done
ln -sfn "$R/docs/demo/fonts" "$W/front/demo/fonts"
# pictures of the pages that exist already, so the tests of all pages have them (needs Sean's site repo next to this one)
for d in "$S"/*/; do n=$(basename "$d"); [ -f "$d/look.webp" ] && mkdir -p "$W/front/$n" && cp -u "$d/look.webp" "$d/preview.jpg" "$W/front/$n/"; done; true
cat > "$W/env.sh" <<V
export ESBUILD=$W/node_modules/.bin/esbuild NODE_PATH_3D=$W/node_modules W=$W R=$R S=$S
V
echo "Ready in $W. Next: . $W/env.sh, then bash $W/new.sh <name>. How to build a page: tools/shop/BUILD.md"
