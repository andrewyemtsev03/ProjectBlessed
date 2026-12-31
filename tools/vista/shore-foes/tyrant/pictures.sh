#!/bin/sh
# the Tyrant's pictures: sh tyrant/pictures.sh outfolder close|poses   (HERO_MODULES, NODE_PATH as for every browser test here; one part a call)
cd "$(dirname "$0")/.."; case "$2" in
close) node big/stage.mjs "$1" "close:hero(4.9,3.9,-150);pose(A[0],'stand');put(A[0],0,0,72);cam([4.6,1.3,11.4],[1.0,2.35,0],44)" "head:hero(-5.6,3.6,140);pose(A[0],{Neck:[5,0,0],Neck1:[6,-4,0],Neck2:[4,-5,0],Neck3:[2,-6,0],Head:[2,-6,3],Jaw:[17,0,0],Tongue:[-5,0,0]});put(A[0],0,0,-62);cam([-8.4,2.2,6.2],[-4.9,2.75,2.3],42)" "gamecam:hero(-.6,3.2,170);pose(A[0],'stand');put(A[0],0,-.6,-70);gameBig()";;
poses) node big/stage.mjs "$1" --size 1280x720 "p1_stand:window.S=(p,yaw,c=[0,3.2,14.5],l=[0,2.1,0],h=[4.6,2.4,-150])=>{hero(...h);pose(A[0],p);put(A[0],0,0,yaw);cam(c,l,40)};S('stand',-90)" "p2_bite:S('bite_wind',-60)" "p3_plough:S('plough',-75,[0,3.2,13],[0,1.5,0])" "p4_stamp:S('stamp',-55)" "p5_tail:S('tail_bow',-120,[0,6.2,13.5],[0,1.6,0])" "p6_run:S('run',-90)" "p7_kneel:S('kneel',-60,[0,3.2,13],[0,1.5,0])" "p8_sleep:S('sleep',70,[0,6.2,12.5],[0,.6,0],[-4.9,2.6,140])" "p9_fallen:S('fallen',80,[0,5.2,13],[0,.6,0],[-4.9,3.4,140])";;
esac
