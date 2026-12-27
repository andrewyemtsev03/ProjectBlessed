#!/bin/bash
# the four quarters of the soil, two at a time (about 3 GB each): soil.sh
cd "$(dirname "$0")";source env.sh
(for q in se nw;do $PY 03_soil.py $q;done) & (sleep 4;for q in ne sw;do $PY 03_soil.py $q;done) & wait
