// WHO MOVES IN THE WATER of the Lost Shore stirs it. Small waves run out from him in a square of 32 metres that goes along with the hero: before a swimmer the water humps up, behind him it closes, and one who is faster than the waves draws a V behind him. Who stands still makes none.
// NOBODY HAS TO CALL ANYTHING: whoever is told to the light of the place (world.own.known(root), as every body is) is followed from then on by the joints in KEEL, the hero by his feet. Besides, on world.own.sea.wake:
//   drop(x,z,r,k,f)     something falls in: r how wide, k how many metres it presses the water down, f froth (a man .4,.08,.6; a stalker that comes down on its side 1.0,.16,1)
//   hump(x,z,r,v,dt)    the water swells up there, v metres a second, called every picture for as long as it is to stand: before a surge .8,.5
//   froth(x,z,r,f)      only froth
// wgsl/shore-stir.wgsl pushes the water, shore-wake.wgsl moves it on, shore-lean.wgsl tells how steep it is, shore-sea.wgsl draws it.
export const FILES=['shore-wake-at','shore-stir','shore-wake','shore-lean'];
const N=512,SIDE=32,CELL=SIDE/N,STEP=1/60,SPEED=1.55,MAX=72,Z=20,HF='rgba16float',LIFT=.38,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
// Which joints of a body part the water, from one to the next, and how thick it is there (metres to either side). A kind that is not here is followed by its feet
export const KEEL={stalker:[[['Head',.16],['Neck2',.20],['Neck',.30],['Spine3',.46],['Spine1',.52],['Hips',.50],['Tail2',.36],['Tail4',.24],['Tail6',.15],['Tail8',.09]]]};
const FEET=[['LeftFoot','LeftToeBase'],['RightFoot','RightToeBase'],['LeftHand'],['RightHand']],SOLE={tyrant:.42,clubtail:.38,stalker:.16,flyer:.12,runner:.12};
export class Wake{
 constructor(w){this.w=w;const g=this.g=w.g,r=w.place.maps.rect;this.H=[0,1].map(i=>g.tex('small waves '+i,N,N,HF,{draw:true}));this.S=g.tex('small waves, how steep',N,N,HF);this.I=[0,1].map(()=>new Int32Array(12));this.A=[0,1].map(i=>g.buf('small waves',48,GPUBufferUsage.UNIFORM));for(const I of this.I)new Float32Array(I.buffer).set([CELL,(SPEED*STEP/CELL)**2,1,0,r[0],r[1],1/(r[2]+.2),1/(r[3]+.2)],4);
  this.b=new Float32Array(MAX*Z*3);this.B=g.storage('pushes',this.b);this.stir=g.draw('water stirred',['shore-stir'],{targets:[HF],blend:'add'});this.k=g.kernel('small waves',['shore-wake']);this.s=g.kernel('small waves, steep',['shore-lean']);this.land=g.of(w.place.maps.land);
  this.who=[];this.once=[];this.acc=0;this.dt=0;this.still=9;this.o=null;/* for the sea: the middle of the square, 1 / side, half its side (0: there are no waves) */this.at=[0,0,1/SIDE,0]}
 // called by gpu/shore.js for every body that comes into the place
 joins(root){root.traverse(o=>{if(!o.isGroup&&o!==root||this.who.some(q=>q.o===o))return;const b=n=>o.getObjectByName(n),hips=b('Hips');if(!hips||!KEEL[o.name]&&!SOLE[o.name])return;const L=[];for(const c of KEEL[o.name]||[])L.push(c.map(([n,r])=>({j:b(n),r})).filter(q=>q.j));const s=SOLE[o.name];if(s)for(const c of FEET){const q=c.map(n=>({j:b(n),r:s})).filter(q=>q.j);if(q.length)L.push(q)}this.who.push({o,hips,L:L.filter(c=>c.length)})})}
 drop(x,z,r=.4,k=.08,f=.5){if(this.once.length<24)this.once.push([x,z,Math.max(r,.12),k,f,1])}
 hump(x,z,r,v,dt=1/60){if(this.once.length<24)this.once.push([x,z,r,v*dt,0,0])}
 froth(x,z,r,f=.5){this.drop(x,z,r,0,f)}
 step(dt){this.dt+=dt}
 /* where a joint is, how wide it lies in the water and how high it lifts it */spot(q){const e=q.j.matrixWorld.elements,x=e[12],y=e[13],z=e[14],G=this.w.place.land,top=Math.max(G.pick('L',x,z),0);let r=q.r,k=0;if(top-G.pick('H',x,z)>.03){const under=top-y+r;if(under>0){k=LIFT*Math.min(under,2*r,.55)*Math.exp(-Math.max(0,top-y-r)/.35);if(y>top)r=Math.sqrt(Math.max(0,r*r-(y-top)**2))}}return[x,z,Math.max(r,.13),k]}
 /* everybody who is in the square, part by part: [end, end, how fast, what it keeps in mind] */parts(cx,cz,dt){const L=[],add=(c,v)=>{let last=null;for(const q of c){const p=this.spot(q),o=q.was;/* going down slowly it makes no froth, breaking out or falling in it does */const up=o&&dt>0?(q.j.matrixWorld.elements[13]-q.y)/dt:0;q.y=q.j.matrixWorld.elements[13];q.v=o&&dt>0?Math.hypot(p[0]-o[0],p[1]-o[1])/dt+Math.max(0,up-1.1,-up-2.2):0;q.from=o&&q.v<30?o:p;q.was=p;if(last&&(p[3]>0||q.from[3]>0||last.was[3]>0||last.from[3]>0))L.push([last.was,q.was,last.from,q.from,Math.max(last.v,q.v)*(p[3]>0||last.was[3]>0?1:0)]);last=q}if(c.length===1&&(last.was[3]>0||last.from[3]>0))L.push([last.was,last.was,last.from,last.from,last.v])};
  const s=this.w.subject;if(s?.feet){this.me??=s.feet.map(f=>[{j:f.ankle,r:.15},{j:f.toe,r:.15}].filter(q=>q.j));for(const c of this.me)add(c)}this.who=this.who.filter(q=>q.o.parent);for(const q of this.who){const e=q.hips.matrixWorld.elements,near=q.o.visible&&Math.abs(e[12]-cx)<SIDE/2+4&&Math.abs(e[14]-cz)<SIDE/2+4;if(near)for(const c of q.L)add(c);else for(const c of q.L)for(const j of c)j.was=null}return L}
 // once in every picture, before the ground is drawn. It rests when nobody has touched the water for a while
 run(e){const g=this.g,Q=g.d.queue,p=this.w.subject?.p;this.acc=Math.min(this.acc+this.dt,STEP*3);const dt=this.dt;this.dt=0;const n=Math.floor(this.acc/STEP+1e-6);this.acc-=n*STEP;if(!p)return;const [,B]=this.I;
  if(n){/* the camera looks from behind him: more of what it sees lies ahead */const cx=p.x+4,cz=p.z-4,o=[Math.round(cx/CELL)-N/2,Math.round(cz/CELL)-N/2],L=this.parts(cx,cz,dt),once=this.once.splice(0);this.still=L.some(q=>q[4]>.02||Math.abs(q[0][3]-q[2][3])>1e-4)||once.length?0:this.still+dt;
   if(this.still>6){this.o=null;this.at[3]=0;return}const was=this.o||[1e6,1e6];this.o=o;this.at.splice(0,4,(o[0]+N/2)*CELL,(o[1]+N/2)*CELL,1/SIDE,SIDE/2-CELL);
   this.I[0].set([...o,...was]);B.set([...o,...o]);const b=this.b,m=Math.min(L.length,MAX-once.length),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);let c=0;const at=[];
   for(let i=0;i<n;i++){const c0=c,t0=i/n,t1=(i+1)/n;for(let j=0;j<m;j++){const [a,d,a0,d0,v]=L[j];b.set([...mix(a0,a,t1),...mix(d0,d,t1),...mix(a0,a,t0),...mix(d0,d,t0),1.9*cl((v-.8)/2.4),0,0,0],Z*c++)}if(!i)for(const [x,z,r,k,f,drop] of once){b.set(drop?[x,z,r,k,0,0,0,0,0,0,0,0,0,0,0,0,f,1,0,0]:[x,z,r,k,x,z,r,k,x,z,r,0,x,z,r,0,0,0,0,0],Z*c++)}at.push([c0,c-c0])}
   if(c)Q.writeBuffer(this.B,0,b,0,c*Z);for(const i of [0,1]){new Float32Array(this.I[i].buffer)[6]=i?this.acc/STEP:1;Q.writeBuffer(this.A[i],0,this.I[i])}
   at.forEach(([c0,k],i)=>{if(k){const s=g.pass(e,'water stirred',[this.H[0]]);this.stir.use(s,{A:this.A[1],B:this.B});s.draw(6,k*4,0,c0*4);s.end()}this.k.run(e,{A:this.A[i?1:0],tH:this.H[0],tLand:this.land,oH:this.H[1]},N/8,N/8);this.H.reverse()})}
  else{if(!this.o)return;new Float32Array(B.buffer)[6]=this.acc/STEP;Q.writeBuffer(this.A[1],0,B)}
  this.s.run(e,{A:this.A[1],tH:this.H[0],oS:this.S},N/8,N/8)}
}
