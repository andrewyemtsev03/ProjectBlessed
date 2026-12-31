#!/bin/sh
# From the painted pictures to the file: sh build.sh W python [2048: draft]   (after 1_shape, 2_fit, 4_weights, 5_near, 6_bake, see design/shore/MODELS.md)
cd "$(dirname "$0")/.."; "$2" clubtail/7_paint.py "$1" ${3:-4096} && "$2" 8_dump.py "$1" "$(cygpath -m "$PWD/clubtail")" && "$2" big/middle.py "$1" && node big/9_pack.mjs "$1" 18000
