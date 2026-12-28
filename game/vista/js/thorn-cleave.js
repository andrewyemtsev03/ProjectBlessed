// WebGPU fights only. The first part of a left swing is common to a tap and a hold.
// Count time on the swing itself, so a click buffered behind another attack cannot charge for free.
import * as THREE from 'three';
const {Quaternion,Vector3}=THREE;

const BRACE=.18, BEAT=.25, GROW=[0,.50,1.10,1.75], READY=3*BEAT, TOP=.30, CONTACT=.55, CLIP='thorn_cleave';
const smooth=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
const turn=a=>Math.atan2(Math.sin(a),Math.cos(a));

// Heat follows the bevels into the flats. Keep the pitted iron and its
// normal map underneath, and sample the grain in resting blade coordinates.
function temper(item){
 const {uniform,vec3,dot,smoothstep,mix,abs}=THREE.TSL;
 const heat=uniform(0);
 item.traverse(m=>{
  const mat=m.material;
  if(!m.isMesh||!mat.userData.o.edge)return;
  mat.again({paint:({em,al,N,Vw,PN,n3,ao,sat})=>{
   const y=PN.y.sub(item.userData.weapon.base),p=vec3(PN.x,y,PN.z).div(heat.mul(GROW[3]).add(1)).toVar();
   const grain=n3(p.mul(13)).r.toVar(),edge=abs(dot(N,Vw)).oneMinus();
   const bevel=edge.mul(.65).add(grain.mul(.42)).add(sat(al.r.mul(5)).mul(.35)).toVar();
   const cover=smoothstep(.46,.79,bevel.add(heat.sqrt().mul(.33))).mul(smoothstep(.14,.26,PN.y));
   const forge=ao.mul(.85).add(.15).mul(grain).mul(sat(al.r.mul(7)).mul(.83).add(.17));
   const relief=smoothstep(.15,.65,bevel).mul(.90).add(.22);
   const red=mix(vec3(.96,.001,.028),vec3(1,.003,.001),heat);
   const strength=heat.mul(heat.oneMinus().pow(2).mul(5).add(3.4));
   em.addAssign(red.mul(cover).mul(forge).mul(relief).mul(strength));
  }});
 });
 return heat;
}

// The pommel, grip and blade share meshes. Give only this weapon its own
// positions. Stretch the iron and its inlay together above the guard, keeping
// the artist's normals, UVs and both hand sockets. Local +Y runs up the blade.
function iron(item){
 const {base,tip}=item.userData.weapon,parts=[];
 item.traverse(m=>{
  if(!m.isMesh)return;
  const src=m.geometry,p=src.attributes.position;
  if(src.boundingBox?.max.y<=base)return;
  const geometry=src.clone(),pos=geometry.attributes.position,delta=new Float32Array(p.array.length);
  for(let i=0;i<p.count;i++){
   const y=p.getY(i),w=smooth(.12,base,y);
   delta[i*3]=p.getX(i)*w;
   delta[i*3+1]=Math.max(0,y-base);
   delta[i*3+2]=p.getZ(i)*w;
  }
  m.geometry=geometry;
  parts.push({pos,rest:p.array,delta});
 });
 return {item,base,tip,parts};
}

// Keep the original bury's grip, ground contact and extraction. Replace its jump with
// a transfer between planted stances. The hero's two-hand solver takes the iron's
// track relative to the pelvis and places both wrists, even during a blend.
function cleaveClip(h){
 const src=h.film.thorn_bury,d=h.data.clips.thorn_bury;
 const first=Math.round(.325/src.len*(src.F-1)),last=Math.round(.57/src.len*(src.F-1));
 const T=src.T.map(track=>{
  if(!/^(Hips|(Left|Right)(UpLeg|Leg|Foot|ToeBase))$/.test(track.n))return track;
  const {v,rot}=track,out=v.slice(),a=new Quaternion(),b=new Quaternion();
  for(let i=first+1;i<last;i++){
   const u=(i-first)/(last-first),k=smooth(.29,1,u);
   if(rot)a.fromArray(v,4*first).slerp(b.fromArray(v,4*last),k).toArray(out,4*i);
   else{
    for(let j=0;j<3;j++)out[i*3+j]=v[first*3+j]*(1-k)+v[last*3+j]*k;
    out[i*3+1]+=.09*Math.sin(Math.PI*u);
   }
  }
  return {...track,v:out};
 });
 h.film[CLIP]={...src,T};
 // Contact, the ground burst and hit-stop must all fall on the same frame.
 const timing={...d.timing,hit:CONTACT,buries:CONTACT};
 const events=d.events.map(e=>['strike_hits','impact','buries'].includes(e.name)?{...e,t:CONTACT}:e).sort((a,b)=>a.t-b.t);
 const plant={l:[[0,.35],...d.plant.l.slice(1)],r:[[0,.48],...d.plant.r.slice(1)]};
 h.data={...h.data,clips:{...h.data.clips,[CLIP]:{...d,timing,events,plant,surge:[.085,CONTACT],flare:0}}};
 const {F,len,v}=h.track(CLIP);
 for(let i=0;i<F;i++){
  const t=i*len/(F-1);
  if(t>=.51)break;
  // Draw the point from behind the shoulder up to a high, slightly canted
  // guard. Pull it further back on release before throwing it over the crown.
  const rise=smooth(.035,.29,t),k=1-smooth(.38,.51,t),angle=.68+.28*rise-.41*smooth(.305,.405,t);
  const yaw=.42*(1-smooth(.32,.48,t)),s=Math.sin(angle),c=Math.cos(angle),x=Math.sin(yaw),z=Math.cos(yaw);
  const load=.055*Math.sin(Math.PI*smooth(.036,.107,t))+.045*Math.sin(Math.PI*smooth(.168,.24,t));
  const pose=[-.25+.17*rise,.77+.14*rise-load,.16+.08*rise,-x*s,-c,-z*s,-x*c,s,-z*c];
  for(let j=0;j<9;j++)v[i*9+j]+=(pose[j]-v[i*9+j])*k;
 }
}

export class ThornCleave{
 constructor(A){
  this.A=A;A.hands.singleLeft='thornblade';
  const blade=[...A.items.values()].find(item=>item.userData.weapon?.name==='thornblade');
  if(!blade)return;
  this.heat=temper(blade);
  // A release outside play must never be taken as an order to strike on return.
  addEventListener('blur',()=>this.cancel(true));
  addEventListener('keydown',e=>{if(!e.repeat&&(e.code==='KeyP'||e.code==='KeyC'))this.cancel(true)});
 }
 cancel(interrupt=false){
  const A=this.A,F=A.F,n=A.hands.now;
  if(A.hands.two!=='thornblade')this.grow(0);
  if(!n?.bracing&&!(interrupt&&n?.cleave&&!F.did))return;
  A.hands.drop();A.hands.now=null;
  if(F.state==='slash'&&F.sw===n){F.state='free';F.lunge=0;F.quiet(.16)}
 }
 grow(k){
  if(k===(this.size||0))return;
  const h=this.A.F.hero;
  if(k&&this.iron?.item!==h.both)this.iron=iron(h.both);
  const {item,base,tip,parts}=this.iron;
  for(const {pos,rest,delta} of parts){
   const a=pos.array;
   for(let i=0;i<a.length;i++)a[i]=rest[i]+k*delta[i];
   pos.needsUpdate=true;
  }
  // The solver uses the unscaled tip to clear the ground and bury the point.
  if(h.both===item)h.at_tip_r.position.y=tip+(tip-base)*k;
  this.size=k;this.heat.value=k/GROW[3];
 }
 // After the two-hand solver and the hero's display scale, before collision.
 posed(){
  if(!this.size)return;
  const A=this.A,F=A.F,h=F.hero,n=A.hands.now;
  if(h.both!==this.iron.item||F.state==='slash'&&!n?.cleave)return this.grow(0);
  if(!n?.cleave||F.state!=='slash'){
   // A cancelled stroke has no reach. Let the iron cool as the pose blends out.
   this.cool??={from:this.size,t:0};
   this.cool.t+=F.raw;
   return this.grow(this.cool.from*(1-smooth(0,.12,this.cool.t)));
  }
  if(n.bracing&&!n.flecks)return;
  const {item,base}=this.iron,tip=h.at_tip_r.position.y,M=item.matrixWorld;
  const b=new Vector3(0,base,0).applyMatrix4(M),p=new Vector3(0,tip,0).applyMatrix4(M);
  if(n.flecks){
   const R=Math.random;
   for(let i=0;i<10+5*n.beat;i++){
    const q=b.clone().lerp(p,.2+.8*R());
    F.fx.g.bit(q.x,q.y,q.z,(R()-.5)*4,R()*2.1-.7,(R()-.5)*4,.27+.38*R(),.015+.022*R(),2,1);
   }
   n.flecks=false;
  }
  if(n.bracing)return;
  const s=h.modelScale||1;
  for(const q of h.sweep)for(const v of [q.base,q.tip])v.sub(F.pos).multiplyScalar(s).add(F.pos);
  const last=h.sweep.at(-1);
  if(last){last.base.copy(b);last.tip.copy(p)}
  if(F.did&&F.st<=n.cut+.03){
   const dx=p.x-F.pos.x,dz=p.z-F.pos.z,L=Math.hypot(dx,dz);
   // Bound the reach check and the follow-through by the actual point.
   // The ordinary sweep adds another radius of grace past the point.
   const marks=A.targets().filter(m=>Math.abs((m.x-F.pos.x)*dz-(m.z-F.pos.z)*dx)<L*(m.r+n.thick));
   n.limit=n.reach=L;
   for(const blow of A.hands.reached(F.pos,marks,Math.atan2(dx,dz)))A.land(blow);
   n.reach=0;
   if(!n.grounded){n.grounded=true;this.impact(p.toArray())}
  }
 }
 step(dt,start){
  const A=this.A,H=A.hands,F=A.F,h=F.hero,n=H.now,l=H.l;
  if(!n||F.state!=='slash'||F.sw!==n)return;
  if(start&&n.hand==='l'&&n.weapon==='thornblade'&&!n.pair&&!h.giant&&l.down&&l.at===n.press&&!l.joined){
   this.cool=null;
   n.bracing=true;n.age=0;n.beat=0;
   // Leave the feet under him until he chooses. A tap still hits on its original frame.
   n.advance=()=>0;
  }
  if(!n.bracing){
   if(n.cleave)this.grow(n.growth*(1-smooth(n.hit+.13,n.frees,F.st))+n.unearned*(1-smooth(0,.08,F.st)));
   return;
  }
  if(H.two!=='thornblade'||h.giant||!F.input.live||F.rig.mode!=='game'||h.act?.name!==(n.lifting?CLIP:n.clip))return this.cancel();
  const down=l.down&&l.at===n.press&&!l.joined,t=F.st;
  if(down)n.age+=dt;
  if(!n.cleave){
   if(!down){
    if(n.lifting){h.play(n.clip,{fade:.12,loop:false});h.act.t=t}
    n.bracing=false;
    const from=t-dt;
    n.advance=u=>1-(1-Math.min(1,(u-from)/(n.step-from)))**2;
    return;
   }
   // Take up the weight as the two-button window closes. A tap during
   // this transition rejoins its own swing at the original time.
   if(!n.lifting&&n.age>=H.kit.rhythm.together){
    if(!h.film[CLIP])cleaveClip(h);
    h.play(CLIP,{fade:.16,loop:false,speed:.5});n.lifting=true;
   }
   if(n.age<BRACE)return;
   Object.assign(n,{clip:CLIP,cleave:true,hit:Infinity,cut:0,move:Infinity,again:Infinity,flow:Infinity,end:Infinity,dodge:0});
   F.lastClip=CLIP;F.lunge=0;
   H.l.mem=H.r.mem=0;
  }
  const a=h.act,p=F.pos;
  if(down){
   // He can track the cursor with his feet planted, then commits to this direction.
   const dx=F.aim.x-p.x,dz=F.aim.z-p.z,delta=turn(Math.atan2(dx,dz)-F.turn);
   if(F.input.seen&&Math.hypot(dx,dz)>.25)F.turn+=Math.max(-dt*3,Math.min(dt*3,delta));
   F.face=F.turn;
   const age=n.age;
   // Each short surge lands on the quarter second. Between them the
   // silhouette stays still, including an indefinite hold after beat three.
   const beat=Math.min(3,Math.floor((age+1e-6)/BEAT));
   if(beat>n.beat){
    n.beat=beat;n.flecks=true;
    F.snd.play('clink',{g:.40+.06*beat,r:.94-.10*beat,w:.04});
   }
   const k=smooth(BEAT-.06,BEAT,age-beat*BEAT);
   this.grow(beat===3?GROW[3]:GROW[beat]+(GROW[beat+1]-GROW[beat])*k);
   n.charge=Math.min(1,(age-BRACE+1e-6)/(READY-BRACE));
   n.ready=beat===3;
   const target=.04+(TOP-.04)*n.charge+(n.ready?.011*Math.sin((age-READY)*4.8):0);
   a.speed=(target-a.t)/dt;
   return;
  }
  const full=!!n.ready,from=a.t,T=h.data.clips[CLIP].timing;
  n.growth=GROW[n.beat];n.limit=0;
  n.unearned=(this.size||0)-n.growth;
  Object.assign(n,{bracing:false,charge:0,charged:full,how:full?'charged':'early',dir:0,
   wind:T.wind-from,hit:T.hit-from-1e-6,cut:T.cut-from,buries:T.buries-from,frees:T.frees-from,
   dodge:T.dodge-from,move:T.move-from,again:T.chain-from,flow:T.chain-from,end:T.end-from,
   reach:n.growth?0:2.68,arc:.48,damage:full?[188,226]:[64,82],weight:full?5.2:2,stop:full?.19:.13,
   advance:u=>smooth(.33,.53,from+u)});
  a.speed=1;F.st=dt;F.face=F.turn;F.lunge=.68;
  for(const m of A.targets()){
   const x=m.x-p.x,z=m.z-p.z;
   if(Math.abs(turn(Math.atan2(x,z)-F.turn))<.75)F.lunge=Math.min(F.lunge,Math.max(0,Math.hypot(x,z)-m.r-.95));
  }
  F.note('cleave',{full,held:t});A.tell('cleave',n);
 }
 impact(tip){
  const A=this.A,F=A.F,g=F.fx.g,p=F.pos,dx=tip[0]-p.x,dz=tip[2]-p.z,L=Math.hypot(dx,dz);
  if(L<.1)return;
  // Two banks of chips fly away from the actual incision, with the largest
  // clods near the tip. Leave a narrow furrow only where there is ground.
  const x=dx/L,z=dz/L,R=Math.random;
  let met=false;
  const cuts=Math.ceil(L/.145);
  for(let i=0;i<=cuts;i++){
   const u=i/cuts,d=.56+(L-.56)*u,X=p.x+x*d,Z=p.z+z*d,Y=F.arena.y(X,Z);
   if(Y===null||Math.abs(Y-p.y)>.75)continue;
   met=true;F.world.trail?.press(X,Z,.13+.12*u,.96);
   for(const side of [-1,1]){
    const v=side*(.65+R()*2.4);
    g.puff(X,Y+.06,Z,z*v+x*.55,.85+R()*2.25,-x*v+z*.55,.42+R()*.48,.16+R()*.23,.48);
    for(let j=0;j<6;j++){
     const lateral=v*(.55+R()*1.4),along=R()*2-.28,heavy=j===0;
     g.bit(X+z*side*.045,Y+.05,Z-x*side*.045,z*lateral+x*along,1.5+R()*(2.5+u*3.8),-x*lateral+z*along,.48+R()*.63,heavy?.035+R()*.059:.006+R()*.014,heavy?2:0,1.1);
    }
   }
  }
  if(!met)return;
  F.fx.jolt(x,z,12);F.fx.cam.shake=Math.max(.64,F.fx.cam.shake);
  if(!A.hands.now.struck.size)F.stop=Math.max(F.stop,.065);
  A.sunk=true;F.snd.play('thornbury',{w:.1,r:.8,g:1.1});
 }
}
