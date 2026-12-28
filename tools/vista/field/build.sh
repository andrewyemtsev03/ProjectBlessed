#!/bin/bash
# The whole field from the plan to the files of the game: ./build.sh [draft|final] [from: masks|soil|ground|wheat|pack]. About eight minutes, never more than about 7 GB. The photographs must lie in W/dl (README.md)
cd "$(dirname "$0")";source env.sh;mkdir -p $W/raw $W/tex $W/mask;F=${2:-masks};at(){ [ "$F" = "$1" ]&&F=go;[ "$F" = go ]; }
at masks&&{ $PY layout.py;for i in 0 1 2 3 4 5;do $PY 02_masks.py $i & done;wait;$PY 02_masks.py join||exit 1; }
at soil&&{ $PY 04_mask.py;$PY 03_soil.py tiles;bash soil.sh; }
at ground&&{ $PY 10_ground.py||exit 1; }
at wheat&&{ $PY 11_wheat.py&&$PY 12_stand.py||exit 1; }
at pack&&node 20_pack.mjs ${1:-final}&&node 22_walk.mjs 96
