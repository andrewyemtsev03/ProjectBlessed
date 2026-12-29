// THE GIANT'S BONE WITH THE GROWN THORN-IRON BLADE: one heavy cut with both hands. A sample to look at, nothing of the game uses it.
// He steps in and takes hold, heaves the blade up over his right shoulder, drives it down across himself with his whole body, stops dead on the ground with it, and has it home again at once.
// The poses are there once (KEYS). When he is in which of them is a table (BEATS), and there are three: quick, middle, heavy. No table is another one stretched: the way up, the fall, the stop and the way home each have their own share.
//   const cut=new Cut(THREE,rig,hull);        rig: his skeleton (rigOf below), hull: corners of the grown blade's outline [x,y,z,...], in its own frame (grip at the origin, blade along +Y)
//   cut.pose(t,{yaw,x,z,ground})              everything as it stands t seconds into the cut, in the timing cut.beat names (0: as he stands with it). A function of the time and of nothing else: no picture knows of the one before, so 30, 60 and 120 pictures a second show the same way
//   cut.write(bones,legs)                     the turns onto his own bones (legs: how much of it on his legs, 0 while he walks), as gpu/bone-wear.js wants them: whoever hangs the giant's arms on them has both fists round the grip
// All of it in metres as his bones have them, x to his left, y up from the ground under him, z before him. He is DRAWN a tenth larger: that is done once, by bone-wear.js and the skin; here it is only reckoned with where the ground is asked for (BIG).
export const BIG=1.1,SINK=.022,GAP=.44,TIP=6.003;
// the giant's arm (assets/relics/bone: arm-r, arm-l): upper arm, elbow to wrist, and where in the hand the grip lies and how it is turned
const LU=.6396,LF=.6601,GRIP={r:[-.09825,.20846,-.06468],l:[.09825,.20846,-.06468]},TURN={r:[.36514585995536125,.4932722573296152,.4697761098499859,.6345560556173265],l:[.5046363131729513,.6774117096393556,.31980150209563024,.42916496400344123]},SIDE={r:'Right',l:'Left'};
export const M=['stand','step','grip','free','lift','top','go','drive','fall','hit','throw','lie','hold','pull','wrench','over','carry','back','low','down','end'],beat=(name,...t)=>({name,...Object.fromEntries(M.map((n,i)=>[n,t[i]])),loose:t.at(-1)});
// seconds. grip: his foot is down. go: the blade falls. hit: it is on the ground. loose: from here on he may walk away from it. The fight stands still for .05 s at the blow, so the whole move takes .05 longer than its end says
export const BEATS={
 //                 stand step grip free lift top  go   drive fall hit  throw lie  hold pull wrench over carry back low  down end   loose
 quick: beat('Quick', 0,.05, .10, .17, .24, .31, .36, .44,  .50, .55, .59,  .66, .76, .80, .84,   .92, 1.02, 1.07,1.13,1.20,1.25, .76),
 middle:beat('Middle',0,.09, .17, .28, .38, .49, .58, .70, .785, .85, .90,  .99,1.11,1.16,1.21,  1.32, 1.46,1.525,1.60,1.69,1.75,1.06),
 heavy: beat('Heavy', 0,.14, .26, .42, .57, .73, .86,1.02, 1.12,1.20,1.26, 1.38,1.56,1.63,1.70,  1.85, 2.04, 2.13,2.23,2.36,2.45,1.48)};
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},D=Math.PI/180;
/* ---- what he does ----
   y x z   his hips    r s h   turn of hips, chest and head [forward, to his left, to the side], degrees, each by itself, none on top of the other
   F       the right fist; the left one is GAP behind it on the grip
   A       the blade [azimuth, + to his left; height], degrees. Lower than the ground lets it: it lies on the ground
   Re Le   where the elbows point, as his chest is turned    L R   feet [x,z,height of the heel's joint above its rest,turned out,toes down] */
const STAND={y:0.703,x:-0.006,z:-0.011,r:[18.3,-17.3,4.8],s:[25,-13,9.7],h:[-16,8,0],F:[-0.438,0.472,1.42],A:[-76.6,-8.9],Re:[0.531,-0.646,-0.549],Le:[0.834,0.519,0.188],L:[0.33,0.24,0,14,0],R:[-0.34,-0.32,0,-38,0]};
const KEYS=[['stand',STAND],
 // the left foot goes out before him and comes down hard; he sinks behind it, and that is all the run-up there is
 ['step',{L:[0.37,0.4,0.13,16,-12]}],
 ['grip',{y:0.6,x:0.01,z:0,r:[24,-21,5],s:[31,-20,8],h:[-20,4,2],F:[-0.5,0.48,1.42],A:[-79.6,-9.5],Re:[0.6,-0.65,-0.45],Le:[0.5,0.4,0.3],L:[0.39,0.52,0,18,0]}],
 // out of the legs: the point leaves the earth and runs away upward
 ['free',{y:0.65,x:0.013,z:-0.124,r:[10,-33.2,7.5],s:[10.6,-34.3,10.9],h:[-6,2,3],F:[-0.764,0.723,1.148],A:[-86.3,17.5],Re:[0.226,-0.888,0.401],Le:[0.523,0.377,-0.765]}],
 ['lift',{y:0.712,x:-0.034,z:-0.06,r:[1.4,-34.4,6.8],s:[2.7,-45.8,8.3],h:[-8,12,0],F:[-0.987,1.278,0.924],A:[-108.7,38],Re:[0.144,-0.968,0.204],Le:[0.674,-0.112,-0.73]}],
 ['top',{y:0.727,x:-0.031,z:-0.047,r:[-2.8,-38.8,1.1],s:[-11.4,-53.4,1.6],h:[-6,20,0],F:[-0.847,1.688,0.606],A:[-148.6,46.7],Re:[0.074,-0.905,0.42],Le:[0.858,-0.489,-0.157]}],
 ['go',{y:0.709,x:-0.035,z:-0.006,r:[0,-25.3,-2.7],s:[-5.6,-47.3,2.4],h:[-2,18,0],F:[-0.64,1.768,0.638],A:[-148.4,44],Re:[0.269,-0.639,0.72],Le:[0.641,-0.549,-0.537]}],
 // the hips go first, the chest after them, the blade last
 ['drive',{y:0.716,x:0.046,z:-0.013,r:[38,-18.3,3.3],s:[-10.7,-29.7,-33.6],h:[4,12,0],F:[-0.212,1.179,1.336],Re:[-0.394,-1.834,0.003],Le:[0.461,-2.968,2.15]}],
 ['fall',{y:0.629,x:0.154,z:0.061,r:[52.5,-24.5,14.7],s:[22.1,36.4,-35.4],h:[0,14,0],F:[-0.732,1.325,1.184],Re:[-0.335,-0.018,-1.067],Le:[1.186,-0.292,-0.265]}],
 ['hit',{y:0.529,x:0.195,z:0.221,r:[15.4,18.1,11.7],s:[38.3,47.7,-7.1],h:[-10,16,0],F:[-0.592,1.129,0.919],A:[33.9,-11.6],Re:[0.314,0.479,-0.82],Le:[-0.233,-0.042,-0.972],R:[-0.34,-0.32,0,-38,0]}],
 // it throws him together over the blade
 ['throw',{y:0.544,x:0.119,z:0.223,r:[19.7,24.6,3.9],s:[43.7,51.7,-8.4],h:[0,16,0],F:[-0.598,0.86,0.921],R:[-0.31,-0.25,0.05,-24,16],A:[38.5,-8.3],Re:[0.28,0.461,-0.842],Le:[0.246,0.116,-0.962]}],
 ['lie',{y:0.59,x:0.004,z:0.204,r:[17.9,27.6,-5.8],s:[42.1,47.5,-5.3],h:[-14,14,0],F:[-0.716,0.731,0.798],A:[33.7,-25.1],Re:[0.739,0.442,-0.508],Le:[0.42,0.06,-0.905]}],
 ['hold',{R:[-0.31,-0.25,0.05,-24,16],y:0.553,x:0.054,z:0.257,r:[19.1,23.5,10.2],s:[33.6,58.7,-9.2],h:[-16,12,0],F:[-0.849,1.13,1.065],A:[35.1,-13.1],Re:[-0.01,0.616,-0.788],Le:[0.359,-0.546,-0.757]}],
 // he wrenches it loose and has it round before him in one go
 ['pull',{y:0.584,x:0.044,z:0.19,r:[39.6,12.8,9.4],s:[26.1,64.3,-30.5],F:[-0.878,1.132,1.361],A:[42.6,5],Re:[-0.138,0.451,-0.542],Le:[1.078,-0.305,-0.166]}],
 ['wrench',{y:0.63,x:0.028,z:0.095,r:[51.8,-6.6,14.2],s:[37.1,50.6,-36.5],F:[-0.578,1.097,1.494],A:[49.6,27.2],Re:[-0.954,0.241,-0.219],Le:[0.878,-1.161,-0.086]}],
 ['over',{y:0.684,x:-0.005,z:0.005,r:[40.5,-12,-0.9],s:[6.9,22.7,-34.2],h:[-16,8,0],F:[-0.001,0.925,1.593],A:[47.4,57.6],Re:[-0.068,-0.194,-0.415],Le:[-0.695,-1.261,-0.374],R:[-0.34,-0.32,0,-38,0]}],
 ['carry',{y:0.684,x:0.01,z:-0.042,r:[11.9,-11,-3.8],s:[15,-13.8,-14.3],h:[-14,8,0],F:[-0.452,0.971,1.453],A:[-10.3,62.7],Re:[-0.573,-0.487,-0.659],Le:[0.512,-0.519,-0.684],L:[0.39,0.52,0,18,0]}],
 ['back',{L:[0.37,0.4,0.12,16,-8]}],
 ['low',{y:0.702,x:0.002,z:-0.045,r:[14.7,-18.2,1.1],s:[21.6,-14.6,-0.3],h:[-16,8,0],F:[-0.468,0.686,1.419],A:[-60.9,33.2],Re:[0.053,-0.956,0.289],Le:[0.579,0.19,-0.793],L:[0.33,0.24,0,14,0]}],
 ['down',{y:0.674,x:-0.012,z:-0.048,r:[19.1,-16.1,6.4],s:[25,-9.4,11.6],h:[-19,8,0],F:[-0.339,0.47,1.424],A:[-72.8,-1.8],Re:[0.567,-0.77,0.291],Le:[0.71,0.558,-0.431]}],
 ['end',STAND]];
// one line for every number, through its keys, without a corner and never past a key
const CHS={},build=(K=KEYS)=>{for(const B in BEATS){const CH=CHS[B]={},T=BEATS[B];const put=(k,i,t,v)=>((CH[k]??=[])[i]??=[]).push([t,v]);for(const [m,k] of K)for(const n in k)[].concat(k[n]).forEach((v,i)=>put(n,i,T[m],v));
for(const L of Object.values(CH))for(const l of L){const n=l.length,h=[],d=[];for(let i=0;i<n-1;i++){h[i]=l[i+1][0]-l[i][0];d[i]=(l[i+1][1]-l[i][1])/h[i]}for(let i=0;i<n;i++)l[i][2]=i===0||i===n-1||d[i-1]*d[i]<=0?0:3*(h[i-1]+h[i])/((2*h[i]+h[i-1])/d[i-1]+(h[i]+2*h[i-1])/d[i])}}};build();
const one=(l,t)=>{const n=l.length;if(t<=l[0][0])return l[0][1];if(t>=l[n-1][0])return l[n-1][1];let i=0;while(l[i+1][0]<t)i++;const [t0,a,m]=l[i],[t1,b,k]=l[i+1],H=t1-t0,u=(t-t0)/H,v=u*u,w=v*u;return a*(2*w-3*v+1)+b*(3*v-2*w)+H*(m*(w-2*v+u)+k*(w-v))};
const line=(k,t,B='middle')=>{const L=CHS[B][k];return L.length>1?L.map(l=>one(l,t)):one(L[0],t)};
// his skeleton as it is made, from the running hero: names, places, turns at rest
export const rigOf=h=>{const f=v=>v.toArray(),L=[];h.root.traverse(o=>{const i=h.J.indexOf(o);if(i<0||/^cape_/.test(o.name))return;const m=h.inv[i].clone().invert(),q=o.quaternion.clone();m.decompose(o.position.clone(),q,o.scale.clone());L.push({n:o.name,up:o.parent.name,p:f(o.position),bind:{q:f(q)}})});return L};

export {line,KEYS,build};
export class Cut{
 constructor(THREE,rig,hull=[]){this.H=THREE;const V=this.V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=this.Qn=()=>new THREE.Quaternion();this.UP=V(0,1,0);this.B=Object.fromEntries(rig.filter(b=>b.bind).map(b=>[b.n,{up:b.up,p:V(...b.p),q:Q().fromArray(b.bind.q)}]));this.q={};this.p={};for(const n in this.B){this.q[n]=Q();this.p[n]=V()}
  this.hull=[];for(let i=0;i<hull.length;i+=3)this.hull.push(V(hull[i],hull[i+1],hull[i+2]));this.grip=Object.fromEntries(['r','l'].map(s=>[s,{at:V(...GRIP[s]),turn:Q().fromArray(TURN[s]),back:Q().fromArray(TURN[s]).invert()}]))}
 beat='middle';
 get T(){return BEATS[this.beat]}
 about(ax,a){return this.Qn().setFromAxisAngle(ax,a)}
 euler([x,y,z]){return this.Qn().setFromEuler(new this.H.Euler(x*D,y*D,z*D,'YXZ'))}
 own(n){const b=this.B[n],u=this.B[b.up];return u?u.q.clone().invert().multiply(b.q):b.q.clone()}
 joint(n){const u=this.B[n].up;return this.p[n].copy(this.B[n].p).applyQuaternion(this.q[u]).add(this.p[u])}
 dir(az,el){const c=Math.cos(el*D);return this.V(Math.sin(az*D)*c,Math.sin(el*D),Math.cos(az*D)*c)}
 // two bones from a to k, the elbow (or knee) to the side of pole; fwd: which way the second one folds, on the body at rest. The hinge stays a hinge: nothing is wrung
 two(A,F,a,k,l1,l2,pole,fwd,P){const V=this.V,u=k.clone().sub(a),far=u.length(),L=cl(far,Math.abs(l1-l2)+.02,(l1+l2)*.9985);u.normalize();const o=pole.clone().addScaledVector(u,-pole.dot(u)).normalize(),x=(L*L+l1*l1-l2*l2)/(2*L),e=u.clone().multiplyScalar(x).addScaledVector(o,Math.sqrt(Math.max(0,l1*l1-x*x))),ua=e.clone().normalize(),fa=u.clone().multiplyScalar(L).sub(e).normalize();
  const da=this.B[F].p.clone().normalize(),df=this.B[this.next[F]].p.clone().normalize(),qA=P.clone().multiply(this.own(A)),f0=fwd.clone().applyQuaternion(this.B[A].q.clone().invert());qA.premultiply(this.Qn().setFromUnitVectors(da.clone().applyQuaternion(qA),ua));const now=f0.applyQuaternion(qA),to=fa.clone().addScaledVector(ua,-fa.dot(ua));now.addScaledVector(ua,-now.dot(ua));if(to.length()>1e-4)qA.premultiply(this.about(ua,Math.atan2(now.clone().cross(to).dot(ua),now.dot(to))));
  const qF=qA.clone().multiply(this.own(F));qF.premultiply(this.Qn().setFromUnitVectors(df.applyQuaternion(qF),fa));return{qA,qF,ua,fa,e:e.add(a),miss:Math.abs(far-L)}}
 next={RightForeArm:'RightHand',LeftForeArm:'LeftHand',RightLeg:'RightFoot',LeftLeg:'LeftFoot'}
 // the closed hand round a grip at c that shows along b. A fist may turn about what it holds: it takes the turn in which the wrist is straightest
 arm(s,c,b,pole){const S=SIDE[s],G=this.grip[s],V=this.V,a=this.p[S+'Arm'],P=this.q[S+'Shoulder'],y0=V(0,1,0).applyQuaternion(G.back);let fa=c.clone().sub(a).normalize(),o,qH;for(let i=0;i<9;i++){const e=fa.clone().addScaledVector(b,-fa.dot(b)).normalize(),z=e.clone().cross(b),w=this.Qn().setFromRotationMatrix(new this.H.Matrix4().makeBasis(e,b,z)),y=y0.clone().applyQuaternion(w);/* the knuckles' own way lies a few degrees beside the edge */w.premultiply(this.about(b,Math.atan2(y.addScaledVector(b,-y.dot(b)).clone().cross(e).dot(b),y.dot(e))));qH=w.multiply(G.back);const k=c.clone().sub(G.at.clone().applyQuaternion(qH));o=this.two(S+'Arm',S+'ForeArm',a,k,LU,LF,pole,V(0,0,1),P);fa=o.fa.clone()}
  /* the forearm takes half of the turn the hand has about its length */const h0=o.qF.clone().multiply(this.own(S+'Hand')),r=qH.clone().multiply(h0.invert()),tw=2*Math.atan2(r.x*o.fa.x+r.y*o.fa.y+r.z*o.fa.z,r.w),turn=Math.atan2(Math.sin(tw),Math.cos(tw));this.q[S+'Arm'].copy(o.qA);this.q[S+'ForeArm'].copy(o.qF).premultiply(this.about(o.fa,turn*.5));this.q[S+'Hand'].copy(qH);this.p[S+'ForeArm'].copy(o.e);this.p[S+'Hand'].copy(o.e).addScaledVector(o.fa,LF);
  return{bend:o.fa.angleTo(V(0,1,0).applyQuaternion(qH))/D,twist:turn/D,miss:o.miss,elbow:o.ua.angleTo(o.fa)/D,a:a.clone(),e:o.e.clone(),k:this.p[S+'Hand'].clone(),f:c.clone(),qH:qH.clone()}}
 pose(t,o={}){const T=this.T,at=(k,t)=>line(k,t,this.beat),V=this.V,{q,p,B}=this,yaw=o.yaw||0,sy=Math.sin(yaw),cy=Math.cos(yaw),/* how high the ground is there, as his bones have it */G=o.ground?(x,z)=>o.ground((o.x||0)+BIG*(x*cy+z*sy),(o.z||0)+BIG*(z*cy-x*sy))/BIG:()=>0;t=cl(t,0,T.end);
  /* the weight shakes him, shortly */const k=.6*ss(T.grip*.6,T.grip,t)*(1-ss(T.free,T.lift,t))+.35*ss(T.hold,T.wrench,t)*(1-ss(T.over,T.carry,t)),sh=(a,b)=>k*(Math.sin(t*a+b)*.6+Math.sin(t*a*1.63+b*2.1)*.4),br=Math.sin((o.breath||0)*1.9)*(1-ss(0,T.grip,t)*(1-ss(T.down,T.end,t)));
  const r=at('r',t),s=at('s',t),h=at('h',t);s[0]+=sh(61,.4)*.7+br*1.1;s[2]+=sh(53,1.9)*.6;h[0]+=sh(67,2.2)*1.1-br*.6;const qr=this.euler(r),qs=this.euler(s),qh=this.euler(h);
  q.Hips.copy(qr).multiply(B.Hips.q);p.Hips.set(at('x',t)+sh(49,.7)*.004,at('y',t)+sh(57,1.1)*.005+br*.006,at('z',t));const hip0=p.Hips.clone();if(o.walk>0){q.Hips.slerp(o.hips.q,o.walk);p.Hips.lerp(V().copy(o.hips.p).addScaledVector(this.UP,-SINK),o.walk)}const mid=(n,k,a,b)=>q[n].copy(a).slerp(b,k).multiply(B[n].q);mid('Spine',.34,qr,qs);mid('Spine1',.68,qr,qs);mid('Spine2',1,qr,qs);mid('Neck',.45,qs,qh);mid('Head',1,qs,qh);for(const n of ['Spine','Spine1','Spine2','Neck','Head'])this.joint(n);for(const n of ['headfront','HeadTop_End'])if(B[n]){this.joint(n);q[n].copy(q.Head)}
  /* the fists and the blade */const F=V(...at('F',t));F.add(p.Hips).sub(hip0);F.x+=sh(63,.2)*.006;F.y+=sh(71,1.3)*.007+br*.008;const A0=at('A',Math.min(t,T.go)),A=at('A',Math.max(t,T.hit));let b;if(t<=T.go)b=this.dir(...A0);else if(t>=T.hit)b=this.dir(...A);else{/* the cut itself: one even plane from over his shoulder to the ground, faster and faster */const a=this.dir(...A0),c=this.dir(...A),u=(t-T.go)/(T.hit-T.go),w=a.angleTo(c),k=.16*u+.84*u**2.3;b=a.multiplyScalar(Math.sin(w*(1-k))).addScaledVector(c,Math.sin(w*k)).normalize()}
  const el=['r','l'].map(s=>V(...at(s==='r'?'Re':'Le',t)).applyAxisAngle(this.UP,s_(at('s',t))));function s_(v){return v[1]*D}
  const chest=qs;for(const S of ['Right','Left']){const n=S+'Shoulder';this.joint(n);q[n].copy(chest).multiply(B[n].q);const d=B[S+'Arm'].p.clone().applyQuaternion(q[n]).normalize(),to=F.clone().sub(p[n]).normalize();/* the shoulder goes some way with the arm */const g=this.Qn().setFromUnitVectors(d,to);q[n].premultiply(this.Qn().slerp(g,.16));this.joint(S+'Arm')}
  let R,L,low;for(let i=0;i<5;i++){R=this.arm('r',F,b,el[0]);L=this.arm('l',F.clone().addScaledVector(b,-GAP),b,el[1]);this.W=R.qH.clone().multiply(this.grip.r.turn);/* it lies on the ground, not in it: raised about the fist as far as the deepest corner asks */low=9;let up=0,hub=0;for(const c of this.hull){const v=c.clone().applyQuaternion(this.W),y=F.y+v.y-G(F.x+v.x,F.z+v.z);if(y<low)low=y;const far=v.x*b.x+v.z*b.z;if(y<.004&&c.y<=1.6)hub=Math.max(hub,.006-y);else if(y<.004)up=Math.max(up,(.006-y)/Math.max(.5,c.y))}if(!(up>1e-5||hub>1e-5))break;F.y+=hub;const side=b.clone().cross(this.UP).normalize();b.applyAxisAngle(side,up)}
  const feet=[];for(const [S,K,s] of [['Left','L',1],['Right','R',-1]]){const [x,z,lift,out,toe]=at(K,t),n=S+'Foot',turn=this.about(this.UP,out*D);this.joint(S+'UpLeg');const k=V(x,G(x,z)+.112+lift,z),fw=V(Math.sin(out*D),0,Math.cos(out*D)),o=this.two(S+'UpLeg',S+'Leg',p[S+'UpLeg'],k,B[S+'Leg'].p.length(),B[n].p.length(),fw.clone().multiplyScalar(1).add(V(s*.25,0,0)),V(0,0,-1),q.Hips);q[S+'UpLeg'].copy(o.qA);q[S+'Leg'].copy(o.qF);p[S+'Leg'].copy(o.e);p[n].copy(o.e).addScaledVector(o.fa,B[n].p.length());q[n].copy(turn).multiply(this.about(V(1),toe*D)).multiply(B[n].q);const t_=S+'ToeBase';this.joint(t_);q[t_].copy(turn).multiply(this.about(V(1),Math.min(0,toe)*D)).multiply(B[t_].q);feet.push({miss:o.miss,at:k,lift})}
  this.F=F;this.b=b;return{F,b,R,L,low,feet,W:this.W}}
 // the turns, each against the bone it hangs on. w: how much of it, legs: how much of it on his legs
 write(b,legs=1){const hip=b.Hips,H=this.p.Hips.clone();H.y+=SINK;hip.position.copy(H);hip.quaternion.copy(this.q.Hips);for(const n of ['Spine','Spine1','Spine2','Neck','Head','LeftShoulder','LeftArm','LeftForeArm','LeftHand','RightShoulder','RightArm','RightForeArm','RightHand','LeftUpLeg','LeftLeg','LeftFoot','LeftToeBase','RightUpLeg','RightLeg','RightFoot','RightToeBase']){const u=this.B[n].up,l=(this.q[u]?this.q[u].clone().invert():this.Qn()).multiply(this.q[n]);b[n].quaternion.slerp(l,/Leg|Foot|Toe/.test(n)?legs:1)}}
}
