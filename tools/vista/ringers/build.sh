#!/bin/bash
# The gallery from the plan to the files of the game: ./build.sh [part ..] (floor walls roof stair rim | props | ringers). The shade needs all five parts of the room, so build everything once before painting one. Afterwards: node ../gpu/bake.mjs ringers
cd "$(dirname "$0")";source env.sh;A="${@:-floor walls roof stair rim props ringers}";P=$(for t in $A;do case $t in floor|walls|roof|stair|rim)echo $t;;esac;done)
$PY layout.py >/dev/null;if [ -n "$P" ];then for t in $P;do $PY 10_build.py $t >/dev/null & done;wait
for t in $P;do $PY 15_paint.py $t & done;wait
for t in $P walk;do node 20_pack.mjs $t & done;wait;fi
[[ " $A " == *" props "* ]]&&{ $PY props/things.py >/dev/null;$PY props/paint.py clock lantern bench rope;node props/pack.mjs clock lantern bench rope; }
[[ " $A " == *" ringers "* ]]&&{ for w in habit_{hood,bare,old,dark,torn} work_{a,b,c,d,e};do $PY props/ringers.py $w >/dev/null & done;wait;$PY props/ringers.py;$PY props/paint.py ringers;node props/pack.mjs ringers; }
$PY props/place.py;$PY 25_check.py
