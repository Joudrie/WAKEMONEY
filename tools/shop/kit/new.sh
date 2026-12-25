# bash new.sh <name>   makes a workshop w/<name> with its own copy of tools/fronts, for one builder
. @W@/env.sh; D=$W/w/$1; mkdir -p $D/tools $D/docs/demo $D/front/demo $D/shots; [ -d $D/tools/fronts ] || { cp -r $R/tools/fronts $D/tools/; git -C $R rev-parse HEAD > $D/base; }
ln -sfn $R/docs/demo/fonts $D/docs/demo/fonts; ln -sfn $R/docs/demo/fonts $D/front/demo/fonts; ln -sfn $W/node_modules $D/node_modules; cp $W/at.js $W/ats.py $W/own.js $W/icon.mjs $W/touch.js $D/
for f in front own do; do sed -e "s#$R/tools/fronts/#$D/tools/fronts/#g" -e "s#(_, k) => k % n == i)#(p, k) => process.env.SLUGS.split(' ').includes(p.slug))#" $W/$f.test.js > $D/$f.test.js; done
for f in v own check; do echo "D=$D bash $W/turn.sh $f \"\$@\"" > $D/$f.sh; done; echo "Ready: $D"
