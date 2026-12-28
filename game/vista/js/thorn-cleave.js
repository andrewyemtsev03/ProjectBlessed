// WebGPU fights only. The first part of a left swing is common to a tap and a hold.
// Count time on the swing itself, so a click buffered behind another attack cannot charge for free.
import {Quaternion} from 'three';

const BRACE=.18, READY=.80, TOP=.30, CONTACT=.55, CLIP='thorn_cleave';
const smooth=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
const turn=a=>Math.atan2(Math.sin(a),Math.cos(a));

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
 h.data={...h.data,clips:{...h.data.clips,[CLIP]:{...d,timing,events,plant,flare:0}}};
 const {F,len,v}=h.track(CLIP);
 for(let i=0;i<F;i++){
  const t=i*len/(F-1);
  if(t>=.51)break;
  // Draw the point from behind the shoulder up to a high, slightly canted
  // guard. Pull it further back on release before throwing it over the crown.
  const rise=smooth(.035,.29,t),k=1-smooth(.38,.51,t),angle=.16+.94*rise-.55*smooth(.305,.405,t);
  const yaw=.42*(1-smooth(.32,.48,t)),s=Math.sin(angle),c=Math.cos(angle),x=Math.sin(yaw),z=Math.cos(yaw);
  const pose=[-.28+.20*rise,.63+.28*rise,.16+.08*rise,-x*s,-c,-z*s,-x*c,s,-z*c];
  for(let j=0;j<9;j++)v[i*9+j]+=(pose[j]-v[i*9+j])*k;
 }
}

export class ThornCleave{
 constructor(A){
  this.A=A;A.hands.singleLeft='thornblade';
  // A release outside play must never be taken as an order to strike on return.
  addEventListener('blur',()=>this.cancel(true));
  addEventListener('keydown',e=>{if(!e.repeat&&(e.code==='KeyP'||e.code==='KeyC'))this.cancel(true)});
 }
 cancel(interrupt=false){
  const A=this.A,F=A.F,n=A.hands.now;
  if(!n?.bracing&&!(interrupt&&n?.cleave&&!F.did))return;
  A.hands.drop();A.hands.now=null;
  if(F.state==='slash'&&F.sw===n){F.state='free';F.lunge=0;F.quiet(.16)}
 }
 step(dt,start){
  const A=this.A,H=A.hands,F=A.F,h=F.hero,n=H.now,l=H.l;
  if(!n||F.state!=='slash'||F.sw!==n)return;
  if(start&&n.hand==='l'&&n.weapon==='thornblade'&&!n.pair&&!h.giant&&l.down&&l.at===n.press&&!l.joined){
   n.bracing=true;
   // Leave the feet under him until he chooses. A tap still hits on its original frame.
   n.advance=()=>0;
  }
  if(!n.bracing)return;
  if(H.two!=='thornblade'||h.giant||!F.input.live||F.rig.mode!=='game'||h.act?.name!==n.clip)return this.cancel();
  const down=l.down&&l.at===n.press&&!l.joined,t=F.st;
  if(!n.cleave){
   if(!down){
    n.bracing=false;
    const from=t-dt;
    n.advance=u=>1-(1-Math.min(1,(u-from)/(n.step-from)))**2;
    return;
   }
   if(t<BRACE)return;
   if(!h.film[CLIP])cleaveClip(h);
   Object.assign(n,{clip:CLIP,cleave:true,hit:Infinity,cut:0,move:Infinity,again:Infinity,flow:Infinity,end:Infinity,dodge:0});
   F.lastClip=CLIP;h.play(CLIP,{fade:.23,loop:false});F.lunge=0;
   H.l.mem=H.r.mem=0;
  }
  const a=h.act,p=F.pos;
  if(down){
   // He can track the cursor with his feet planted, then commits to this direction.
   const dx=F.aim.x-p.x,dz=F.aim.z-p.z,delta=turn(Math.atan2(dx,dz)-F.turn);
   if(F.input.seen&&Math.hypot(dx,dz)>.25)F.turn+=Math.max(-dt*3,Math.min(dt*3,delta));
   F.face=F.turn;
   const age=t+dt;
   n.charge=Math.min(1,(age-BRACE+1e-6)/(READY-BRACE));
   if(n.charge>=1&&!n.ready){n.ready=true;F.snd.play('clink',{g:.56,r:.64,w:.04})}
   const target=TOP*n.charge+(n.ready?.011*Math.sin((age-READY)*4.8):0);
   a.speed=(target-a.t)/dt;
   return;
  }
  const full=!!n.ready,from=a.t,T=h.data.clips[CLIP].timing;
  Object.assign(n,{bracing:false,charge:0,charged:full,how:full?'charged':'early',dir:0,
   wind:T.wind-from,hit:T.hit-from,cut:T.cut-from,buries:T.buries-from,frees:T.frees-from,
   dodge:T.dodge-from,move:T.move-from,again:T.chain-from,flow:T.chain-from,end:T.end-from,
   reach:2.68,arc:.48,damage:full?[188,226]:[64,82],weight:full?5.2:2,stop:full?.19:.13,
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
  for(let i=0;i<15;i++){
   const u=i/14,d=.56+(L-.56)*u,X=p.x+x*d,Z=p.z+z*d,Y=F.arena.y(X,Z);
   if(Y===null||Math.abs(Y-p.y)>.75)continue;
   met=true;F.world.trail?.press(X,Z,.09+.08*u,.96);
   for(const side of [-1,1]){
    const v=side*(.55+R()*1.8);
    g.puff(X,Y+.06,Z,z*v+x*.55,.65+R()*1.75,-x*v+z*.55,.42+R()*.48,.13+R()*.18,.48);
    for(let j=0;j<6;j++){
     const lateral=v*(.55+R()*1.4),along=R()*2-.28,heavy=j===0;
     g.bit(X+z*side*.045,Y+.05,Z-x*side*.045,z*lateral+x*along,1.5+R()*(2.5+u*3.8),-x*lateral+z*along,.48+R()*.63,heavy?.026+R()*.04:.005+R()*.012,heavy?2:0,1.1);
    }
   }
  }
  if(!met)return;
  F.fx.jolt(x,z,12);F.fx.cam.shake=Math.max(.64,F.fx.cam.shake);
  if(!A.hands.now.struck.size)F.stop=Math.max(F.stop,.065);
  A.sunk=true;F.snd.play('thornbury',{w:.1,r:.8,g:1.1});
 }
}
