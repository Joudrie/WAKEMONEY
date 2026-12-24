# waits for one of 3 free turns so the computer isn't swamped, then runs v, own or check
f=$1; shift; while :; do for i in 1 2 3; do exec 9>@W@/slots/$i; flock -n 9 && break 2; done; sleep .4; done; bash @W@/$f.sh "$@" 9>&-
