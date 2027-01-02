/* WHITE BIRDS AT THE DROWNED STEPS: how the island is hinted at in a game that never shows a horizon. They rest on the lower slabs. Whoever comes near drives them up, and every one of them goes the same way, out to sea along the sunken road. When it is quiet some come back from there, low past him and up over the southern rocks to where they nest, with a green leaf in the beak: so there is land out there, and something grows on it.
   They are plain sea birds, 1.6 m from tip to tip, with two long feathers in the tail. From here nothing of the island's own beasts is ever seen, not even a shadow (design/VISION.md).
   new Birds({surface,map,paint,ground,sea,at})   map: assets/steps/birds.webp, painted from above (tools/vista/steps/props/birds.py)      paint: how light goes through feathers (gpu/steps-paint.js)      ground(x,z), sea(x,z): how high, in the place's own metres      at: where its middle lies in the page
   b.mesh                              all of them in one net, bent here corner by corner (userData.own: js/material.js), in the numbers of the page
   b.step(t,dt,him,hours)              every picture. him: where he is in the page. While somebody hunts him they are gone, and none comes back */
import * as THREE from 'three';import {DRY} from './steps-things.js';
const {sin,cos,sqrt,hypot,atan2,abs,max,exp}=Math,R=Math.random,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,turn=(a,b)=>atan2(sin(a-b),cos(a-b));
/* ---- ONE BIRD ---- read off the painting, in its points (1536 x 1024, beak up, its middle at 768 300). It looks along +z, +x is its left. All numbers of it are for one of 1.2 m; BIG: so much larger they are, or he would not see the leaf */
const M=.000793,BIG=1.32,W=1536,H=1024,MID=300,
 /* from beak to tail: how far down, half as wide */BODY=[[9,1],[32,5.5],[60,10],[84,15.5],[93,22],[104,31],[120,37],[140,40],[165,43],[190,46],[218,60],[252,73],[300,79],[350,75],[400,66],[440,57],[480,46],[520,35],[560,21],[597,5]],ROUND=10,
 /* along the wing, from inside the body to its tip: how far out, its fore edge, its hind edge */WING=[[50,232,436],[90,236,430],[130,246,430],[180,248,427],[235,242,422],[290,230,414],[345,225,406],[400,231,403],[455,241,410],[510,254,404],[565,269,403],[620,286,395],[680,310,395],[725,335,388],[750,354,377]],WRIST=345,
 /* from the fore edge to the hind edge: how far, how it is arched */CHORD=[[0,0],[.10,.045],[.34,.080],[.66,.058],[1,0]],
 TAIL=[470,496,522,548,574,602],FAN=[-80,-48,-16,16,48,80],/* the two long feathers: how far down, how far from the middle, half as wide; thin ones would flicker */LONG=[[560,13,10],[620,15,9],[690,14,8.4],[760,13.5,7.8],[830,13,7.2],[890,13,6.6],[940,12.5,6],[980,12.5,5.4],[1008,12.5,4.8]],LEAF=6,
 CORNERS=BODY.length*ROUND+WING.length*CHORD.length*2+TAIL.length*FAN.length+LONG.length*4+LEAF*3;
const SI=[...Array(ROUND)].map((_,i)=>sin(i/ROUND*Math.PI*2)),CO=[...Array(ROUND)].map((_,i)=>cos(i/ROUND*Math.PI*2)),NECK=.05,
 // how wide its body is at z: folded wings lie on it
 wide=z=>{const p=MID-z/M;for(let i=1;i<BODY.length;i++)if(p<=BODY[i][0]){const [a,u]=BODY[i-1],[b,v]=BODY[i];return p<a?u*M:mix(u,v,(p-a)/(b-a))*M}return 0},
 /* of each station of the wing: how much of the turn of the folded hand it has, of the bend of the beat, and whether it is hand or arm */HAND=WING.map(([o])=>ss(WRIST-95,WRIST+85,o)),BEND=WING.map(([o])=>ss(.2,.75,o/750)),OUTER=WING.map(([o])=>ss(WRIST-45,WRIST+55,o));
// what never changes: where each corner lies in the painting, and the triangles
function pattern(n){const uv=new Float32Array(n*CORNERS*2),I=[],U=[],put=(x,y)=>U.push(x/W,1-y/H),net=(o,rows,cols,ring=false)=>{for(let j=1;j<rows;j++)for(let i=ring?0:1;i<cols;i++){const a=o+(j-1)*cols+(i||cols)-1,b=o+(j-1)*cols+i,c=a+cols,d=b+cols;I.push(a,c,b,b,c,d)}return o+rows*cols};let o=0;
 for(const [y,w] of BODY)for(let i=0;i<ROUND;i++)put(768+w*.93*SI[i],y);o=net(o,BODY.length,ROUND,true);
 for(const e of [1,-1]){for(const [x,a,b] of WING)for(const [c] of CHORD)put(768+e*x,mix(a-2,b+3,c));o=net(o,WING.length,CHORD.length)}
 for(const y of TAIL)for(const x of FAN)put(768+x,y);o=net(o,TAIL.length,FAN.length);
 /* their colour is taken where they are broad */for(const e of [1,-1]){LONG.forEach((_,j)=>{put(768+e*12,604+j*11);put(768+e*19,604+j*11)});o=net(o,LONG.length,2)}
 for(let j=0;j<LEAF;j++)for(const i of [-1,0,1])put(mix(374,48,j/(LEAF-1)),928+i*68);net(o,LEAF,3);
 const ix=new Uint16Array(I.length*n);for(let k=0;k<n;k++){uv.set(U,k*U.length);for(let i=0;i<I.length;i++)ix[k*I.length+i]=I[i]+k*CORNERS}return{uv,ix}}
/* ---- THE WAYS ---- metres of the place: x, how high, z. ROAD: over the sunken flight and straight on, to where nobody sees them any more; past the Hermit's stone with room between. NEST: over the rocks in the south */
const ROAD=[[0,2.5,-7.6],[13,2.9,-8],[33,2.9,-3],[47,2.7,3],[58,3,1.4],[82,3.9,-5],[112,5.6,-12.9]],NEST=x=>[[x,7.6,20.5],[x-4,9.2,32],[x-9,9,50]],STONE=[13,3.5],
 /* where they rest: x, z, which way they look; near the foot of the stair, and out where the slabs end */SEATS=[[[-14.4,-5.1,1.9],[-15.5,-7.7,1.2],[-12.7,-11.5,2.1],[-10.5,-8.1,1.5],[-11.8,-1.3,.8]],[[27.2,-.7,1.4],[29.7,2.2,1.9],[26.8,9.3,1.1],[33.5,-1.7,1.6],[30.2,-5.3,2.2],[34.7,1.8,1.3]]],
 /* metres: so near nobody comes; so far he must be before they rest there again; farther than this none is drawn */SHY=8.3,CALM=75,SEEN=62;
export class Birds{
 constructor({surface,map,paint,ground,sea,at=[0,0]}){Object.assign(this,{ground,sea,at});this.L=SEATS.flatMap((g,k)=>g.map(seat=>({seat,group:k,state:'sits',x:0,y:0,z:0,yaw:seat[2],pitch:0,roll:0,f:1,a:0,ph:0,up:.5,look:0,to:0,next:R()*2,leaf:0,rate:0,floor:-1e9,seed:R()*50,shy:SHY+R()*1.6,t:0,wait:null,rest:0,fresh:true})));
  const n=this.L.length,{uv,ix}=pattern(n),G=new THREE.BufferGeometry(),A=(f,k)=>new THREE.BufferAttribute(f,k).setUsage(THREE.DynamicDrawUsage);this.P=new Float32Array(n*CORNERS*3);this.N=new Float32Array(n*CORNERS*3);this.B=new Float32Array(n*CORNERS*3);this.ix=ix;this.per=ix.length/n;this.N.fill(1);G.setAttribute('position',A(this.P,3));G.setAttribute('normal',A(this.N,3));G.setAttribute('aPrev',A(this.B,3));G.setAttribute('uv',new THREE.BufferAttribute(uv,2));G.setIndex(new THREE.BufferAttribute(ix,1));G.boundingSphere=new THREE.Sphere(new THREE.Vector3(at[0],0,at[1]),400);
  const m=this.mesh=new THREE.Mesh(G,surface({...DRY,map,paint,cut:.42,doubleSided:true,rough:.82,tint:[1.16,1.15,1.13],own:true}));m.name='white birds';m.frustumCulled=false;m.matrixAutoUpdate=false;m.userData={dynamic:true,own:true,thin:true,whole:true,lod:[G,G]};/* seconds until some come past */this.due=40;this.L.forEach((_,i)=>this.park(i))}
 park(i){const o=i*CORNERS*3,P=this.P;for(let k=o;k<o+CORNERS*3;k+=3){P[k]=this.at[0];P[k+1]=-60;P[k+2]=this.at[1]}this.B.set(P.subarray(o,o+CORNERS*3),o)}
 // one bird's corners, from how it lies in the air, how far its wings are folded, and where in its beat it is
 bend(q,P,o,t){const cy=cos(q.yaw),sy=sin(q.yaw),cp=cos(q.pitch),sp=sin(q.pitch),cr=cos(q.roll),sr=sin(q.roll),f=q.f,low=q.floor;let n=o;
  const put=(x,y,z)=>{x*=BIG;y*=BIG;z*=BIG;const a=x*cr-y*sr,b=x*sr+y*cr,c=q.y+b*cp+z*sp,d=z*cp-b*sp;P[n++]=q.x+a*cy+d*sy;P[n++]=c<low?low:c;P[n++]=q.z-a*sy+d*cy};
  for(const [p,w] of BODY){const z=(MID-p)*M,k=ss(.05,.13,z),x0=w*M,h=x0*(p<90?.8:.92),c=cos(q.look*k),s=sin(q.look*k),l=z-NECK-q.up*.035*k,y0=q.up*.075*k;for(let i=0;i<ROUND;i++){const x=x0*SI[i],y=h*CO[i]*(CO[i]<0?1.1:1)+y0;if(z>NECK)put(x*c+l*s,y,NECK-x*s+l*c);else put(x,y,z)}}
  /* a beat: the arm goes first, the hand after it, and on the way up the hand is drawn in. Without one it sails. Folded: the arm goes short, the hand turns back along the body and lies on it like a roof */
  const b=q.a,u=sin(q.ph),v=cos(q.ph),A=mix(.06,.60*u+.12,b),B=mix(-.04,.42*sin(q.ph-1.05)-.16,b),draw=f+(1-f)*b*.24*max(0,v);
  for(const e of [1,-1]){let lx=WING[0][0]*M,lz=(MID-WING[0][1])*M,ly=.012;for(let i=0;i<WING.length;i++){const a=draw*1.45*HAND[i];if(i){const m=draw*.725*(HAND[i]+HAND[i-1]),dx=(WING[i][0]-WING[i-1][0])*M*(1-.88*draw*(1-OUTER[i])),dz=(WING[i-1][1]-WING[i][1])*M,c=cos(m),s=sin(m),x=dx*c+dz*s,th=A+B*BEND[i];lx+=x*cos(th);ly+=x*sin(th);lz+=dz*c-dx*s}
   const s=sin(a),c=cos(a),w=(WING[i][2]-WING[i][1]+5)*M;for(const [d,arch] of CHORD){const x=lx-w*d*s,z=lz-w*d*c;let y=ly+w*(arch-v*.3*b*d);if(f>0){const r=(wide(z)+.010)**2-x*x;y=mix(y,r>0?sqrt(r)*.92+(e>0?.004:0):0,f)}put(e*x,y,z)}}}
  for(const p of TAIL)for(const x of FAN){const X=x*M*(1-.4*f);put(X,-.004-abs(X)*.10*(1-f),(MID-p)*M)}
  for(const e of [1,-1])LONG.forEach(([p,x,w],j)=>{const k=j/8,X=e*x*M+(1-f)*.030*k*sin(t*6.1-k*3.4+q.seed+e*.5)+q.rate*.012*k*k,y=(1-f)*.022*k*sin(t*5.1-k*3+q.seed*2)-.012*k,z=(MID-p)*M;put(X-w*M,y,z);put(X+w*M,y,z)});
  /* the leaf is held across the beak near its stem and stands out to one side, this one's left, that one's right. Bent back on both sides it made a ring of the shadow */const e=q.seed%1<.5?1:-1;for(let j=0;j<LEAF;j++)for(const i of [-1,0,1]){if(!q.leaf){put(0,0,.20);continue}const l=-.10+.46*j/(LEAF-1),a=abs(l);put(e*l,-.006-.5*l*l+.06*a*sin(t*8+q.seed+l*8),.207-.45*a*a-.06*a+e*i*.058)}}
 // how they lean to the light, from the triangles themselves
 lean(i){const {P,N,ix}=this,o=i*CORNERS*3,e=o+CORNERS*3;N.fill(0,o,e);for(let k=i*this.per,E=k+this.per;k<E;k+=3){const a=ix[k]*3,b=ix[k+1]*3,c=ix[k+2]*3,x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],u=P[c]-P[a],v=P[c+1]-P[a+1],w=P[c+2]-P[a+2],X=y*w-z*v,Y=z*u-x*w,Z=x*v-y*u;N[a]+=X;N[a+1]+=Y;N[a+2]+=Z;N[b]+=X;N[b+1]+=Y;N[b+2]+=Z;N[c]+=X;N[c+1]+=Y;N[c+2]+=Z}
  for(let k=o;k<e;k+=3){const l=hypot(N[k],N[k+1],N[k+2]);if(l>1e-12){N[k]/=l;N[k+1]/=l;N[k+2]/=l}else N[k+1]=1}}
 /* ---- a way is a list of points; between two it runs as a smooth curve, and how it turns at each follows from how far off its neighbours are ---- */
 goes(q,way,{v=1.4,V=8.2,leaf=0,wait=0}={}){const D=way.slice(1).map((p,i)=>hypot(p[0]-way[i][0],p[1]-way[i][1],p[2]-way[i][2])||.01),T=way.map((p,i)=>{const a=way[Math.max(0,i-1)],b=way[Math.min(way.length-1,i+1)],l=(D[i-1]||0)+(D[i]||0);return[0,1,2].map(k=>(b[k]-a[k])/l)});Object.assign(q,{state:'flies',way,D,T,i:0,u:0,v,V,leaf,t:0,wait,near:null})}
 up(q){/* off its slab, away with the others */const [a,b]=q.seat,y=q.y,road=ROAD.filter(p=>p[0]>a+10),d=hypot(road[0][0]-a,road[0][2]-b),dx=(road[0][0]-a)/d,dz=(road[0][2]-b)/d,s=(q.seed%1-.5)*3.4,h=(q.seed*7%1-.5)*1.1;this.goes(q,[[a,y,b],[a+dx*2.6,y+1.0,b+dz*2.6],[a+dx*7.5,y+2.3+h*.5,b+dz*7.5+s*.4],...road.map(([x,Y,z])=>[x,Y+h,z+s])],{V:7.9+R()*1.1});this.due=Math.min(this.due,15+R()*7)}
 // some come in from the sea with leaves, or go out to it, past him
 past(him){const free=this.L.filter(q=>q.state==='gone'&&q.rest>5);if(free.length<2)return false;const home=this.home=!this.home||R()<.35,n=Math.min(free.length,2+(R()*2.2|0)),x=him.x-this.at[0],z=him.z-this.at[1],low=x<-3?6.5:14,
  /* where he sees them best: beyond him, as the eye looks; not through the rocks there and not over the sleeper */spot=[[3,3.2],[-3.4,3],[4.4,-1.6],[-2,-4]].map(([a,b])=>[x+a,z+b]).find(([a,b])=>b<low&&hypot(a-STONE[0],b-STONE[1])>6.6)||[x+4,Math.min(z,low)-2],over=Math.max(him.y,0)+2.7,nest=NEST(cl(spot[0]+5,5,16)),road=ROAD.filter(p=>p[0]>spot[0]+8);
  for(let i=0;i<n;i++){const q=free[i],s=i?(i%2?1:-1)*(1.0+R()*.8):0,h=i?R()*.9-.3:0,way=[...nest.slice().reverse(),[spot[0],over,spot[1]],...road].map(([a,y,b])=>[a+s*.35,y+h,b+s]);this.goes(q,home?way.reverse():way,{v:8,V:7.7+R()*.9,leaf:+(home&&(!i||R()<.6)),wait:i*(.34+R()*.25)});q.fresh=true}return true}
 step(t,dt,him,hours=12,hunted=(globalThis.FIGHT||globalThis.VISTA?.fight)?.him?.hunted){const m=this.mesh,[X,Z]=this.at;if(!him||!this.was&&hypot(him.x-X,him.z-Z)>170)return;let shown=false;const quiet=!hunted&&hours>5.8&&hours<19.2&&him.y<3&&him.x-X>-27&&abs(him.z-Z)<24;
  if(quiet&&(this.due-=dt)<=0)this.due=this.past(him)?27+R()*32:4;
  this.B.set(this.P);this.L.forEach((q,i)=>{const o=i*CORNERS*3;
   if(q.state==='gone'){q.rest+=dt;if(hypot(him.x-X-q.seat[0],him.z-Z-q.seat[1])<CALM)return;Object.assign(q,{state:'sits',yaw:q.seat[2]+(R()-.5)*.8,leaf:0,wait:null,fresh:true})}
   if(q.state==='sits'){const [a,b]=q.seat,y=Math.max(this.ground(a,b),this.sea(a,b)-.03);Object.assign(q,{x:a+X,z:b+Z,y:y+.062*BIG,floor:y+.006,f:1,a:0,pitch:.13,roll:0,rate:0});const d=hypot(him.x-q.x,him.z-q.z);if(d>SEEN){if(!q.fresh){this.park(i);q.fresh=true}return}
    /* it looks about, by jerks, and at him when he comes */const sees=d<15;if((q.next-=dt)<0){q.next=.5+R()*R()*3.4;q.to=sees?cl(turn(atan2(him.x-q.x,him.z-q.z),q.yaw)+(R()-.5)*.2,-1.3,1.3):(R()-.5)*2}q.look+=(q.to-q.look)*(1-exp(-dt*15));q.up+=((sees?1:.55)-q.up)*(1-exp(-dt*6));
    if(q.wait===null&&(d<q.shy||hunted&&d<45)){/* one goes, and the others of its place with it */q.wait=0;for(const p of this.L)if(p.group===q.group&&p.state==='sits'&&p.wait===null)p.wait=.12+R()*.95}
    if(q.wait!==null&&(q.wait-=dt)<=0)this.up(q)}
   else if(q.wait>0){q.wait-=dt;return}
   else{const {way,D,T}=q;q.t+=dt;q.v+=(q.V-q.v)*(1-exp(-dt*1.5));let go=q.v*dt;q.u+=go/D[q.i];while(q.u>=1&&q.i<D.length){go=(q.u-1)*D[q.i];q.i++;q.u=q.i<D.length?go/D[q.i]:0}
    if(q.i>=D.length){q.state='gone';q.rest=0;q.fresh=true;this.park(i);return}
    const k=q.u,k2=k*k,k3=k2*k,d=D[q.i],a=way[q.i],b=way[q.i+1],u=T[q.i],w=T[q.i+1],at=e=>(2*k3-3*k2+1)*a[e]+(k3-2*k2+k)*d*u[e]+(3*k2-2*k3)*b[e]+(k3-k2)*d*w[e],x=at(0)+X,y=at(1)+.16*sin(t*1.3+q.seed)*ss(.6,2,q.t),z=at(2)+Z,vx=x-q.x,vy=y-q.y,vz=z-q.z,l=hypot(vx,vz);
    if(q.fresh){const o=e=>u[e];q.yaw=atan2(o(0),o(2));q.rate=q.roll=q.pitch=0}else if(l>1e-5&&dt>0){const e=turn(atan2(vx,vz),q.yaw)*(1-exp(-dt*9));q.yaw+=e;q.rate+=(e/dt-q.rate)*(1-exp(-dt*8));q.roll+=(-cl(q.rate*q.v*.10,-.8,.8)-q.roll)*(1-exp(-dt*6));q.pitch+=(atan2(vy,l)*.75-q.pitch)*(1-exp(-dt*7));
     /* it climbs with full beats and sails where it goes down or straight on, a while each */const want=q.t<1.7||vy/l>.10?1:sin(t*.9+q.seed*3)>.15?.72:0;q.a+=(want-q.a)*(1-exp(-dt*(want>q.a?9:3)));q.ph+=dt*(q.t<1.2?31:22)*(.35+.65*ss(0,.3,q.a))}
    q.x=x;q.y=y;q.z=z;q.floor=-1e9;q.f=q.leaf||q.v>6?0:1-ss(.02,.20,q.t);q.up*=exp(-dt*9);q.look*=exp(-dt*9);if(hypot(x-him.x,z-him.z)>SEEN){if(!q.fresh){this.park(i);q.fresh=true}return}}
   this.bend(q,this.P,o,t);this.lean(i);if(q.fresh){q.fresh=false;this.B.set(this.P.subarray(o,o+CORNERS*3),o)}shown=true});
  if(shown||this.was){const A=m.geometry.attributes;A.position.needsUpdate=A.normal.needsUpdate=A.aPrev.needsUpdate=true}this.was=shown;m.visible=shown}
}
