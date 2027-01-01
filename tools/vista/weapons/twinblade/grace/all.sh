#!/bin/sh
# everything from Tripo's half (through ../../tripo/plain.mjs) to the file of the game, about a minute: PY=<python 3.11 with bpy numpy scipy pillow xatlas> HERO_MODULES=<folder> sh all.sh half.glb work
set -e;D="$(cd "$(dirname "$0")"&&(pwd -W 2>/dev/null||pwd))";W=$2;mkdir -p $W
$PY $D/shape.py $1 $W;node $D/../../tripo/thin.mjs $W/shape.glb $W/t1.glb 34000;$PY $D/hide.py $W/t1.glb $W/t2.glb;node $D/../../tripo/thin.mjs $W/t2.glb $W/thin.glb 10500;$PY $D/bake.py $W 2048;node $D/finish.mjs $W $3
