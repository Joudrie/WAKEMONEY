# bash one.sh <kind> <style> [out root]   builds one sample into docs/templates/<kind>/<style>/
D=$(cd "$(dirname "$0")" && pwd); O=${3:-$D/../../docs/templates}; node "$D/engine/build.mjs" "$D/sites/$1.json" "$O/$1/$2" --style "$2" --shared ../../_ --photos "$D/photos/$1"
