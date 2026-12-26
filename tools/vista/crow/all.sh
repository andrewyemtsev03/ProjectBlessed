#!/bin/sh
# sh all.sh W   Makes crow.glb from the painted game's sculpt, about five minutes. W: a folder for what lies in between (2 GB).
# PY: a python with numpy, scipy, pillow (python). BLENDER: Blender 4 or 5 (blender). Needs `npm install` in tools/vista, and `npm install --no-save gltf-validator` there for the check.
cd "$(dirname "$0")" || exit 1; W=${1:?a folder to work in}; PY=${PY:-python}; BLENDER=${BLENDER:-blender}
node fetch.mjs "$W" && "$PY" model.py "$W" && "$BLENDER" -b --factory-startup -P bake.py -- "$W" 4096 && "$PY" paint.py "$W" && "$PY" assemble.py "$W" ../../../game/vista/assets/crow/crow.glb && node check.mjs
