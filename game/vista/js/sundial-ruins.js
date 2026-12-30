/* THE RUINS ROUND THE SUNDIAL: the buried stone hand, broken columns, the frieze that once ran round the pavement, and the bones of a great draught ox. Pieces in assets/sundial/ruins/ (made in tools/vista/sundial/ruins/), placed by hand in LIST.
   const R=await ruins({assets,ground,paint,see}) gives
     root      a Group, everything solid            solids  [[x,z,radius]..] for place.solids       low  the ones not higher than a man's hip
     walk      [mesh..] for place.walk: ramps over the low stones, which are not in solids. They are felt, never drawn
     sunbox    {min,max}: what a sun's shadow map has to hold                                       hear {stone,bones}: places [x,y,z]
   ground(x,z)  height of the sand in metres (left out: flat, 0). Every piece is set on it, and the sand lies on each piece as high as it lies round it: fourth number of the vertex colour, 0 bare .. 1 buried
   sand         the material of the dunes, for the sand banked against the hand (left out: none)
   paint        a last touch for surface(), the sand that lies on stone (as sanded({mask:true}) in gpu/court-paint.js)      see: 'place' (standard) opens a piece softly when it stands between the eye and the hero
   The middle of the pavement is 0,0. Nothing of all this stands nearer than INNER, and the way out, |x|<4 toward +z, is clear. between ruins that block the way are at least GAP metres, or none at all (check.mjs). */
import * as THREE from 'three';
export const INNER=13.2,GAP=3.5,DIR='assets/sundial/ruins/';
const R=Math.PI/180,ring=(deg,r)=>[Math.sin(deg*R)*r,Math.cos(deg*R)*r];// bearing: 0 the way out (+z), 90 right, 180 the back, 227 the hand
// p piece, at [x,z], turn degrees about its own upright, up the way its top points, sink metres into the sand, s size. on: points [x,y,z,radius] of the piece that block the way
const row=(a,b,n,y,z,r)=>Array.from({length:n},(_,i)=>[a+(b-a)*i/(n-1),y,z,r]);
// low stones nobody stops at: he steps over them. From x0 to x1, how high, half as deep
const OVER={kerb_a:[-.98,.92,.79,.38],kerb_b:[-.90,.16,.74,.38],kerb_c:[-.79,.79,.65,.39],rock_b:[-.52,.46,.36,.34]};
const ON={wall_a:row(-.90,.90,5,.5,.04,.53),wall_b:row(-.90,-.22,3,.5,.04,.53),column_tall:[[0,.5,0,.84]],column_stub_a:[[0,.5,0,.84]],column_stub_b:[[0,.5,0,.70]],
 rock_a:[[-.35,0,0,.62],[.3,0,0,.62]],drum_great:row(.75,3.6,4,0,0,1.28).map(q=>[q[1],q[0],q[2],q[3]]),
 ribcage:row(-2.7,2.85,9,.3,-.05,1.12),skull:[[-.45,.3,0,.40],[.05,.3,0,.34],[.6,.3,0,.26],[-.6,.6,.62,.24],[-.6,.6,-.5,.22]],
 // everything under the fingers as well: nobody gets caught beneath the palm
 hand:[[5.05,.6,2.5,.72],[5.4,2,.75,.66],[4.65,.6,-1.25,.72],[5.0,1,1.65,.55],[5.0,1,-.3,.6],[3.5,3,1.9,1.1],[3.5,3,.2,1.2],[3.2,3,-1.6,1.1],[2.4,.8,4.4,.72],[1.2,1.8,4.1,.95],[1.6,3,2.4,1.2],[1.6,3,0,1.5],[1.6,3,-2.1,1.1],[-.6,3,2.4,1.5],[-.6,3,0,1.8],[-.6,3,-1.6,1.3],[-2.8,2.6,1.1,1.7],[-2.8,2.6,-.4,1.6],[-4.8,2.6,0,1.75],[-6.6,2.1,-.2,1.95],[-8.4,1.4,-.2,1.95],[-10.1,.5,-.2,1.6]].map(q=>q.map(v=>v*1.5)),finger_end:[[.45,0,0,.9],[1.5,0,0,.87],[2.5,0,0,.75]]};
// the hero stands right beside the hand and the fallen fingertip, and the shorter lists of gpu/lod.js left small dark holes in them. It looks for a list by name; under this one there is none, so they keep their true shape
const CLOSE=/hand|finger/;
const HIGH=/hand|column|drum|wall/;// the rest does not reach over the hip
const SINK={kerb_a:.34,kerb_b:.30,kerb_c:.21};// half a metre is left to see of the kerb
const kerb=(p,deg,o={})=>({p,at:ring(deg,o.r??13.98),turn:deg+180+(o.askew||0),sink:SINK[p],...o});// the carving looks at the middle
const lean=(bearing,deg)=>[Math.sin(bearing*R)*Math.sin(deg*R),Math.cos(deg*R),Math.cos(bearing*R)*Math.sin(deg*R)];
export const LIST=[
 {p:'hand',at:[-16.35,-15.67],turn:-36,y:-.45},
 {p:'finger_end',at:[-10.1,-17.2],turn:-12,sink:-.30,spin:48},
 // the back: the best kept stretch of the old rim
 kerb('kerb_a',191.4,{sink:.33,askew:-3}),kerb('wall_a',181.8,{r:14.06,sink:.12}),kerb('wall_b',170.8,{r:14.1,sink:.24,askew:3,up:lean(170,-5)}),
 kerb('kerb_c',126.6,{askew:5,up:lean(30,4)}),kerb('wall_a',135.6,{r:14.08,sink:.30,askew:-2,up:lean(135,4)}),kerb('kerb_a',145.6,{askew:3}),
 // the right
 kerb('kerb_b',79.8,{askew:-6}),kerb('kerb_a',87.4),kerb('kerb_c',94.9,{sink:.25,askew:4,up:lean(80,6)}),
 kerb('kerb_a',50,{sink:.38,askew:5,up:lean(230,5)}),kerb('rock_b',44,{r:14.3,sink:.02,turn:40}),
 // the left
 kerb('kerb_a',272.4,{askew:-2}),kerb('kerb_c',279.8,{askew:3}),kerb('kerb_b',264.8,{askew:-5}),
 kerb('kerb_a',302.6,{sink:.40,askew:7,up:lean(120,6)}),kerb('rock_b',309,{r:14.35,sink:.05,turn:100,s:.9}),
 // columns, standing where the ring of them once stood
 {p:'column_tall',at:ring(264,20.5),turn:150,sink:.5,up:lean(250,1.6)},{p:'column_stub_a',at:ring(280.5,19.6),turn:60,sink:.35,up:lean(20,13)},
 {p:'column_stub_b',at:ring(188,21),turn:20,sink:.15,up:lean(60,12)},{p:'column_stub_a',at:ring(114,19.2),turn:200,sink:.45,up:lean(75,9)},{p:'column_stub_b',at:ring(83,19.0),turn:130,sink:.30,up:lean(100,17),s:1.08},{p:'column_stub_a',at:ring(152,21.5),turn:310,sink:1.1,up:lean(330,21)},
 // the near left: the great drum and the ox that lay down beside it
 {p:'drum_great',at:[-17.2,12.9],turn:35,up:[-.42,.16,-.90],y:.42,spin:0},{p:'rock_a',at:[-17.3,14.8],turn:70,sink:-.05},{p:'rock_c',at:[-15.4,13.4],turn:10,sink:.02},{p:'rock_c',at:[-15.2,11.1],turn:120,sink:.05,s:1.3},
 {p:'ribcage',at:[-8.9,15.75],turn:-27,sink:.24,s:1.14},{p:'skull',at:[-7.7,13.9],turn:158,sink:.12,s:1.15,up:lean(150,7)},{p:'limb_bones',at:[-13.6,12.6],turn:-52,sink:.06,s:1.1},{p:'ribs_loose',at:[-5.6,18.9],turn:40,sink:.10},
 // broken pieces
 {p:'rock_a',at:ring(63,20),turn:20,sink:.12,s:1.2},{p:'rock_c',at:ring(65,18.4),turn:75,sink:.03},{p:'rock_c',at:ring(160,14.6),turn:75,sink:.05},{p:'rock_c',at:ring(155.5,15.1),turn:15,sink:.02,s:.7},{p:'rock_c',at:ring(103,14.7),turn:200,sink:.05},{p:'rock_c',at:ring(118,14.5),turn:250,sink:.06,s:.8},{p:'rock_c',at:ring(198,14.8),turn:20,sink:.03},{p:'rock_c',at:ring(287,14.6),turn:320,sink:.04,s:1.1},{p:'rock_c',at:ring(294,15.2),turn:80,sink:.05,s:.7},{p:'ribs_loose',at:ring(27,18.6),turn:200,sink:.16,s:.8},{p:'rock_c',at:ring(34,17.2),turn:200,sink:.04}];
export const FILES=[...new Set(LIST.map(q=>q.p))];
const UP=new THREE.Vector3(0,1,0),_q=new THREE.Quaternion(),_u=new THREE.Vector3(),_v=new THREE.Vector3();
// where a piece stands
export function stand(q,ground=()=>0){const m=new THREE.Object3D(),s=q.s||1;m.quaternion.setFromAxisAngle(UP,(q.turn||0)*R);if(q.up)m.quaternion.premultiply(_q.setFromUnitVectors(UP,_u.set(...q.up).normalize()));if(q.spin)m.quaternion.multiply(_q.setFromAxisAngle(_u.set(1,0,0),q.spin*R));m.scale.setScalar(s);m.position.set(q.at[0],q.y??ground(...q.at)-(q.sink||0)+(q.p==='rock_c'?.13*s:0),q.at[1]);if(q.y!==undefined&&q.p!=='hand')m.position.y+=ground(...q.at);m.updateMatrixWorld(true);return m}
export function blocks(ground=()=>0){const solids=[],low=[],of=[];LIST.forEach((q,i)=>{const m=stand(q,ground);for(const [x,y,z,r] of ON[q.p]||[]){_v.set(x,y,z).applyMatrix4(m.matrixWorld);const c=[+_v.x.toFixed(2),+_v.z.toFixed(2),+(r*(q.s||1)).toFixed(2)];solids.push(c);of.push(i);if(!HIGH.test(q.p))low.push(c)}});return{solids,low,of}}
// a low stone as the feet feel it: level on top, sloping down to the sand all round
export function steps(ground=()=>0){return LIST.filter(q=>OVER[q.p]).map(q=>{const [x0,x1,h,d]=OVER[q.p],m=stand(q,ground),P=[],c=.07,r=.42;for(const [e,top] of [[-c,1],[r,0]])for(const [x,z] of [[x0-e,-d-e],[x1+e,-d-e],[x1+e,d+e],[x0-e,d+e]]){_v.set(x,h,z).applyMatrix4(m.matrixWorld);P.push(_v.x,top?_v.y:ground(_v.x,_v.z)-.02,_v.z)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setIndex([0,2,1,0,3,2,...[0,1,2,3].flatMap(i=>{const j=(i+1)%4;return[i,j,4+j,i,4+j,4+i]})]);g.computeVertexNormals();const o=new THREE.Mesh(g,new THREE.MeshBasicMaterial());o.name='over '+q.p;return o})}
const cl=x=>Math.min(1,Math.max(0,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
// how high the sand lies on it: heights asked once for a net of 30 cm under the piece
function bury(g,M,ground,lie){const p=g.attributes.position,nr=g.attributes.normal,n=p.count,c=new Uint8Array(n*4).fill(255),e=.3,net=new Map(),N=new THREE.Matrix3().getNormalMatrix(M),h=(i,j)=>{const k=i*8192+j;let y=net.get(k);if(y===undefined)net.set(k,y=ground(i*e,j*e));return y};
 for(let i=0;i<n;i++){_v.fromBufferAttribute(p,i).applyMatrix4(M);_u.fromBufferAttribute(nr,i).applyMatrix3(N).normalize();const a=_v.x/e,b=_v.z/e,I=Math.floor(a),J=Math.floor(b),u=a-I,v=b-J,y=(h(I,J)*(1-u)+h(I+1,J)*u)*(1-v)+(h(I,J+1)*(1-u)+h(I+1,J+1)*u)*v,w=.5+.5*Math.sin(_v.x*2.3+Math.sin(_v.z*1.7)*1.4)*Math.sin(_v.z*2.9+_v.x*.6);
  c[i*4+3]=255*Math.max(1-ss(.0,.16+.34*w,_v.y-y),/* what the wind left on ledges */.42*ss(.80,.98,_u.y)*w,/* and in the hollows of the hand, as bake.py found them */lie?.62*lie.getX(i):0)}
 return new THREE.BufferAttribute(c,4,true)}
const plain=(g,k,n)=>{const a=g.attributes[k];if(!a||!a.isInterleavedBufferAttribute&&a.array instanceof Float32Array)return;const f=new Float32Array(a.count*n);for(let i=0;i<a.count;i++)for(let j=0;j<n;j++)f[i*n+j]=a.getComponent(i,j);g.setAttribute(k,new THREE.BufferAttribute(f,n))};
/* the wind banks sand against whatever stands in it: a low mound at every foot of the hand, longer in its lee, hollowed where the wind strikes. He walks over them: they are in `walk` as well, and nowhere higher than .19 m outside what blocks the way. foot: x, z, radius, height in the hand's own numbers */
const WIND=[.86,.51],FEET=[[7.62,3.87,.80,.24],[6.95,-1.93,.80,.24],[3.75,6.8,.95,.20],[-10.6,.2,1.3,.34],[-12.9,2.4,1.3,.52],[-15.4,2.6,1.6,.64],[-12.9,-2.7,1.3,.48],[-15.6,-2.8,1.6,.60]];
export function banks(M,ground){const P=[],N=[],U=[],I=[];for(const [fx,fz,r,h] of FEET){_v.set(fx,0,fz).applyMatrix4(M);const X=_v.x,Z=_v.z,n=40,q=46,o=P.length/3,R0=r*3.1,H=(x,z)=>{const a=((x-X)*WIND[0]+(z-Z)*WIND[1])/r,b=((z-Z)*WIND[0]-(x-X)*WIND[1])/r+.16*Math.sin(a*2.1+fx),w=1+.22*Math.sin(b*3.1+fz)+.12*Math.sin(b*7.3+a),L=a>0?2.5*w:1.45*w,W=a>0?1.15+.25*a:1.35,d=Math.hypot(a/L,b/W);/* a round back */const y=d<1?(1-d)*(1-d)*(1+2*d)*(1-.30*ss(.0,.9,-a)*ss(1.6,.6,Math.abs(b))):0;return ground(x,z)+h*1.25*y-.035*ss(.80,1,d)};
  for(let j=0;j<=n;j++)for(let i=0;i<q;i++){const c=i/q*Math.PI*2,k=R0*Math.pow(j/n,1.15),x=X+Math.cos(c)*k,z=Z+Math.sin(c)*k,e=.05,gx=(H(x+e,z)-H(x-e,z))/(2*e),gz=(H(x,z+e)-H(x,z-e))/(2*e),l=Math.hypot(gx,1,gz);P.push(x,H(x,z),z);N.push(-gx/l,1/l,-gz/l);U.push(x/8,z/8);if(j<n){const A=o+j*q+i,B=o+j*q+(i+1)%q;I.push(A,B,A+q,B,B+q,A+q)}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g}
export async function ruins({assets,sand=null,ground=()=>0,paint=null,see='place'}){
 const dry={snow:0,frost:0,glaze:0,film:0,porous:0,ground:false,vertexColors:true,see,...(paint?{paint}:{})},mats={sundial_stone:{...dry,vary:.16,bump:1.15},sundial_bone:{...dry,vary:.10,bump:1.0}},root=new THREE.Group(),F={};root.name='sundial ruins';
 await Promise.all(FILES.map(async f=>{F[f]=await assets.glb(DIR+f+'.glb',dry,mats);F[f].traverse(m=>{if(m.isMesh)for(const [k,n] of [['position',3],['normal',3],['uv',2]])plain(m.geometry,k,n)})}));
 for(const q of LIST){const h=stand(q,ground),g=F[q.p].clone(true);h.name=q.p;h.add(g);h.updateMatrixWorld(true);g.traverse(m=>{if(!m.isMesh)return;const G=new THREE.BufferGeometry();for(const k of ['position','normal','uv'])G.setAttribute(k,m.geometry.attributes[k]);G.setIndex(m.geometry.index);G.userData.mask=true;if(CLOSE.test(q.p))G.userData.key='true shape of '+q.p;G.setAttribute('color',bury(G,m.matrixWorld,ground,m.geometry.attributes.color));m.geometry=G});root.add(h)}
 let bank=null;if(sand){const m=bank=new THREE.Mesh(banks(root.children.find(h=>h.name==='hand').matrixWorld,ground),sand);m.name='banks';root.add(m)}
 const b=new THREE.Box3().setFromObject(root),{solids,low}=blocks(ground),at=(re,y)=>LIST.filter(q=>re.test(q.p)).map(q=>[q.at[0],ground(...q.at)+y,q.at[1]]);
 return{root,solids,low,walk:[...steps(ground),...(bank?[bank]:[])],sunbox:{min:b.min.toArray(),max:b.max.toArray()},hear:{stone:at(/hand|column|wall/,2),bones:at(/ribcage|skull/,.6)}}}
