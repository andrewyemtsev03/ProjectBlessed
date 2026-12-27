#!/bin/bash
# The whole court from the plan to the files of the game: ./build.sh [draft|final]   (about two minutes; SKIP_TEX=1 leaves the pictures of the sand and stone alone). Never more than six jobs at once, each stays below 2 GB
cd "$(dirname "$0")";source env.sh;mkdir -p $W/raw $W/paint $W/tex;MODE=${1:-final}
par(){ local s=$1;shift;for g in "$@";do $PY $s $g || echo "FAILED $s $g" & done;wait; }
[ -n "$SKIP_TEX" ] || { par 02_textures.py ashlar flag "plaster broken" "sand" rock; $PY 02_textures.py carved; }
$PY plan.py && $PY sandfield.py
par 10_build.py flags "sand outer" "back walk" right "gate bridge" "left near canyon"
par 15_paint.py flags "sand outer walk" "back right" gate "left near" "canyon bridge"
for f in floor walls canyon walk;do node 20_pack.mjs $MODE $f & done;wait
