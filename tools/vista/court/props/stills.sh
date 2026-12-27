#!/bin/bash
# Close stills of every prop, four to a picture: ./stills.sh <out folder>
cd "$(dirname "$0")/..";source env.sh;O=$1;mkdir -p $O;P=/game/vista/assets/court/props;C="@2.4,3.8,9.3>3.5,.82,0>25"
s(){ local n=$1 l="";shift;for k in "$@";do case $k in wagon_canvas|cart_cloth|awning*|cloth*|banner*)f=cloth;;jar*)f=clay;;sack*|carpet*|boards*|pole*|thorn*|grass*|rope*|well_rope)f=bits;;wheel_low)f=wheel;;*)f=$k;;esac;l="$l,$P/$f.glb~$k";done;node 31_shots.mjs $O/$n.jpg "one:${l:1}$C" 1600x620; }
s 01 wagon wagon_canvas wagon_wreck cart;s 02 cart_cloth well well_rope rope_coil;s 03 wheel wheel_broken chest crate;s 04 vulture_perched vulture_spread ox_bones ox_skull;s 05 awning_a awning_b awning_down cloth_line;s 06 cloth_wall banner_a banner_b pole_leaning
s 07 jar_big jar_round jar_slim jar_big_broken;s 08 jar_foot jar_shards sack_a sack_b;s 09 carpet_roll carpet_pair boards_a boards_b;s 10 thorn_a thorn_b thorn_c grass_dry_a;s 11 grass_dry_b rubble_heap red_boulder wheel_low
