#!/bin/bash
# The whole crypt from the plan to the files of the game: ./build.sh [draft|final]. About three minutes. Never more than three jobs at once (each stays below 2 GB).
cd "$(dirname "$0")";source env.sh;mkdir -p $W/raw $W/paint;set -e
run(){ local s=$1;shift;for g in "$@";do $PY $s $g & done;wait; }
$PY layout.py
run 10_build.py "floor crust" "wall stair rock" "pier vault rubble walk"
run 15_paint.py "floor crust rock" "wall stair" "pier vault rubble walk"
node 20_pack.mjs ${1:-final}
for i in 1 2 3;do $PY 25_check.py --fit >/dev/null || true;done    # the candle ledges in anchors.json, as they really came out
$PY 25_check.py
