# bash tools/shop/town.sh Peabody 01960 -71.02,-70.90,42.50,42.58 ~/towns/peabody [NH] ["other town,village"]
# Several zip codes: 01901,01902. The last two are only for New Hampshire or for small towns that share one list. "Salem NH" is looked up as Salem.
# Gets the public records for one town and runs tools/town.py on them until it's done. The box is west,east,south,north. Safe to run again: it keeps what it has.
# The first town reads 13 big loan files and keeps only this area's rows, so run it in the background. Towns next to each other in ~/towns share them.
T=$1; Z=$2; B=$3; S=${5:-MA}; X=$6; C=${T% $S}; E=eo_$(echo "$S" | tr A-Z a-z).csv; mkdir -p "$4"; D=$(cd "$4" && pwd); R=$(cd "$(dirname "$0")/../.." && pwd); export P=$(dirname "$D")/loans; mkdir -p "$P"; cd "$D"
PY=$(dirname "$D")/py; [ -x "$PY/bin/duck" ] || { python3 -m venv "$PY" && "$PY/bin/pip" -q install --disable-pip-version-check duckdb numpy pandas && ln -s python "$PY/bin/duck"; } || exit 1
one(){ [ -f "$P/$1.txt" ] && return; curl -sS --retry 3 -m 1500 "https://data.sba.gov/sites/default/files/distribution/SBA-OCA-2022-07-001/$1.csv" | grep -iE ',"?(woburn|peabody|medford|malden|burlington|danvers|winchester|middleton|wilmington|north reading|lynn|revere|everett|salem|beverly|swampscott|arlington|marblehead|nahant|topsfield|boxford|hamilton|wenham|ipswich|essex|manchester|manchester by the sea|gloucester|rockport|rowley|georgetown|newbury|newburyport|amesbury|salisbury|andover|north andover|lawrence|methuen|haverhill|pelham|windham|hudson|nashua|derry|londonderry|merrimack|bedford|hooksett|manchester-by-the-sea|south hamilton|s hamilton|magnolia|byfield|prides crossing|beverly farms|west boxford|hathorne|n reading|no reading|no\. reading|n\. reading|west newbury|west peabody|south lynnfield|dracut|billerica|north billerica|n billerica|n\. billerica|no billerica|no\. billerica|east billerica|e billerica|pinehurst|nutting lake|waltham|lexington|tewksbury|n andover|n\. andover|no andover|no\. andover)"?,"?(MA|NH)' > "$P/$1.part"; [ "${PIPESTATUS[0]}" = 0 ] && mv "$P/$1.part" "$P/$1.txt"; echo "$1 $(wc -l < "$P/$1.txt")"; }; export -f one
(echo public_150k_plus_240930; seq -f 'public_up_to_150k_%g_240930' 1 12) | xargs -P 4 -I{} bash -c 'one {}'
[ "$(ls "$P"/*.txt | wc -l)" = 13 ] || { echo "Some loan files are missing. Run this again."; exit 1; }
ln -sfn "$P" ppp; [ -s $E ] || curl -sS -m 90 https://www.irs.gov/pub/irs-soi/$E -o $E
IFS=, read -ra N <<< "$C${X:+,$X}"; for c in "${N[@]}"; do for s in 0 200 400 600 800 1000; do curl -sS -m 40 "https://npiregistry.cms.hhs.gov/api/?version=2.1&city=${c// /%20}&state=$S&enumeration_type=NPI-2&limit=200&skip=$s" -o "npi_2_${c// /_}_$s.json" & done; wait; done
python3 -I - "$S" "$C" "$X" <<'P'
import json,glob,csv,sys
S=sys.argv[1]; T=[x.strip().upper() for x in (sys.argv[2]+','+sys.argv[3]).split(',') if x.strip()]; ids={}
for f in glob.glob('npi_2_*.json'):
    for r in json.load(open(f)).get('results',[]): ids[r['number']]=r
ok=[r for r in ids.values() if any(a['address_purpose']=='LOCATION' and a['city'].upper() in T and a['state']==S for a in r['addresses'])]; json.dump(ok,open('npi2.json','w'))
print('health registry',len(ok),'| loans',sum(1 for f in glob.glob('ppp/*.txt') for r in csv.reader(open(f,errors='ignore')) if len(r)==53 and r[6].strip().upper() in T and r[7]==S))
P
for i in $(seq 1 25); do env -u AWS_ACCESS_KEY_ID -u AWS_SECRET_ACCESS_KEY -u AWS_SESSION_TOKEN timeout 240 "$PY/bin/python" -I "$R/tools/town.py" "$T" "$Z" "$B" . "$S" "$X" > run.log 2>&1; tail -n 2 run.log | cut -c1-200; grep -q "more to do" run.log || break; done
ls -la town.json; echo "Next: node tools/look.js $D, run this once more, then read README.md on adding a town."
