#!/bin/sh
# everything, from the sculpt to the file of the game (about 5 minutes): PY=<python 3.11 with bpy, numpy, scipy, pillow> HERO_MODULES=<folder> sh all.sh work front.png       work/sculpt.glb: Tripo's export through ../../tripo/plain.mjs
set -e; cd "$(dirname "$0")"; W=$1
$PY prep.py $W/sculpt.glb $2 $W; node thin.mjs $W tripo=21500; $PY hide.py $W; node thin.mjs $W tripo=21500; $PY hide.py $W last; $PY bake.py $W 2048; node finish.mjs $W
