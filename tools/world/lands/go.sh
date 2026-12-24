#!/bin/bash
# go.sh file.js [seconds]
bash /home/claude/work/srv.sh; pgrep -f dmn.py >/dev/null || { cd /home/claude/work; rm -rf q; setsid python3 dmn.py > dmn.log 2>&1 & sleep 3; }
n=r$RANDOM; cp "$1" /home/claude/work/q/$n.x; mv /home/claude/work/q/$n.x /home/claude/work/q/$n.js
for i in $(seq 1 $(( ${2:-110}*2 ))); do [ -f /home/claude/work/q/$n.out ] && { cut -c1-${3:-900} /home/claude/work/q/$n.out | head -70; exit; }; sleep .5; done; echo "still running: q/$n.out"
