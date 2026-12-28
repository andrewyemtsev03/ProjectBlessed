#!/usr/bin/env bash
# The whole place from the prepared textures and models: bash build.sh [draft|final]     (01 to 04 come before it, see README.md)
cd "$(dirname "$0")"; source env.sh; set -e; export RAYS=${RAYS:-12}
$PY layout.py; for x in floor wall piers near bones roots ribs bank earthbones rocks rubble walk; do $PY 10_build.py $x > $W/raw_$x.log 2>&1 & done; wait; cat $W/raw_*.log | cut -c1-160
$PY 15_paint.py wall & $PY 15_paint.py bones:left bones:right bones:heaps & $PY 15_paint.py bones:far & $PY 15_paint.py floor walk piers near bank earthbones rocks rubble roots ribs & wait
node 20_pack.mjs ${1:-final}
