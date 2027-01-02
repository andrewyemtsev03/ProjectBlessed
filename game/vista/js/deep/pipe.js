/* A WAY DOWN THROUGH THE ROCK, in plain grey, as the Breath of the grey trial has it (ground.js, shapes.js: the same smooth line, the same ribs, the same wall that bends up and over), but along any line of the sheet (design/world/deep/stretches.json), so that world.html can have it where the plan has it (js/deep/swallow.js).
   way({points,ribs,half,wall,stairs,before,after,gap,sills})      points: [x,z,y] in the numbers of the page. Heights run evenly between two of them, so a level piece is two points of one height
     half(s)     metres he can go to each side of the middle line, s metres along it
     wall(s,side)   0 to 1, how much of a wall stands on that side: 1 the side u > 0 (left of who goes down it, as the page counts), -1 the other; everywhere else a kerb of .5 m and then the drop. Never a wall on the eye's side: NOTHING IS SEE-THROUGH
     stairs      [from,to], or a list of such: between these metres steps of 17.5 cm
     before, after   the next point beyond its first and its last, of the stretch that goes on there: then both lines have one direction where they meet, and the edges of both meshes fall together
     gap(s,side)     true: neither kerb nor wall there, for another way begins
     sills           metres at which the floor goes up and down again by a foot: what water on a flat piece stands behind
   => {length,near(x,z) -> {s,u,o} or null beyond its reach (o: so many metres beyond its end),at(s),floor(s,u),mesh(from,to,material)} */
import * as THREE from 'three';import {cl,ss} from './ground.js';import {net} from './shapes.js';
const TOP=.9,RAMP=2.5,RIB=1.8,RISE=.175,rnd=(i,k=1)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)};
export function way({points:P,ribs:R=[],half=()=>3.5,wall=()=>0,stairs=null,before=null,after=null,gap=()=>false,sills=[]}){
 const line=[],knots=[];let len=0;for(let i=0;i<P.length-1;i++){const a=P[i-1]||before||P[i],b=P[i],c=P[i+1],d=P[i+2]||after||c;for(let j=0;j<16;j++){const t=j/16;line.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)))}}line.push(P[P.length-1].slice(0,2));
 for(let i=0;i<line.length;i++){if(i)len+=Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]);line[i].push(len);if(i%16===0)knots.push([len,P[i/16][2]])}
 let REACH=14;for(let s=0;s<=len;s+=2)REACH=Math.max(REACH,half(s)+7);const X=line.map(p=>p[0]),Z=line.map(p=>p[1]),box=[Math.min(...X)-REACH,Math.max(...X)+REACH,Math.min(...Z)-REACH,Math.max(...Z)+REACH];
 const near=(x,z)=>{if(x<box[0]||x>box[1]||z<box[2]||z>box[3])return null;let best=REACH*REACH,S=0,U=0,O=0;for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz,t=cl(((x-a[0])*dx+(z-a[1])*dz)/l),ex=x-a[0]-dx*t,ez=z-a[1]-dz*t,d=ex*ex+ez*ez;if(d<best){best=d;const m=Math.sqrt(l);S=a[2]+m*t;U=(ez*dx-ex*dz)/m;O=i===1&&t===0||i===line.length-1&&t===1?Math.abs(ex*dx+ez*dz)/m:0}}return best<REACH*REACH?{s:S,u:U,o:O}:null};
 const plain=s=>{let i=1;while(i<knots.length-1&&knots[i][0]<s)i++;const [a,h]=knots[i-1],[b,k]=knots[i];return h+(k-h)*cl((s-a)/(b-a))},
  flights=!stairs?[]:typeof stairs[0]==='number'?[stairs]:stairs,steps=(s,more=0)=>flights.some(q=>s>q[0]&&s<q[1]+more),/* steps, each as high as the ones in the daylight above; who stands on the edge of one stands on the upper */bed=s=>steps(s)?Math.ceil(plain(s)/RISE-.02)*RISE:plain(s),
  at=s=>{let i=1;while(i<line.length-1&&line[i][2]<s)i++;const a=line[i-1],b=line[i],m=b[2]-a[2],t=(s-a[2])/m;return{x:a[0]+(b[0]-a[0])*t,z:a[1]+(b[1]-a[1])*t,y:bed(s),dx:(b[0]-a[0])/m,dz:(b[1]-a[1])/m}},
  ribs=R.map(([x,z])=>near(x,z).s),rib=s=>{let h=0;for(const r of ribs)h=Math.max(h,cl((TOP+RAMP-Math.abs(s-r))/RAMP));h*=RIB;for(const r of sills)h=Math.max(h,.26*cl((1.3-Math.abs(s-r))/.9));return h},floor=s=>bed(s)+rib(s);
 /* across it: the bed, and on each side seven points of a kerb with the drop behind it, or of the wall that bends up and over */const BED=[-1,-.82,-.62,-.4,-.2,0,.2,.4,.62,.82,1],KERB=[[.04,.5],[.5,.5],[.6,.25],[.75,-.5],[1.1,-2],[1.6,-4],[2.2,-6.5]],SIDE=KERB.map((_,i)=>{const t=(i+1)/7*1.5;return[3.4*Math.sin(t),5.6*(1-Math.cos(t))+.15*(i+1)]});
 const mesh=(a,b,mat)=>{const S=[];for(let s=a;s<b;s+=.72)S.push(s);S.push(b);for(const r of ribs)for(const e of [-1,1])for(const o of [TOP,TOP+RAMP])S.push(r+e*o);for(const q of flights)/* each step has a foot and a head */for(let s=q[0];s<q[1];s+=.01)if(s>a&&s<b&&Math.abs(bed(s)-bed(s+.01))>.01)S.push(s,s+.012);S.sort((x,y)=>x-y);const L=S.filter((s,i)=>s>=a&&s<=b&&(!i||s-S[i-1]>1e-4)),M=KERB.length*2+BED.length-1;
  return new THREE.Mesh(net(L.length-1,M,(v,w)=>{const s=L[Math.round(v*(L.length-1))],i=Math.round(w*M),p=at(s),h=half(s),side=i<KERB.length?KERB.length-1-i:i>=KERB.length+BED.length?i-KERB.length-BED.length:-1,sg=i<KERB.length?-1:1;let u,y,c;
   if(side<0){const q=BED[i-KERB.length];u=q*h;const r=rib(s),fold=steps(s,1)?0:.03*Math.sin(s*1.9+Math.sin(u*.9+s*.21)*1.6)*cl(1-r*2)*cl(Math.min(s,len-s)/2);y=floor(s)+fold;c=steps(s)?.26+.05*rnd(Math.round(y/RISE)):.10+.34*cl(r*1.6)+.02*rnd(i,Math.floor(s*1.4))}
   else{const g=gap(s,sg),k=g?0:wall(s,sg),A=g?[KERB[side][0],-.06*(side+1)]:KERB[side],B=SIDE[side];u=sg*(h+A[0]+(B[0]-A[0])*k);y=floor(s)+A[1]+(B[1]-A[1])*k;c=side<2&&k<.5?.22:.085+.02*rnd(i,Math.floor(s*1.1))}
   return[p.x-p.dz*u,y,p.z+p.dx*u,c]}),mat)};
 return{length:len,knots:knots.map(k=>k[0]),near,at,plain,floor,half,ribs,mesh}}
export {cl,ss,rnd};
