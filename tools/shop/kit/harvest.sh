# D=. bash turn.sh harvest '[["<slug>","<tag>","<url>"],...]'   harvest.js, but it waits for a free turn. Use this when more than one agent is collecting
cd @W@ && timeout 58 node harvest.js "$1"
