#!/bin/sh
# the pictures of the Surf stalker: sh pictures.sh outfolder [pack]   (HERO_MODULES, NODE_PATH as for every browser test here)
cd "$(dirname "$0")/.."; case "$2" in
pack) node stage.mjs "$1" --kind stalker --n 5 "pack:hero(0,0,20);[[-3.4,.2,75,'snap_wind'],[4.2,.6,-70,'walk'],[-3.8,-5.2,20,'bask'],[1.6,-4.9,-10,'walk'],[6.0,-4.6,-60,'surge']].forEach(([x,z,y,p],i)=>{pose(A[i],p);put(A[i],x,z,y)});game();await run(3);return A.map(own)" "far:A.forEach(b=>b.far(true))";;
*) S='const go=(n,y=50,c=[.6,2.7,8.6],l=[0,.9,0],f=40,up)=>{pose(A[0],n);if(up===undefined)put(A[0],0,0,y);else put(A[0],0,0,y,up==="all"?-low(A[0])[0]-.03:up);cam(c,l,f);return[low(A[0]),top_(A[0])]};'
node stage.mjs "$1" --kind stalker "close:hero(3.5,-.7,-70);$S return go('walk',62,[2.4,1.9,6.0],[1.0,.95,0],42)" "head:$S return go('bask',62,[3.7,1.15,3.1],[2.0,.72,.75],26)" "walk:hero(-3.4,-2.6,40);$S return go('walk')" "bask:$S return go('bask')" "float:$S return go('float',50,undefined,undefined,undefined,-1.22)" "snap_wind:$S return go('snap_wind',0,[.4,4.2,8.4])" "surge:$S return go('surge')" "slap_wind:$S return go('slap_wind',125)" "toppled:$S return go('toppled',60,undefined,undefined,undefined,'all')";;
esac
