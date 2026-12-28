#!/bin/bash
# From the peeled pieces to the game's file, four minutes; with `shape` behind it only what has a shape.   PY=<python with bpy, numpy, scipy, pillow, xatlas> HERO_MODULES=<folder with node_modules> bash build.sh work
# work/head: head_shape.py + head_bake.py, work/hide/{neck,body,body2}: unroll.py. Then rime.py (her frost), compose.py (the sheets), shape.py (everything that has a shape), face.py (the skin of the ice head), teeth.py (the ice on its teeth), lips.py (how its lips draw back), char.py (the same skin, burnt, for the fire head and its neck), pack.mjs (assets/serpent/serpent.glb)
cd "$(dirname "$0")"; w=$1; set -e
[ "$2" = shape ] || { $PY rime.py $w/coat; $PY compose.py $w/coat $w/head/neck $w/hide/neck $w/hide/body $w/hide/body2; }
$PY shape.py $w/head $w/coat $w/shape
[ "$2" = shape ] || $PY face.py $w/head $w/shape $w/face
$PY teeth.py $w/head $w/face $w/shape; $PY lips.py $w/head $w/face $w/shape
[ "$2" = shape ] || { $PY char.py $w/head $w/face $w/coat $w/char head & a=$!; $PY char.py $w/head $w/face $w/coat $w/char hide; wait $a; }
node pack.mjs $w/shape $w/face $w/coat $w/char
