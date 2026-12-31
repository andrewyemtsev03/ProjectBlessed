#!/bin/sh
# the Club-tail's pictures: sh clubtail/pictures.sh outfolder close|poses   (HERO_MODULES, NODE_PATH as for every browser test here; one part a call)
cd "$(dirname "$0")/.."; case "$2" in
close) node big/stage.mjs "$1" --kind clubtail "close:hero(4.9,2.3,-120);pose(A[0],'stand');put(A[0],0,0,66);cam([3.0,1.25,8.6],[.55,1.55,0],46)" "head:hero(6.1,-1.6,-60);cam([5.9,1.75,3.0],[3.5,1.72,1.0],38)" "gamecam:hero(-.6,3.2,170);put(A[0],0,-.6,-70);gameBig()";;
poses) node big/stage.mjs "$1" --kind clubtail --size 1280x720 "p1_stand:window.S=(p,yaw,c=[0,3.0,11.5],l=[0,1.6,0],h=[-4.4,2.2,140])=>{hero(...h);pose(A[0],p);put(A[0],0,0,yaw);cam(c,l,40)};S('stand',80)" "p2_graze:S('graze',62,[0,2.2,10.5],[0,1.2,0])" "p3_hammer:S('hammer',80,[0,3.0,12.5],[0,2.4,0])" "p4_sweep:S('sweep',160,[0,6.2,10.5],[0,1.0,0])" "p5_circle:S('circle',150,[0,6.2,10.5],[0,1.0,0])" "p6_shove:S('shove',55,[0,2.4,10.5],[.3,1.2,0])" "p7_drop:S('drop',80,[0,4.0,10],[0,.9,0])" "p8_drop_back:S('drop',-20,[0,4.2,10],[0,.9,0])" "p9_hunker:S('hunker',125,[0,4.0,9.5],[0,.7,0])";;
esac
