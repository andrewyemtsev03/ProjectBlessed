#!/bin/bash
# Strips of every move and the stills beside the approved picture, by see.mjs, out of sight.   bash tools/vista/serpent/shots.sh out-folder [name ...]
# Without names: all of them, in two browsers one after the other (some minutes). HERO_MODULES must point at a folder with node_modules (tools/vista/hero/modules.mjs)
cd "$(dirname "$0")/../../.."; out=$1; shift; mkdir -p "$out"
S="show('sleep');show('stand');hero(-.6,10.6,Math.PI);skip(3);hero(-.6,10.6,Math.PI);game();"
CLOSE="const at=(e,a,b,c)=>{const h=S.heads[e];cam(()=>[h.pos.x-h.dir.z*a+h.dir.x*b,h.pos.y+c,h.pos.z+h.dir.x*a+h.dir.z*b],()=>[h.pos.x+h.dir.x*.3,h.pos.y,h.pos.z+h.dir.z*.3],46)};"
declare -A T=(
 [asleep]="show('sleep');hero(-.6,17.2,Math.PI);skip(4);game()" [both]="$S S.play('threat',{head:'ice'});S.play('threat',{head:'fire'});skip(.95)"
 [heads]="show('sleep');show('stand');hero(-.6,12.6,Math.PI);skip(3);S.play('threat',{head:'ice'});skip(.95);$CLOSE at('ice',3.2,4,.2)" [ice]="$S $CLOSE at('ice',-3.6,2.6,.3)" [fire]="$S S.play('threat',{head:'fire'});skip(.95);$CLOSE at('fire',3.6,3.4,.4)"
 [blend]="$S cam([-8,3.6,-12.5],[-.5,.5,-6],46)" [burning]="$S cam([5,3.4,-12],[4.4,.6,-4],44)" [scream]="show('sleep');hero(-.6,12.6,Math.PI);skip(1);S.play('wake');skip(7);game()"
 [coil]="show('sleep');hero(-.6,11,Math.PI);skip(3);cam([0,17,19],[0,0,-.3],40)" [lane]="show('sleep');show('stand');hero(2,20,0);skip(2);S.move({mode:'chase'});window.GO=[.9,4.5];skip(6);window.GO=null;cam(()=>[S.hero.x+16,15,S.hero.z-6],()=>[S.hero.x-3,0,S.hero.z-14],50)"
 [wake*12/.78]="show('sleep');hero(-.6,12.6,Math.PI);skip(1);game();S.play('wake');skip(.1)"
 [bite*9/.3]="$S S.play('bite',{head:'ice'});skip(.35)" [bite_fire*9/.3]="$S S.play('bite',{head:'fire'});skip(.35)" [twin*9/.25]="$S S.play('twin');skip(.35)" [threat*6/.25]="$S S.play('threat',{head:'ice'});skip(.1)"
 [breath*9/.5]="$S S.play('breath',{head:'fire'});skip(.4)" [slam*9/.25]="$S S.play('slam',{head:'ice'});skip(.4)" [sweep*9/.2]="$S S.play('sweep');skip(.3)" [loop*15/.33]="$S S.play('loop');skip(.4)" [swap*9/.33]="$S S.play('swap');skip(.1)"
 [hem*12/.8]="$S S.move({mode:'hem'});window.GO=p=>[Math.cos(S.t*.5)*2.6,-Math.sin(S.t*.5)*2.6];skip(.2);game()" [ring*9/1.2]="walk([]);window.GO=null;$S S.move({mode:'hem'});skip(.2);cam([0,34,22],[0,0,1],46)"
 [breakout*12/.85]="walk([]);window.GO=null;$S hero(0,2,0);S.move({mode:'hem'});skip(4);window.GO=OUT;skip(.1);cam([0,30,24],[0,0,3],46)" [spent*6/.8]="walk([]);window.GO=null;$S S.move({mode:'hem'});skip(5);S.puff=0;skip(.3);game()" [uncoils*9/.35]="walk([]);window.GO=null;$S S.move({mode:'circle',r:4.2});skip(6.9);cam([0,20,24],[0,0,5],46)"
 [circle*9/.8]="$S S.move({mode:'circle'});skip(.1)" [hurt*6/.12]="$S S.play('hurt',{head:'ice'});skip(.02)" [stun*9/.42]="$S S.play('stun',{head:'fire'});skip(.1)" [die*15/.85]="$S S.play('die');skip(.4)"
 [chase*9/.8]="show('sleep');show('stand');hero(2,20,0);skip(2);game();S.move({mode:'chase'});window.GO=[.9,4.5];walk(['KeyS']);skip(1.2)" [home*6/3]="walk([]);window.GO=null;show('sleep');show('stand');hero(4,40,0);S.move({mode:'chase'});skip(7);S.move({mode:'home'});cam([0,30,34],[0,0,8],50)")
A=();B=();for k in "${!T[@]}";do n=${k%%\**};if [ $# -gt 0 ]&&[[ " $* " != *" $n "* ]];then continue;fi;if [[ $k == *\** ]];then A+=("$k:${T[$k]}");else B+=("$k:${T[$k]}");fi;done
go(){ [ $# -gt 0 ]&&node tools/vista/serpent/see.mjs --size $SIZE --wide 640 --cols 3 --out "$out" "$@"; }
SIZE=1600x900 go "${B[@]}";half=$(((${#A[@]}+1)/2));SIZE=1280x720 go "${A[@]:0:half}";SIZE=1280x720 go "${A[@]:half}"
