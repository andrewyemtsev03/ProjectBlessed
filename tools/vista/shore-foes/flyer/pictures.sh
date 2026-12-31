#!/bin/sh
# the pictures of the flyer: sh pictures.sh outfolder [pack]   (HERO_MODULES, NODE_PATH as for every browser test here)
cd "$(dirname "$0")/.."; case "$2" in
pack) node stage.mjs "$1" --kind flyer --n 6 "pack:hero(0,0,20);[[-3.6,1.0,100,'stalk',0],[3.4,1.6,-120,'stab_wind',0],[-2.6,-3.4,40,'rear',0],[4.6,-3.6,-60,'glide',3.2],[-6.2,-2.6,70,'glide',3.6],[1.6,-5.2,-15,'dive',1.6]].forEach(([x,z,y,p,u],i)=>{pose(A[i],p);put(A[i],x,z,y,u)});game();await run(3);return A.map(own)" "far:A.forEach(b=>b.far(true))";;
*) S='const go=(n,up=0,y=50,c=[.4,2.4,6.4],l=[0,1.0,0],f=36)=>{pose(A[0],n);put(A[0],0,0,y,up);cam(c,l,f);return[low(A[0]),top_(A[0])]};'
node stage.mjs "$1" --kind flyer "close:hero(-1.9,-1.5,40);$S return go('stalk',0,62,[2.0,1.8,4.2],[.0,.95,0],36)" "head:$S return go('stalk',0,75,[2.6,1.65,2.4],[1.0,1.25,.25],22)" "stalk:hero(-2.6,-2.2,40);$S return go('stalk')" "perch:$S return go('perch')" "stab_wind:$S return go('stab_wind')" "glide:$S return go('glide',1.3,30)" "dive:$S return go('dive',1)" "rear:$S return go('rear',0,35)" "fall:$S return go('fall',1.75,50,[.4,3,7],[0,1.6,0],40)";;
esac
