#!/bin/bash
# From the angel's two meshes to the file of the game, about two minutes:  HERO_MODULES=<node modules> bash all.sh workfolder [size]
G=$1;PY=$G/venv/Scripts/python.exe;set -e -o pipefail
$PY 2_shape.py $G 2>&1 | tail -4;$PY 3_paint.py $G ${2:-2048} ao 2>&1 | grep "point\|painted\|Error\|line";$PY 4_bin.py $G;node 4_pack.mjs $G
