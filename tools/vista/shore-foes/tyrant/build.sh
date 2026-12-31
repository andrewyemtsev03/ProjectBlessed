#!/bin/sh
# From the painted pictures to the file: sh build.sh W python [2048: draft]   (after 1..6, see design/shore/MODELS.md)
cd "$(dirname "$0")/.."; "$2" tyrant/7_paint.py "$1" ${3:-4096} && "$2" 8_dump.py "$1" "$(cygpath -m "$PWD/tyrant")" && "$2" tyrant/8_gear.py "$1" && node big/9_pack.mjs "$1" 22000
