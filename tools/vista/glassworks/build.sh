#!/bin/bash
# The hall from the plan to the files of the game: ./build.sh [part ..] (floor walls roof kilns front). About a minute. The shade needs all parts, so build everything once before painting one
cd "$(dirname "$0")";source env.sh;mkdir -p $W/raw $W/paint;P="${@:-floor walls roof kilns front}"
$PY layout.py;for t in $P;do $PY 10_build.py $t >/dev/null & done;wait
for t in $P;do $PY 15_paint.py $t & done;wait
F=$(for t in $P;do [ $t = front ] && echo walls || echo $t;done|sort -u)
for t in $F walk;do node 20_pack.mjs $t & done;wait
