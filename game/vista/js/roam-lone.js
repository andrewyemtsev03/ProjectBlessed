// ONE WHO STANDS ALONE in a roaming place: an enemy like any other of the fights (fight-foe.js: cast, enter, Mind, Sound), unchanged, with the rules he brings. He gets a Fight of his own to talk to, which is the real one in everything but whom he is, his state (f) and that it is over when he dies. Around him this file lays only what a place one can leave needs:
//   he stands at his spot until the hero comes near; he follows as far as his leash; then he goes home, sleeps, and only asleep is he whole again. Dead he stays dead.
// ONE CLOCK for the whole place: F.turns (roam-attack.js: Turns). Before he begins a blow his Mind asks F.turns?.fits(seconds until it can first meet the hero), and waits if it says no; as it begins: F.turns?.says(seconds until it can last meet him). His module then says clock:true. For one who does not, the packs hold back as long as he may not leave off (may)
// His module (roam-wheel.js) says: {id,name,load(),leash,patience, sees?, settle(M,[x,z,yaw]) puts him there, homeward?(M,dt,[x,z]) his own way home, true when he is there}
import {stage} from './fight-cast.js';
const hyp=Math.hypot;
export async function castLone({ctx,place},kind,at,id){const m=await kind.load(),kept={...stage};let lamps=[],body;try{lamps=await m.cast({ctx,place,stage});body=stage.enemy}finally{for(const k in stage)if(!(k in kept))delete stage[k];Object.assign(stage,kept)}for(const l of lamps)l.of=id;return{kind,m,at,id,lamps,body}}
export class Lone{
 constructor(host,{kind,m,at,id,lamps,body}){this.host=host;this.kind=kind;this.warns=kind.warns&&{...kind.warns,...at.warns}/* a spot may have its own: beside a nest from farther off */;this.id=id;this.at=[at.x,at.z,at.yaw];this.marks=lamps.map(l=>l.on??l);this.body=body;this.mode='sleep';this.lost=0;this.dead=false;const real=host.F,L=this,own=this.own={f:null,over:0,him:null,foe:body,told:{},snd:null,
   turns:host.land.turns,wound:(dx,dz,w)=>{if(L.mode==='home')return false;const r=real.wound(dx,dz,{...w,from:L.named(w.from??'enemy')});if(r)host.land.turns.says(0);return r},note:(k,d)=>{if(k!=='foe'&&k!=='kill')real.note(k,{lone:id,...d})}};
  this.F=new Proxy(real,{get:(t,k,p)=>Object.hasOwn(own,k)?own[k]:k==='pos'&&L.false_?L.false_:k==='fallen'&&L.false_?0:Reflect.get(t,k,p),set:(t,k,v)=>{if(Object.hasOwn(own,k))own[k]=v;else t[k]=v;return true}});
  own.snd=m.Sound?host.voice(m.Sound,()=>L.M?.f&&[L.M.f.x,L.M.f.z]):real.snd;const was=stage.enemy;stage.enemy=body;try{this.M=own.him=new m.Mind(this.F)}finally{stage.enemy=was}this.start()}
 start(){this.M.reset();this.kind.settle(this.M,this.at);this.mode='sleep';this.lost=0;this.false_=null}
 // his names in the place: `enemy` is his id, any part of him id:part
 named(id){return id==='enemy'?this.id:id.startsWith?.(this.id)?id:this.id+':'+id}
 own_(id){return id===this.id?'enemy':id.slice(this.id.length+1)}
 has(id){return id===this.id||typeof id==='string'&&id.startsWith(this.id+':')}
 targets(){return this.M.targets().map(g=>{if(!this.has(g.id)){const hurt=g.hurt;g.id=this.named(g.id);g.lone=this;g.thrown??=b=>{if(!this.dead)this.M.thrown?.(b)}/* the ground stamped away under him (relic-stomp.js) */;g.hurt=b=>{this.struck();hurt?.(b)}}return g})}
 struck(){if(this.warns&&(this.mode==='sleep'||this.mode==='warn'))this.provoked('struck');this.fell=false;if(this.mode==='home'){this.wakes()}this.lost=Math.min(this.lost,this.kind.patience*.4)}
 wakes(){this.mode='fight';this.fell=false;this.false_=null}
 get awake(){return this.M.f.state!=='sleep'}
 /* one who lets him pass. warns:{at,near,sec}: he warns from `at` metres, and fights only when the hero stays nearer than `near` for `sec` seconds, or strikes him */warned(dt){const w=this.warns,d=this.dist(),F=this.host.F;this.false_=null;if(this.mode==='sleep'){if(d<w.at&&!F.fallen){this.mode='warn';this.temper=0;this.kind.warn?.(this.M,true,0,[F.pos.x,F.pos.z]);F.note('lone',{id:this.id,s:'warns',far:+d.toFixed(1)})}}else{/* near counts only once he has been told (warned) */this.temper=d<w.near?this.temper+(this.kind.warned?.(this.M)??true?dt:0):Math.max(0,this.temper-dt);if(this.temper>=w.sec)return this.provoked('too near');if(d>w.at+1.5||F.fallen){this.mode='sleep';this.kind.warn?.(this.M,false,0);F.note('lone',{id:this.id,s:'lets him go'})}}
  /* and by his own rules nobody is there */const a=this.at;this.false_={x:a[0]+400,y:F.pos.y,z:a[1]+400}}
 provoked(why){this.wakes();this.lost=0;this.kind.provoke?.(this.M);this.host.F.note('lone',{id:this.id,s:'provoked',why})}
 dist(){const f=this.M.f,p=this.host.F.pos;return hyp(f.x-p.x,f.z-p.z)}
 // is his bar the one on the glass
 shown(){return this.mode==='fight'&&this.M.shown()&&!this.dead||this.dead&&this.M.f.st<1.4}
 step(dt,raw){const M=this.M,F=this.host.F,K=this.kind,p=F.pos,far=this.dist();if(this.mode==='sleep'&&!M.iced&&!M.f.dead){/* asleep and the hero not near: it looks up only now and then */if(far>34)return;if(far>(K.sees??8)+4){this.saved=(this.saved||0)+dt;if(this.saved<.12)return;dt=raw=this.saved}this.saved=0}
  if(!this.dead&&this.warns&&(this.mode==='sleep'||this.mode==='warn'))this.warned(dt);if(!this.dead){if(this.mode==='sleep'&&this.awake&&!this.warns){this.mode='fight';this.lost=0;this.fell=false;F.note('lone',{id:this.id,s:'wakes',far:+far.toFixed(1)})}
   if(this.mode==='fight'){const out=F.fallen||hyp(p.x-this.at[0],p.z-this.at[1])>K.leash;this.lost=out?this.lost+dt*(F.fallen?1.5:1):Math.max(0,this.lost-dt*2);/* he fell, and is up again somewhere else: it is over */if(F.fallen)this.fell=true;else if(this.fell)this.lost=K.patience+1;if(!K.clock&&K.may&&!K.may(M))this.host.land.turns.says(1);if(this.lost>K.patience&&(K.may?.(M)??true)){this.mode='home';this.lost=0;F.note('lone',{id:this.id,s:'gives up',hp:Math.round(M.f.hp)})}}
   else if(this.mode==='home'){const f=M.f,d=hyp(f.x-this.at[0],f.z-this.at[1]);if(!F.fallen&&far<(K.sees??8)&&hyp(p.x-this.at[0],p.z-this.at[1])<K.leash*.7&&!this.warns)this.wakes();else{this.false_=K.homeward?null:{x:this.at[0],y:F.arena.y(this.at[0],this.at[1])??0,z:this.at[1]};if(K.homeward?K.homeward(M,dt,this.at):d<1.6){K.settle.call(K,M,[f.x,f.z,f.face],true);F.note('lone',{id:this.id,s:'home',hp:Math.round(M.f.hp)});this.mode='sleep';this.false_=null}else K.calm?.(M)}}}
  M.step(dt,raw);/* after his own step, which would put him back as he was */if(this.mode==='warn'&&!M.iced&&!M.f.dead)K.warn?.(M,true,dt,[p.x,p.z],far<this.warns.near);if(!this.dead&&M.f.dead){this.dead=true;F.note('kill',{id:this.id,lone:true});this.host.fell(this)}}
 attach(X){const lamps=X.world.lamps.filter(l=>this.marks.includes(l.on)||l.of===this.id),w=Object.create(X.world,{lamps:{value:lamps}});this.M.attach(Object.create(X,{world:{value:w}}))}
}
