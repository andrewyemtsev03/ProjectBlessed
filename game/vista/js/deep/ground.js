/* WHERE ONE STANDS in the grey trial: three pieces of the two dungeons, each turned as it lies in the plan (design/world/deep/stretches.json) and with its own sizes, set side by side in the dark so far apart that none is ever seen from another.
     1 BREATH  the last third of the Swallow, where the wave is spent, and the Glass Throat as far as its seventh rib, metres of the plan less [-1507,1395]
     2 LIFT    the Counterweight, its disc at [110,0]
     3 TURN    the palm, the cove's finger and the first of the Turned Faces, the palm's middle at [0,110]
   y(x,z) is the height of the floor there now, or null where nobody stands: the disc's own height changes. Nobody falls here, as the sheet has it: every edge holds */
import {N} from './numbers.js';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},hyp=Math.hypot;
export {cl,ss};
/* ---- 1 ---- a smooth line through the points of the sheet; s: metres along it, u: metres beside it, more than 0 toward the high wall */
const P=[[-1634,1369.3,-11],[-1610,1372,-14.8],[-1575,1366,-19],[-1555,1369,-20.25],[-1535,1372,-21.5],[-1510,1395,-24],[-1480,1417,-26],[-1456,1416,-26],[-1434,1413,-27.3]].map(([x,z,y])=>[x+1507,z-1395,y+23.5]),RIBS=[[-1625,1371],[-1610,1372],[-1592,1370],[-1575,1366],[-1555,1369],[-1535,1372],[-1517,1388],[-1498,1404],[-1480,1417],[-1456,1416]].map(([x,z])=>[x+1507,z-1395]);
const line=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];for(let j=0;j<16;j++){const t=j/16;line.push([0,1,2].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)))}}line.push(P[P.length-1]);
let len=0;for(let i=0;i<line.length;i++){if(i)len+=hyp(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]);line[i].push(len)}
/* the nearest spot of the line: {s,u}, or null farther off than 13 m */const near=(x,z)=>{let best=169,S=0,U=0;for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz,t=(i===1?Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/l):i===line.length-1?Math.max(0,((x-a[0])*dx+(z-a[1])*dz)/l):cl(((x-a[0])*dx+(z-a[1])*dz)/l)),ex=x-a[0]-dx*t,ez=z-a[1]-dz*t,d=ex*ex+ez*ez;if(d<best){best=d;const m=Math.sqrt(l);S=a[3]+m*t;U=(-ex*dz+ez*dx)/m}}return best<169?{s:S,u:U}:null};
/* a spot of the line, which way it goes there, and how high the bed lies */const at=s=>{let i=1;while(i<line.length-1&&line[i][3]<s)i++;const a=line[i-1],b=line[i],m=b[3]-a[3],t=(s-a[3])/m,c=cl(t);return{x:a[0]+(b[0]-a[0])*c,z:a[1]+(b[1]-a[1])*c,y:a[2]+(b[2]-a[2])*c,dx:(b[0]-a[0])/m,dz:(b[1]-a[1])/m}};
const ribs=RIBS.map(([x,z])=>near(x,z).s),FROM=ribs[0]-5,TO=ribs[ribs.length-1]+6,SPENT=ribs[3],TOP=.9,RAMP=2.5;
/* across: the way a hand higher on the wall's side, the channel on the near one */const across=u=>.12-.24*ss(-1.6,-2.5,u)*1,rib=(s,u)=>{let h=0;for(const r of ribs)h=Math.max(h,cl((TOP+RAMP-Math.abs(s-r))/RAMP));return h*N.rib*ss(-3.5,-2.4,u)};
const sets=(s,d)=>{const p=at(s);return[p.x+p.dz*-.5,p.z+p.dx*.5,Math.atan2(p.dx*d,p.dz*d)]};
export const BREATH={ribs,from:FROM,to:TO,length:len,near,at,across,rib,top:TOP,/* he goes in from the Swallow; out again from the last rib, the same way back */out:false,get start(){return BREATH.out?sets(ribs[ribs.length-1],-1):sets(ribs[0],1)},yaw:225,
 /* how much of its force the wave has there: all of it below the rib on which the Throat begins, next to nothing above it, in the Swallow */force(s){return ss(SPENT-7,SPENT-1,s)},
 floor(s,u){return at(s).y+across(u)+rib(s,u)},y(x,z){const q=near(x,z);return!q||q.s<FROM||q.s>TO||q.u<-5.3||q.u>4.9?null:BREATH.floor(q.s,q.u)}};
/* ---- 2 ---- left, right and up are those of the picture (yaw 135: the eye looks south-west) */
const H=Math.SQRT1_2,LEFT=[H,H],RIGHT=[-H,-H],UP=[-H,H],mix=(a,b,k,l)=>{const x=a[0]*k+b[0]*l,z=a[1]*k+b[1]*l,m=hyp(x,z);return[x/m,z/m]};
export const LIFT={x:110,z:0,r:8.5,kerb:.5,men:Math.round(N.men)||1,yaw:135,h:0/* the disc's height now: 0 or less */,UP,LEFT,RIGHT,
 /* the sheet lets him in from the camera's side (59 degrees off it): once he is four metres down, that floor hides him. So both ways lie on the far half */in:mix(LEFT,UP,.94,.34),out:mix(RIGHT,UP,.94,.34),long:18,
 /* the sheet's: the weight lies across beyond the far kerb, metres up the screen; the one opening is behind it in the far wall, so high over the upper landing. The sheet has it at 8.4: from there the shadow goes a fifth of the floor too far and covers the mouth; at 9.3 it stops 3 m below the middle, and the lowest third stays in the light, as the sheet wants it */weight:{at:11.3,w:14.3,h:2.9,d:3.7},opening:{at:14,y:9.3},wall:14.35,
 get start(){return[LIFT.x+LIFT.in[0]*17,LIFT.z+LIFT.in[1]*17,Math.atan2(-LIFT.in[0],-LIFT.in[1])]},
 /* metres out along a way, and beside it */along(w,x,z){x-=LIFT.x;z-=LIFT.z;return[x*w[0]+z*w[1],-x*w[1]+z*w[0]]},
 levers:[],zone(x,z){const r=hyp(x-LIFT.x,z-LIFT.z);if(r<LIFT.r-.8)return'disc';for(const k of['in','out']){const [t,w]=LIFT.along(LIFT[k],x,z);if(t>0&&t<LIFT.long&&Math.abs(w)<2.5||hyp(t-LIFT.long-1,w)<(k==='in'?3.7:6.5))return k}return null},
 y(x,z){const q=LIFT.zone(x,z);if(!q)return null;for(const l of LIFT.levers)if(hyp(x-l.x,z-l.z)<.75)return null;return q==='disc'?LIFT.h:q==='in'?0:-N.deep}};
{const spot=(id,a,b,on)=>({id,x:LIFT.x+a[0],z:LIFT.z+a[1],on});const d=[LEFT[0]*-.1+UP[0]*6.4,LEFT[1]*-.1+UP[1]*6.4],s=(w,t,o)=>[w[0]*t-w[1]*o,w[1]*t+w[0]*o];LIFT.levers.push(spot('disc',d,0,'disc'),spot('in',s(LIFT.in,10.5,2.1),0,'in'),spot('out',s(LIFT.out,10.5,-2.1),0,'out'))}
/* ---- 3 ---- */
const T=(x,z)=>[x+1050,z-1390],C=T(-1050,1500),F=[C,T(-1059,1488),T(-1072,1466)],R=[F[2],T(-1120,1462)],RISE=5/hyp(R[1][0]-R[0][0],R[1][1]-R[0][1]),seg=(a,b,x,z)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=hyp(dx,dz),t=((x-a[0])*dx+(z-a[1])*dz)/l,c=cl(t,0,l);return{t,l,d:hyp(x-a[0]-dx/l*c,z-a[1]-dz/l*c),c}},L0=hyp(F[1][0]-F[0][0],F[1][1]-F[0][1]),L1=hyp(F[2][0]-F[1][0],F[2][1]-F[1][1]),ROAD=27;
export const TURN={C,F,R,r:16,w:3.5,road:ROAD,rise:RISE,length:L0+L1,start:[C[0]+6,C[1]-1,Math.atan2(F[1][0]-C[0],F[1][1]-C[1])],
 /* metres of the way from the middle of the palm: the finger, then the road */way(x,z){const q=[seg(F[0],F[1],x,z),seg(F[1],F[2],x,z),seg(R[0],R[1],x,z)],s=[q[0].c,L0+q[1].c,L0+L1+q[2].c];let b=0;for(let i=1;i<3;i++)if(q[i].d<q[b].d-1e-6)b=i;return{s:s[b],d:q[b].d,road:q[2]}},
 y(x,z){const w=TURN.way(x,z),e=3.5-.8;if(hyp(x-C[0],z-C[1])<15.15)return 0;if(w.d>e||w.s>L0+L1+ROAD)return null;/* level round the corner, else its inner side would be a step */return Math.max(0,w.s-L0-L1-2)*RISE},
 /* the view turns by the way he has gone: N.turn metres of it, done at the finger's tip, where the road sets off */yaw(x,z){const w=TURN.way(x,z),to=L0+L1-1;return 135-90*ss(to-N.turn,to,w.s)}};
/* ---- all three ---- */
export const TRIALS=[null,BREATH,LIFT,TURN],which=(x,z)=>x>70&&z<60?2:z>50?3:1,ground=(x,z)=>TRIALS[which(x,z)].y(x,z),yaw=(x,z)=>{const t=TRIALS[which(x,z)];return typeof t.yaw==='function'?t.yaw(x,z):t.yaw},
 /* the height of the floor he is carried by: his body is stepped as if it stood still (carry.js) */carried=(x,z)=>{if(which(x,z)!==2)return 0;const q=LIFT.zone(x,z);return q==='disc'?LIFT.h:q==='out'?-N.deep:0};
