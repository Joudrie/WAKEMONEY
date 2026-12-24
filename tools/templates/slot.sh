# bash slot.sh <command …>   waits for one of the three browser places on this computer, then runs the command
D=${SLOTS:-$HOME/study/slots}; mkdir -p "$D"; while :; do for i in 1 2 3; do exec 9>"$D/$i"; if flock -n 9; then "$@"; exit $?; fi; exec 9>&-; done; sleep .5; done
