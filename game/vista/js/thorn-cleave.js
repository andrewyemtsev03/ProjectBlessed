// WebGPU fights only. The first part of a left swing is common to a tap and a hold.
// Count time on the swing itself, so a click buffered behind another attack cannot charge for free.
import * as THREE from 'three';
const {Quaternion,Vector3}=THREE;

const BRACE=.18, BEAT=.60, GROW=[0,.50,1.10,1.75], READY=3*BEAT, TOP=.30, CONTACT=.55, CLIP='thorn_cleave';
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

// Author a low, rear-weighted stance against the same two ankle positions.
// Only the private cleave tracks change. The ordinary terrain and grip solvers
// still get the last word on where his boots and wrists actually land.
function brace(h,tracks){
 const saved=h.keep();
 h.pose(CLIP,.16,1);h.set();h.root.updateMatrixWorld(true);
 const feet=h.feet.map(f=>new Vector3().setFromMatrixPosition(f.ankle.matrixWorld));
 const hips=h.b.Hips;
 hips.position.add(new Vector3(-.055,-.108,-.055));
 hips.updateWorldMatrix(false,true);
 h.feet.forEach((f,i)=>h.leg(f,feet[i]));
 for(const b of [h.b.Spine,h.b.Spine1,h.b.Spine2]){
  b.rotateX(.075);b.rotateY(-.074);b.rotateZ(.047);
 }
 h.b.Neck.rotateX(-.11);
 const stance=tracks.filter(t=>/^(Hips|Spine[12]?|Neck|(Left|Right)(UpLeg|Leg|Foot))$/.test(t.n))
  .map(t=>({to:(t.rot?t.b.quaternion:t.b.position).clone(),base:t.v.slice(),track:t}));
 h.blend(saved,0);h.set();h.root.updateMatrixWorld(true);
 return stance;
}

// The knees catch each increase in mass a little after the iron surges.
// Keep the movement on the hold clock so early releases don't race through
// unused beats. A long hold eases into a breathing effort, without pulsing.
function pressure(age){
 const catchAt=(t,fall,rise)=>smooth(t-fall,t,age)*(1-smooth(t,t+rise,age));
 const strain=Math.max(0,age-READY);
 return .83*catchAt(.34,.21,.24)+.70*catchAt(BEAT+.07,.14,.39)
  +.88*catchAt(2*BEAT+.07,.15,.41)+.93*catchAt(READY+.08,.15,.35)
  +smooth(.12,.46,strain)*(.33+.13*Math.sin(3.7*strain)+.06*Math.sin(6.1*strain));
}

// Keep the original bury's grip, ground contact and extraction. Replace its jump with
// a transfer between planted stances. The hero's two-hand solver takes the iron's
// track relative to the pelvis and places both wrists, even during a blend.
function cleaveClip(h){
 const src=h.film.thorn_bury,d=h.data.clips.thorn_bury;
 const first=Math.round(.325/src.len*(src.F-1)),last=Math.round(.57/src.len*(src.F-1));
 const T=src.T.map(track=>{
  if(/^(Spine[12]?|Neck)$/.test(track.n))return {...track,v:track.v.slice()};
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
 // The blade's posed tip drives the burst, including releases before beat one.
 const events=d.events.filter(e=>e.name!=='buries').map(e=>['strike_hits','impact'].includes(e.name)?{...e,t:CONTACT}:e).sort((a,b)=>a.t-b.t);
 const plant={l:[[0,.35],...d.plant.l.slice(1)],r:[[0,.48],...d.plant.r.slice(1)]};
 h.data={...h.data,clips:{...h.data.clips,[CLIP]:{...d,timing,events,plant,surge:[.085,CONTACT],flare:0}}};
 const {F,len,v}=h.track(CLIP),stance=brace(h,T),loaded=v.slice();
 for(let i=0;i<F;i++){
  const t=i*len/(F-1);
  if(t>=.51)break;
  // Draw the point from behind the shoulder up to a high, slightly canted
  // guard. Pull it further back on release before throwing it over the crown.
  const rise=smooth(.045,.285,t),draw=smooth(.305,.397,t),k=1-smooth(.397,.51,t);
  const pose=load=>{
   const angle=.51+.49*rise-.53*draw-.21*load;
   const yaw=(.54-.12*rise+.15*load)*(1-smooth(.32,.47,t));
   const s=Math.sin(angle),c=Math.cos(angle),x=Math.sin(yaw),z=Math.cos(yaw);
   return [-.32+.24*rise-.09*load,.61+.31*rise-.115*load,.08+.16*rise-.13*draw,-x*s,-c,-z*s,-x*c,s,-z*c];
  };
  const high=pose(0),low=pose(1);
  for(let j=0;j<9;j++){
   const o=i*9+j;
   v[o]+=(high[j]-v[o])*k;
   loaded[o]=(low[j]-high[j])*k;
  }
 }
 const rest=v.slice(),q=new Quaternion(),p=new Vector3(),count=Math.ceil(.40*(F-1)/len);
 h.film[CLIP].load=amount=>{
  for(const {base,to,track} of stance){
   for(let i=0;i<count;i++){
    if(track.rot)q.fromArray(base,4*i).slerp(to,amount).toArray(track.v,4*i);
    else p.fromArray(base,3*i).lerp(to,amount).toArray(track.v,3*i);
   }
  }
  for(let i=0;i<count*9;i++)v[i]=rest[i]+amount*loaded[i];
 };
}

export class ThornCleave{
 constructor(A){
  this.A=A;A.hands.singleLeft='thornblade';
  this.fit();
  // A release outside play must never be taken as an order to strike on return.
  addEventListener('blur',()=>this.cancel(true));
  addEventListener('keydown',e=>{if(!e.repeat&&(e.code==='KeyP'||e.code==='KeyC'))this.cancel(true)});
 }
 // The blade's surfaces, once its model is there. Until then a charge has its
 // reach and force, with nothing to stretch or heat. It may come in mid-charge:
 // the next step grows the real iron.
 fit(){
  if(this.heat)return;
  const blade=[...this.A.items.values()].find(item=>item.userData.weapon?.name==='thornblade'&&item.children.length);
  if(!blade)return;
  this.grow(0);this.iron=null;
  this.heat=temper(blade);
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
  this.size=k;if(this.heat)this.heat.value=k/GROW[3];
 }
 // After the two-hand solver and the hero's display scale, before collision.
 posed(){
  const A=this.A,F=A.F,h=F.hero,n=A.hands.now;
  if(!this.size&&!n?.cleave)return;
  if(h.both?.userData.weapon?.name!=='thornblade'||F.state==='slash'&&!n?.cleave)return this.grow(0);
  if(!n?.cleave||F.state!=='slash'){
   // A cancelled stroke has no reach. Let the iron cool as the pose blends out.
   if(!this.size)return;
   this.cool??={from:this.size,t:0};
   this.cool.t+=F.raw;
   return this.grow(this.cool.from*(1-smooth(0,.12,this.cool.t)));
  }
  const {base}=h.both.userData.weapon,tip=h.at_tip_r.position.y,M=h.both.matrixWorld;
  const b=new Vector3(0,base,0).applyMatrix4(M),p=new Vector3(0,tip,0).applyMatrix4(M);
  if(n.bracing)return this.draw(n,b,p);
  const s=h.modelScale||1;
  for(const q of h.sweep)for(const v of [q.base,q.tip])v.sub(F.pos).multiplyScalar(s).add(F.pos);
  const last=h.sweep.at(-1);
  if(last){last.base.copy(b);last.tip.copy(p)}
  if(!n.grounded&&n.power>.1&&F.st>n.hit-.13)this.shed(n,h.sweep);
  if(F.did&&F.st<=n.cut+.03){
   const dx=p.x-F.pos.x,dz=p.z-F.pos.z,L=Math.hypot(dx,dz);
   // Bound the reach check and the follow-through by the actual point.
   // The ordinary sweep adds another radius of grace past the point.
   const marks=A.targets().filter(m=>Math.abs((m.x-F.pos.x)*dz-(m.z-F.pos.z)*dx)<L*(m.r+n.thick));
   n.limit=n.reach=L;
   for(const blow of A.hands.reached(F.pos,marks,Math.atan2(dx,dz)))A.land(blow);
   n.reach=0;
   if(!n.grounded){
    n.grounded=true;A.tell('buries',{p:p.toArray(),weapon:n.weapon});
    this.impact(p,n.power);
   }
  }
 }
 // Throw grit off the planted heel and draw loose cinders up the blade.
 // Launch with an inward velocity, then let the field's wind and gravity take over.
 draw(n,b,p){
  const F=this.A.F,g=F.fx.g,R=Math.random,k=n.charge,burst=n.flecks;
  const d=p.clone().sub(b).normalize(),x=Math.sin(F.turn),z=Math.cos(F.turn);
  n.grit=(n.grit||0)+F.raw*(26+155*k);
  const count=Math.floor(n.grit);
  n.grit-=count;
  for(let i=0;i<count+(burst?10+9*n.beat:0);i++){
   const kick=i>=count,side=R()<.5?-1:1,r=side*(.12+R()*(.35+.65*k)),speed=3+R()*(3+3*k);
   const at=b.clone().lerp(p,kick?.15+.85*R():R()*.72);
   const s=kick?side*(1+R()*3):-r*3,hot=R()<.32+.5*k;
   const vx=x*s+d.x*speed*.63,vz=z*s+d.z*speed*.63;
   g.bit(at.x+x*r,at.y-(kick?0:.32+1.12*R()),at.z+z*r,vx,d.y*speed+1.6,vz,
    .3+.37*R(),hot?.009+.012*R():.011+.023*R(),hot?1.3:2,.85+.9*k);
  }
  if(!burst)return;
  n.flecks=false;
  const heel=new Vector3().setFromMatrixPosition(F.hero.b.RightFoot.matrixWorld);
  for(let i=0;i<16+12*n.beat;i++){
   const lateral=(R()-.5)*5,back=R()*3;
   g.bit(heel.x,heel.y,heel.z,z*lateral-x*back,.6+R()*(1.8+2*k),-x*lateral-z*back,.4+R()*.35,.009+.019*R(),i%5?0:1.3,.55);
  }
  g.puff(heel.x,heel.y,heel.z,-x*2,1,-z*2,.55,.21+.11*k,.42);
 }
 // What an ordinary swing throws off: a few embers along the way of the thorns,
 // thrown on by the swing itself and burnt out as it ends.
 embers(n,b,t,k){
  const F=this.A.F,R=Math.random,w=this.wake;
  this.wake={n,t};
  if(w?.n!==n||F.stop>0||!(F.raw>0))return;
  const d=t.map((v,i)=>v-w.t[i]),l=Math.hypot(...d);
  if(l<.02||l>2.5)return;
  const speed=Math.min(6.5,l/F.raw*.42)/l;
  this.owed=Math.min(14,(this.owed||0)+l*13*k);
  while(this.owed>=1){
   this.owed--;
   const u=R(),q=.46+.50*R();
   const at=t.map((v,i)=>b[i]+(v-d[i]*u-b[i])*q),j=()=>(R()-.5)*1.7;
   F.fx.g.bit(at[0],at[1],at[2],d[0]*speed*q+j(),d[1]*speed*q+.5+j(),d[2]*speed*q+j(),
    .16+.28*R(),.008+.012*R()*R(),1.3,1.6+.8*R());
  }
 }
 // Flecks leave the outer edge tangentially. Space them along the solver's
 // actual arc so a faster downswing doesn't leave gaps in the spray.
 shed(n,sweep){
  const g=this.A.F.fx.g,R=Math.random;
  for(const {base,tip} of sweep){
   const prev=n.edge;n.edge=tip;
   if(!prev)continue;
   const v=tip.clone().sub(prev),length=v.length();
   v.setLength(4);
   const count=Math.floor(length*12*n.power+R());
   for(let i=0;i<count;i++){
    const q=prev.clone().lerp(tip,(i+R())/count).lerp(base,R()*.42);
    g.bit(q.x,q.y,q.z,v.x+(R()-.5)*4,v.y*.56+R()*2,v.z+(R()-.5)*4,.18+.22*R(),.007+.012*R(),1.3,1.4);
   }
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
   if(n.cleave){
    this.grow(n.growth*(1-smooth(n.hit+.13,n.frees,F.st))+n.unearned*(1-smooth(0,.08,F.st)));
    if(n.load){
     const k=1-smooth(0,.10,F.st);
     h.film[CLIP].load(n.load*k);
     if(!k)n.load=0;
    }
   }
   return;
  }
  if(H.two!=='thornblade'||h.giant||!F.input.live||F.rig.mode!=='game'||h.act?.name!==(n.lifting?CLIP:n.clip))return this.cancel();
  const down=l.down&&l.at===n.press&&!l.joined,t=F.st,rate=n.coldRate??1;
  if(down)n.age+=dt*rate;
  if(!n.cleave){
   if(!down){
    if(n.lifting){h.play(n.clip,{fade:.12,loop:false,speed:rate});h.act.t=t*rate}
    n.bracing=false;
    const from=t-dt;
    n.advance=u=>1-(1-Math.min(1,(u-from)/(n.step-from)))**2;
    return;
   }
   // Take up the weight as the two-button window closes. A tap during
   // this transition rejoins its own swing at the original time.
   if(!n.lifting&&n.age>=H.kit.rhythm.together){
    if(!h.film[CLIP])cleaveClip(h);
    h.film[CLIP].load(0);
    h.play(CLIP,{fade:.16,loop:false,speed:.5*rate});n.lifting=true;
   }
   if(n.age+1e-6<BRACE)return;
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
   // Damage grows throughout the hold. Only completed beats earn extra reach.
   const beat=Math.min(3,Math.floor((age+1e-6)/BEAT));
   if(beat>n.beat){
    n.beat=beat;n.flecks=true;
    F.snd.play('clink',{g:.40+.06*beat,r:.94-.10*beat,w:.04});
   }
   const k=smooth(BEAT-.06,BEAT,age-beat*BEAT);
   this.grow(beat===3?GROW[3]:GROW[beat]+(GROW[beat+1]-GROW[beat])*k);
   n.ready=beat===3;
   n.charge=n.ready?1:Math.max(0,(age-BRACE)/(READY-BRACE));
   n.load=pressure(age);
   h.film[CLIP].load(n.load);
   const target=.04+(TOP-.04)*n.charge;
   a.speed=(target-a.t)/dt;
   return;
  }
  const full=!!n.ready,from=a.t,T=h.data.clips[CLIP].timing,power=n.charge;
  n.growth=GROW[n.beat];n.limit=0;
  n.unearned=(this.size||0)-n.growth;
  Object.assign(n,{bracing:false,charge:0,power,charged:full,how:full?'charged':'early',dir:0,
   wind:T.wind-from,hit:T.hit-from-1e-6,cut:T.cut-from,buries:T.buries-from,frees:T.frees-from,
   dodge:T.dodge-from,move:T.move-from,again:T.chain-from,flow:T.chain-from,end:T.end-from,
   reach:n.growth?0:2.68,arc:.48,damage:[64+124*power,82+144*power],weight:2+3.2*power,stop:.13+.06*power,
   advance:u=>smooth(.33,.53,from+u*rate)});
  if(rate!==1)for(const key of ['wind','hit','cut','buries','frees','dodge','move','again','flow','end'])n[key]/=rate;
  a.speed=rate;F.st=dt;F.face=F.turn;F.lunge=.68;
  for(const m of A.targets()){
   const x=m.x-p.x,z=m.z-p.z;
   if(Math.abs(turn(Math.atan2(x,z)-F.turn))<.75)F.lunge=Math.min(F.lunge,Math.max(0,Math.hypot(x,z)-m.r-.95));
  }
  F.note('cleave',{full,held:n.age,power});A.tell('cleave',n);
 }
 impact(tip,power){
  const A=this.A,F=A.F,g=F.fx.g,p=F.pos,dx=tip.x-p.x,dz=tip.z-p.z,L=Math.hypot(dx,dz);
  if(L<.1)return;
  // Two banks of chips fly away from the actual incision, with the largest
  // clods near the tip. Leave a narrow furrow only where there is ground.
  const x=dx/L,z=dz/L,R=Math.random;
  let met=false;
  const cuts=Math.ceil(L/(.21-.075*power)),force=.51+.69*power;
  for(let i=0;i<=cuts;i++){
   const u=i/cuts,d=.56+(L-.56)*u,X=p.x+x*d,Z=p.z+z*d,Y=F.arena.y(X,Z);
   if(Y===null||Math.abs(Y-p.y)>.75)continue;
   met=true;F.world.trail?.press(X,Z,(.12+.18*u)*force,.96);
   for(const side of [-1,1]){
    const v=side*(.9+R()*2.6)*force,carry=force*(.7+u*u*3.5);
    g.puff(X,Y+.06,Z,z*v+x*carry,(.6+R()*2.2)*force,-x*v+z*carry,.36+R()*.37,(.16+R()*.22)*force,.42);
    for(let j=0;j<3+5*power;j++){
     const lateral=v*(.55+R()*1.4),along=carry*(.35+R()*1.5),heavy=j===0,hot=!heavy&&R()<power*.32;
     const vy=(1.6+R()*(2.3+u*3.4))*force;
     g.bit(X+z*side*.045,Y+.06,Z-x*side*.045,z*lateral+x*along,vy,-x*lateral+z*along,
      hot?.26+R()*.4:.49+R()*.61,(heavy?.034+R()*.055:.006+R()*.013)*force,heavy?2:hot?1.3:0,hot?1.45:1);
    }
   }
  }
  if(!met)return;
  F.fx.jolt(x,z,12*force);F.fx.cam.shake=Math.max(.64*force,F.fx.cam.shake);
  if(!A.hands.now.struck.size)F.stop=Math.max(F.stop,.035+.04*power);
  A.sunk=true;F.snd.play('thornbury',{w:.1,r:1-.2*power,g:.76+.34*power});
 }
}
