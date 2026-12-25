# bash engine/ready.sh   puts node_modules in place for a customer's folder, also one that was just cloned on a new computer
cd "$(dirname "$0")/.."; W=${SHOP:-$HOME/shop}; [ -e node_modules/three ] && [ -e node_modules/esbuild ] && exit 0; rm -f node_modules
if [ -d "$W/node_modules/three" ]; then [ -d "$W/node_modules/axe-core" ] || (cd "$W" && npm i --silent --no-fund --no-audit axe-core@4.11.0 >/dev/null 2>&1) || true; ln -sfn "$W/node_modules" node_modules; else npm i --silent --no-fund --no-audit; fi
[ -e node_modules/esbuild ] || { echo 'node_modules could not be put in place. Run  npm i  here and read what it says.'; exit 1; }
