/* WHERE EVERYTHING STANDS ON THE DROWNED STEPS, by hand. lay.mjs reads it and writes assets/steps/things.json for js/place-steps.js.
   A line is one thing: kind (js/steps-kit.js), x, z, turn (degrees; which way its front looks: 0 south, 90 east, 180 north, -90 west), size (1 as it was made, or three numbers), foot (how deep it lies in the ground there; @1.4: at that height over the sea), lean (degrees, its front goes down), tip (degrees, its left side goes down), #name.
   The slabs of the landing stand in plan.mjs, the walls along the stair are written as rows of letters (WALLS) */
import * as P from './plan.mjs';import {LEG,slabs} from './land.mjs';import {where} from '../shore/stamp.mjs';import {KIT} from '../../../game/vista/js/steps-kit.js';
for(const [n,q] of Object.entries(KIT))where[n]={file:new URL('../../../game/vista/'+q.file,import.meta.url),node:q.node};
export const HOW=Object.fromEntries(Object.entries(KIT).map(([n,q])=>[n,{walk:q.walk,none:q.none,...n==='door'?{close:.1}:{}}]));
const LIST=`
# THE WALL BEHIND THE LAST STEP, from the niche to the sea. Those who go down into the water with their lamps stand right behind the hole: that is what they came for. Beside them the men who brought the stones
door -34.3 11.05 180 .52 @-.34 #niche
cliff -28.4 10.75 184 .56,.66,.56 @-.5
cliff -39.3 7.7 118 .52,.68,.56 @-.5
down -21.9 9.75 180 1 @-.36 -7 #frieze_down
spur -17.3 11.0 200 .92 @-.5
haul -12.3 11.6 168 1 @-.14 -7 #frieze_haul
cliff -3.4 16.8 149 .78 @-.25
hollow 3.9 20.9 155 .80,.74,.80 @-.3
cliff 12.9 23.6 170 1,.92,.9 @-.35
rockfall 21.6 24.0 190 .95 @-.45
cliff 30.0 26.6 168 .86,.72,.8 @-.55
hollow 38.9 28.9 160 .7,.5,.7 @-.9
# and between two of them always something smaller, broken off
spur -7.3 14.1 150 1.05 @-.3 | spur -.2 18.5 158 1.2 @-.3 | spur 8.4 21.7 186 1.25,1.1,1.25 @-.35 | spur 19.1 24.0 166 1.15,.9,1.15 @-.4 | spur 25.7 25.1 196 1.2,.85,1.2 @-.5 | rockfall 35.5 27.3 150 .62 @-.6
# roots that have come over the edge of the wall: of trees one does not see from down there
root -25.5 10.35 176 .74 @2.55 0 64 | root -17.9 10.2 188 .70 @2.35 0 58 | root -7.6 13.4 160 .8 @2.9 0 60
# ROCK AT THE FLOOR HALF WAY UP, and where the stair turns
cliff -57.6 2.1 176 .94 @8.05
spur -51.2 1.3 200 .9 @6.3
rockfall -64.9 .6 215 .8 @8.4
# THE SEA'S SIDE: what stands with its feet in the water, at both ends of the landing
mangrove 43.2 24.6 35 .92 @-.95 #mangrove_south | mangrove 50.4 31.0 150 1.05 @-1.1 | mangrove 41.8 -28.0 200 .86 @-.55 | mangrove 50.6 -35.8 80 1 @-.5
hull 44.8 14.6 38 1 @-2.35 6 -4 #wreck
flight ${P.SUNK.at.join(' ')} 90 ${P.SUNK.size.join(',')} @${P.SUNK.y} #sunken_stair
laststep ${P.LAST.at.join(' ')} ${P.LAST.turn} 1 @${P.LAST.y} 0 ${P.LAST.tip} #last_step
# the one claw of it that closed, its level floor, and what shuts its end above the ground: three parts of one sculpt
standing ${P.WAVE.at.join(' ')} ${P.WAVE.turn} 1 @${P.WAVE.y} #standing_wave | standing_floor ${P.WAVE.at.join(' ')} ${P.WAVE.turn} 1 @${P.WAVE.y} | standing_end ${P.WAVE.at.join(' ')} ${P.WAVE.turn} 1 @${P.WAVE.y}
# THE FLOOR HALF WAY UP: the knot the carvers laid in its middle, and round it what is left of the paving; the Watch sweeps it
knot -57.1 -6.0 226 1 @8.29
pave_a -53.6 -9.6 4 1 @8.25 | pave_b -53.5 -8.0 92 1 @8.25 | pave_a -53.6 -3.1 178 1.05 @8.25 | pave_c -53.4 -4.6 12 1 @8.25 | pave_b -55.3 -10.0 186 1 @8.25 | pave_c -57.0 -10.2 80 1 @8.24 | pave_a -58.9 -2.0 185 1 @8.25 | pave_b -57.2 -1.9 95 1 @8.25 | pave_c -55.5 -2.0 20 1 @8.25 | pave_b -60.5 -3.2 60 1 @8.25 | pave_c -61.3 -1.9 140 1 @8.24
baskets -54.6 -1.7 205 .95 @8.26 #ropes
# the head of the stair
pave_a -79.2 -21.9 36 1 @16.13 | pave_b -80.9 -23.4 120 1 @16.12 | pave_c -78.2 -23.6 70 1 @16.12 | pave_a -81.0 -21.6 214 .95 @16.12 | pave_c -79.6 -25.0 20 1 @16.13 | pave_b -80.5 -27.5 95 1 @16.13 | pave_c -79.9 -30.4 160 .95 @16.13
# the trees that keep the upper stair in the shade: in the south-west, whence the sun comes
oldtree -71.8 -5.2 30 .95 .35 | oldtree -83.4 -11.8 200 1.02 .35 | oldtree -66.6 5.0 110 1 .35 | oldtree -47.5 10.6 250 .95 .35 | oldtree -76.9 3.9 300 1.05 .35
`;
/* THE WALLS ALONG THE STAIR, from its foot up, a word for each flight and each level piece: three stones to a flight, two to a level piece of the lower leg, one of the upper. f ferns, w waves, p people, b broken, . none. Their carved side looks north, where the eye stands. What stands between him and the eye is half gone */
const WALLS={lower:{south:'wfw pw bfp ww pfw',north:'wb. .b f.w w. .bf'},upper:{south:'b.f . w.b . .p.',north:'.b. . f.. . b.w'}};
/* so much higher than its foot each paving stone is: with it y says how high one stands on it */const TOP={pave_a:.12,pave_b:.08,pave_c:.07};
const num=v=>{if(!Number.isFinite(+v))throw Error('not a number: '+v);return+v};
export const read=(list=LIST)=>{const o=[];for(const l of list.split('\n'))for(const part of l.split('|')){const q=part.trim();if(!q||q[0]==='#')continue;const w=q.split(/\s+/),id=w.at(-1)[0]==='#'?w.pop().slice(1):undefined,[kind,x,z,turn='0',size='1',foot='0',lean='0',tip='0']=w;if(!KIT[kind])throw Error('no such thing: '+q);const s=size.split(',').map(num);o.push({kind,x:num(x),z:num(z),turn:num(turn),size:s.length>1?s:[s[0],s[0],s[0]],...foot[0]==='@'?{y:num(foot.slice(1))}:{foot:num(foot)},lean:num(lean),tip:num(tip),...id?{id}:{}})}return o};
/* what belongs to the stair itself: its flights, every other one the other way round so that no two beside each other are the same; the carved slab on each level piece of the lower leg; its walls and posts */
const stair=()=>{const o=[],F=P.FLIGHT,K={f:'wall_f',w:'wall_w',p:'wall_p',b:'wall_b'};for(const L of LEG){const th=Math.atan2(-L.d[0],-L.d[1])*180/Math.PI,low=L.id==='lower',side=th+90;let nf=0;L.parts.forEach((p,n)=>{const c=(p.u0+p.u1)/2;
   if(p.kind==='flight'){const [x,z]=L.out(p.u0,0);o.push({kind:'flight',x,z,turn:th,size:[(nf++%2)===(low?0:1)?1:-1,1,1],y:p.y0,lean:0,tip:0})}
   else if(low){const [x,z]=L.out(c,0);o.push({kind:'wave',x,z,turn:th+(n===1?180:0),size:[1,1,1],y:p.y0,lean:0,tip:0});for(const s of [-1,1])for(let i=0;i<3;i++){const [a,b]=L.out(p.u0+.68+i*1.27,s*4.07);o.push({kind:['pave_c','pave_b','pave_c'][(i+(s>0?1:0)+n)%3],x:a,z:b,turn:th+90*((i*3+n+(s>0?1:0))%4)+(i-1)*4,size:[.80,1,.84],y:p.y0+.005-TOP[['pave_c','pave_b','pave_c'][(i+(s>0?1:0)+n)%3]],lean:0,tip:0})}}
   else for(let i=0;i<6;i++){if((i+n)%6===4)continue;/* one is gone */const [a,b]=L.out(c+((i*7+n)%3-1)*.12,-3.75+i*1.5);o.push({kind:['pave_a','pave_b','pave_c'][(i+n)%3],x:a,z:b,turn:side+((i*5+n)%4)*90+((i*3)%5-2)*3,size:[1,1,1],y:p.y0+.005-TOP[['pave_a','pave_b','pave_c'][(i+n)%3]],lean:0,tip:0})}
   for(const [s,name] of [[-1,'south'],[1,'north']]){const word=WALLS[L.id][name].split(' ')[n],m=word.length,w=(p.u1-p.u0)/m;[...word].forEach((l,i)=>{if(l==='.')return;const u=p.u0+w*(i+.5),[x,z]=L.out(u,s*(F.width/2+.31));o.push({kind:K[l],x,z,/* its carved side to the north, its right hand up the stair */turn:side,size:[w/2.44,1,1],y:L.line(u)-.16,lean:0,tip:0,shear:p.kind==='flight'?F.up/F.long:0,wall:true})})}});
  for(const s of [-1,1]){for(const [u,y] of low?[[-.40,L.y-.10]]:[[-.45,L.y-.12],[L.long+.42,L.top-.12]]){const [x,z]=L.out(u,s*(F.width/2+.31));o.push({kind:'post',x,z,turn:side+(s>0?180:0),size:[1,1,1],y,lean:0,tip:0})}}}
 return o};
/* how far it must lean and tip, turned as it is, to go up so much to the east and to the south */const aslant=({up:[x,z],turn})=>{const a=turn*Math.PI/180,c=Math.cos(a),s=Math.sin(a),b=Math.atan(-(x*s+z*c));return{lean:b*180/Math.PI,tip:Math.atan((x*c-z*s)*Math.cos(b))*180/Math.PI}};
export const placed=ground=>[...slabs().map((s,i)=>({kind:s.kind,x:s.x,z:s.z,turn:s.turn,size:[s.k,1,s.k],y:s.y,...s.up?aslant(s):{/* each lies a little askew */lean:[.35,-.45,.2,-.3,.5,-.2,.3][i%7]*(s.y>.5?.7:1.3),tip:[-.3,.25,.5,-.45,.15,-.35][i%6]*(s.y>.5?.7:1.3)},id:s.id})),...stair(),...read().map(t=>({...t,y:t.y!==undefined?t.y+(TOP[t.kind]?.05-TOP[t.kind]:0):ground(t.x,t.z)-t.foot}))];
