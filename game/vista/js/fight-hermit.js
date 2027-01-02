// The Hermit (id: hermit) in the fight: the stone that takes no blow, the back that does, the marks on sand, slab and water, the tide, the two halves that lie there for the rest of it. His rules and THE OWNER'S NUMBERS: hermit-rules.js. What he asks of the place: place-sundial-hermit.js. How they meet the fight: fight-great.js. cast, enter, Mind, Sound: as in fight-foe.js.
import * as THREE from 'three';import {GreatMind,castGreat,enterGreat} from './fight-great.js';import {Hermit,LENGTH,HERMIT} from './hermit-rules.js';import {cl} from './great-rules.js';import {HermitSound} from './hermit-snd.js';import {stage} from './fight-cast.js';import {prime} from './fight-fx.js';
export {HermitSound as Sound};
const R=Math.random,pn=()=>R()*2-1,TAU=Math.PI*2,hyp=Math.hypot,V=(...a)=>new THREE.Vector3(...a),WHITE=.02/* water that flies: as snow, and not as dust (gpu/fight-fx.js) */;
export const cast=async o=>{const L=await castGreat(o,'hermit','createHermit'),b=stage.enemy.head;o.place.root.add(b.root);b.root.traverse(m=>{if(m.isMesh){m.userData.dynamic=true;m.frustumCulled=false}});water=o.ctx.assets;return L};
let floor=null,wave=null,water=null;
export const enter=w=>{enterGreat(w);prime(w,stage.enemy.head.root);/* his feet stir the water */const b=stage.enemy,k=w.own?.sea?.wake;k?.who?.push({o:b.root,hips:b.bones.root,L:b.legs.map(l=>[{j:b.foot_(l),r:.20}])});floor=null;wave=null;if(w.g&&w.own)import('../gpu/hermit-wave.js').then(m=>{wave=m.enter(w,water)});if(w.g&&w.lays)import('../gpu/foreman-ground.js').then(async m=>{floor=await new m.ForemanGround(w).load()})};
const K={Rules:Hermit,LENGTH,one:'hermit',falls:0,like:{walk:'idle',turn_l:'idle',turn_r:'idle'},clip:()=>['idle',0,true],guide:m=>({phase:m.phase})};
export class Mind extends GreatMind{
 constructor(F){super(F,K);const m=this.m,P=this.place_=this.arena.w.place;this.body.m=m;Object.assign(m.H,{slab:(x,z)=>!!P.slab?.(x,z),depth:(x,z)=>P.depth?.(x,z)??0,tide:v=>this.tide(v)});this.sol=this.arena.sol;this.g0=this.arena.g.slice();this.wall()}
 // he never heals: who only gave up is found as he was, and a face that is split stays split. Only a new fight finds him whole
 settle(at,back){if(back&&!this.f.dead)this.keep=true;super.settle(at,back)}
 reset(){const m=this.m,keep=this.keep;this.keep=false;if(keep)m.keep_={hp:m.f.hp};else{m.whole();floor?.clear()}wave?.clear();this.body.m=m;super.reset();m.keep_=null;if(this.place_){this.wall();if(!keep){this.tide(0);this.place_.mouth?.(false)}}}
 // the sea on the landing goes by him
 tide(v){const P=this.place_;P.tide=v;P.setTide?.(v)}
 // the halves of the face as they lie are in everybody's way from then on
 wall(){const A=this.arena,L=this.m.rocks();A.sol=L.length?[...this.sol,...L]:this.sol;A.g.set(this.g0);if(L.length)for(const [x,z,r] of L){const C=A.C,b=A.b,n=Math.ceil((r+.4)/C),i0=Math.floor((x-b.min.x)/C),j0=Math.floor((z-b.min.z)/C);for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++)if(hyp(i,j)*C<r+.35){const k=(j0+j)*A.gw+i0+i;if(k>=0&&k<A.g.length)A.g[k]=0}}}
 glances(){return(this.spot?.takes??1)<1}
 // the stone: a clank, a spark, and nothing else. Who strikes it asleep wakes him
 met(b,q){if(q.takes>0){const s=this.stroke;if(s&&s.takes===0&&b.strike&&s.of===b.strike)this.stroke=null;return super.met(b,q)}const s=this.stroke;if(this.f.dead||s&&b.strike&&s.of===b.strike)return;this.stroke={of:b.strike,t:this.clock,takes:0,dmg:b.dmg,ids:new Set([q.id])};this.spot=q;this.note('part',{id:q.id,takes:0});this.snd.cue?.('stone',{x:b.p[0],z:b.p[2],k:1});const g=this.fx.g,y=this.pos.y+1.3;for(let i=0;i<14;i++)g.bit(b.p[0]+pn()*.1,y+pn()*.3,b.p[2]+pn()*.1,-b.way[0]*(1+R()*2)+pn(),.5+R()*2,-b.way[1]*(1+R()*2)+pn(),.3+R()*.4,.005+R()*.010,2,1.1);this.fx.spark=.5;stage.hitAt.position.set(b.p[0],y,b.p[2]);if(this.m.asleep)this.m.rouse('struck')}
 afire(d,id){if(/^stone/.test(id))return;super.afire(d,id)}
 mid(){return 1.2}
 crown(){const a=this.body.at.body||[this.f.x,1,this.f.z];return{x:a[0],z:a[2],top:(a[1]||1)+.9,low:this.f.y+.5,r:.9}}
 grips(){const f=this.f,a=this.body.at.body;return f.dead||this.m.asleep||!a?[]:[{id:'enemy',name:'back',x:a[0],y:a[1]+.32,z:a[2],nx:0,ny:1,nz:0,r:.6}]}
 plays(){}
 /* ---- one moment ---- */
 step(dt){super.step(dt);const m=this.m,b=this.body,f=this.f,g=this.fx?.g;if(!g||!(dt>0)||this.iced)return;const s=b.stone,wet=this.deep(s.x,s.z)>.04;if(s.v>.18&&!f.dead){if(!wet&&m.low_<.05&&m.stands_)this.ploughs(s,dt);this.snd.drags?.(s.v,s.x,s.z,dt);for(let i=0;i<4;i++)if(R()<dt*s.v*7){const a=R()*TAU,x=s.x+Math.sin(a)*1.9,z=s.z+Math.cos(a)*2.2;if(wet)this.drops(x,z,.15,2,.6);else this.grit(x,z,1)}if(wet)this.sea?.wake.hump(s.x+s.dx*20,s.z+s.dz*20,1.3,.25*Math.min(3,s.v),dt)}floor?.step(dt);
  if(!m.asleep&&!f.dead){const a=b.at.body;if(a&&R()<dt*3)g.puff(a[0]+Math.sin(f.face)*1+pn()*.15,a[1]-.25,a[2]+Math.cos(f.face)*1+pn()*.15,pn()*.1,.05,pn()*.1,.5+R()*.5,.03+R()*.03,.5,WHITE);this.snd.bubbles?.(f.x,f.z,dt)}
  /* the claw and the lifted stone pour */if(f.move==='claw'&&f.state==='wind'&&this.pours>0){this.pours-=dt;const p=b.tip(b.claw);for(let i=0;i<3;i++)g.puff(p.x-Math.sin(f.face)*R()*2.4+pn()*.3,p.y-.2-R()*.3,p.z-Math.cos(f.face)*R()*2.4+pn()*.3,pn()*.2,-.6-R(),pn()*.2,.4+R()*.3,.035+R()*.05,.5*Math.min(1,this.pours),WHITE)}
  if(m.up>.3||f.state==='wake'&&f.st>2.2){const a=R()*TAU;for(let i=0;i<2;i++)g.puff(s.x+Math.sin(a+i*2)*1.5,f.y+.75+R()*.2,s.z+Math.cos(a+i*2)*1.9,pn()*.2,-.9,pn()*.2,.35+R()*.25,.05+R()*.06,.42,WHITE)}}
 // a stone as wide as a cart leaves one broad shallow trough in the sand (the footprints' picture), and it fades with them
 ploughs(s){const t=this.world?.trail,o=this.last_;if(o&&hyp(o[0]-s.x,o[1]-s.z)<.32)return;this.last_=[s.x,s.z];const c=Math.cos(s.yaw),n=Math.sin(s.yaw);for(let i=-3;i<4;i++){const u=i*.42,x=s.x+c*u-n*1.2,z=s.z-n*u-c*1.2;if(!this.place_.slab?.(x,z))t?.press(x,z,.34,.35+.05*Math.abs(i)+R()*.1)}}
 get sea(){return this.world?.own?.sea}
 deep(x,z){return this.place_.depth?.(x,z)??0}
 // water thrown up, or sand and chips where it is dry
 drops(x,z,r,n,k=1){const g=this.fx.g,y=(this.arena.y(x,z)??this.f.y)+this.deep(x,z);this.sea?.wake.drop?.(x,z,Math.max(.25,r),Math.min(.16,.05*k),.6*k);for(let i=0;i<n;i++){const a=R()*TAU,s=Math.sin(a),c=Math.cos(a),q=r*(.5+R()*.6),v=(.5+R()*1.6)*k;g.puff(x+s*q,y+.03,z+c*q,s*v,(1.2+R()*3)*k,c*v,.35+R()*.4,.03+R()*.08,.5,WHITE)}}
 grit(x,z,n,k=1){const g=this.fx.g,y=this.arena.y(x,z)??this.f.y;for(let i=0;i<n;i++){g.bit(x+pn()*.2,y+.04,z+pn()*.2,pn()*1.6*k,(.5+R()*2)*k,pn()*1.6*k,.35+R()*.5,.006+R()*.013,2,1);if(i%4===0)g.puff(x+pn()*.3,y+.06,z+pn()*.3,pn()*.8*k,.25+R()*.4,pn()*.8*k,.5+R()*.5,.12+R()*.14,.3,.3)}}
 dust(x,z,r,n){if(this.deep(x,z)>.03)this.drops(x,z,r*1.4,n*3,1.15);else super.dust(x,z,r,n)}
 sand(){/* the white water is his own (surge) */}
 // the wave has no mark on the ground: what warns of it is the sea itself, that lifts behind him and runs out a wet lip with foam before him (gpu/hermit-wave.js)
 signs(){const f=this.f,q=this.m.hit,S=f.state,on=f.move==='wave'&&q&&(S==='wind'||S==='strike');if(wave?.ready&&on){if(this.marked){this.fx.mark(null);this.fx.tell(null);this.marked=false}const o={x:q.x,z:q.z,face:q.face,half:q.half,len:HERMIT.moves.wave.len,high:f.y+this.deep(f.x,f.z)+HERMIT.stair};if(S==='wind'){wave.tell(o,q.p);this.lifts(o,q.p)}return}if(wave?.on)wave.off();/* his floor is sand and shallows: wet sand, silt and foam warn there, not stone that breaks */const X=this.fx,mark=X.mark;X.mark=m=>mark.call(X,m?{...m,soft:true}:m);try{super.signs()}finally{X.mark=mark}}
 // the sea at his back is drawn up: it runs off the swell and off his claws
 lifts(o,p){if(p<.25)return;const s=Math.sin(o.face),c=Math.cos(o.face),g=this.fx.g;for(let i=0;i<3;i++){const u=-3.6+pn()*1.3,v=pn()*o.half,x=o.x+s*u+c*v,z=o.z+c*u-s*v,y=this.arena.y(x,z);if(y!==null)g.puff(x,y+this.deep(x,z)+.9*p*R(),z,-s*.6+pn()*.4,.5+R()*1.4*p,-c*.6+pn()*.4,.35+R()*.3,.04+R()*.07,.5,WHITE)}}
 hears(k,d={}){if(k==='surge')return this.surge(d);super.hears(k,d);const f=this.f,X=this.fx;if(!f||!X)return;const shake=(v,r=24)=>{X.cam.shake=Math.max(X.cam.shake,v*this.near(r))},cue=(n,o)=>this.snd.cue?.(n,{x:f.x,z:f.z,k:1,...o});
  if(k==='state'&&d.s==='wind'&&d.move==='claw')this.pours=.9;
  if(k==='wake'){cue('wakes');if(!this.told.hermit){this.told.hermit=1;this.hud.caption('The Hermit','The stone has legs.',4.5)}}
  else if(k==='land'){const slab=this.place_.slab?.(d.x,d.z);cue(slab?'slab_hit':'sand_hit',{x:d.x,z:d.z});if(slab&&!(this.deep(d.x,d.z)>.03)){floor?.dent(d.x,d.z);this.grit(d.x,d.z,40,1.8)}}
  else if(k==='slam'){cue('slam',{x:d.x,z:d.z});shake(1.1,32);X.jolt(0,1,12*this.near(18));for(let i=-2;i<3;i++){const w=i*1.0,x=d.x+Math.sin(f.face)*w,z=d.z+Math.cos(f.face)*w;this.dust(x,z,1.5,9)}}
  else if(k==='sets'){shake(.5);cue('sets')}
  else if(k==='tide')cue(d.in?'tide_in':'tide_out');
  else if(k==='split'){cue('splits');this.cracks=true;this.F.stop=.10;shake(.7,40);X.mark(null);const s=this.body.stone;for(let i=0;i<50;i++){const u=-R()*4,x=s.x+Math.sin(f.face)*(u+2.1)+pn()*.15,z=s.z+Math.cos(f.face)*(u+2.1)+pn()*.15;X.g.bit(x,f.y+3+R()*1.5,z,pn()*2,R()*2,pn()*2,.5+R()*.6,.008+R()*.02,2,1)}}
  else if(k==='falls'&&d.side){cue('half');const s=Math.sin(f.face),c=Math.cos(f.face),q=this.m.halves;setTimeout(()=>{if(this.m.halves!==q||!q)return;shake(.9,32);for(let i=0;i<4;i++){const w=-3.2+i*1.1,x=q.x+Math.sin(q.yaw)*w+Math.cos(q.yaw)*d.side*4,z=q.z+Math.cos(q.yaw)*w-Math.sin(q.yaw)*d.side*4;this.dust(x,z,1.4,9)}},700);void s;void c}
  else if(k==='bare')this.wall();
  else if(k==='dies'){this.place_.mouth?.(true);cue('mouth');this.m.H.tide(0)}}
 // the white water along the lane: what flies off its front, and where it strikes a slab it goes up
 surge({x,z,face,half,u,dt}){wave?.runs(null,u);this.sea?.wake.hump?.(x,z,1.4,1.1,dt);const g=this.fx?.g;if(!g)return;const s=Math.sin(face),c=Math.cos(face),stone=(a,b)=>!!this.place_.slab?.(a,b),step=HERMIT.moves.wave.len/HERMIT.moves.wave.out*dt;
  for(let i=0;i<14;i++){const w=pn()*half,o=-2.1*(w/half)**2-R()*.5,a=x+c*w+s*o,b=z-s*w+c*o,y=this.arena.y(a,b);if(y===null||y>this.f.y+this.deep(this.f.x,this.f.z)+HERMIT.stair)continue;g.puff(a,y+this.deep(a,b)+.25+R()*.45,b,s*(5+R()*5)+pn(),.8+R()*2,c*(5+R()*5)+pn(),.25+R()*.3,.05+R()*.13,.5,WHITE)}
  for(let i=-6;i<=6;i++){const w=i/6.5*half,o=-2.1*(w/half)**2,a=x+c*w+s*o,b=z-s*w+c*o;if(!stone(a,b)||stone(a-s*(step+.15),b-c*(step+.15)))continue;const y=this.arena.y(a,b)??this.f.y;for(let j=0;j<13;j++)g.puff(a+pn()*.25,y+.1+R()*.3,b+pn()*.25,-s*R()*1.2+pn()*1.3,2.6+R()*3.6,-c*R()*1.2+pn()*1.3,.45+R()*.45,.05+R()*.15,.55,WHITE)}
  this.fx.cam.shake=Math.max(this.fx.cam.shake,.3*this.near(20))}
 heard(n,d){if(!this.f||!this.fx)return;const q=d?.x!==undefined?d:this.f,cue=(n,k=1)=>this.snd.cue?.(n,{x:q.x,z:q.z,k}),X=this.fx,shake=(v,r=22)=>{X.cam.shake=Math.max(X.cam.shake,v*this.near(r))};
  if(n==='foot_down'){const w=this.deep(q.x,q.z)>.04;if(w){this.drops(q.x,q.z,.22,4+Math.round(5*d.v),.45+.35*d.v);cue('wade',d.v)}else{X.world?.trail?.press(q.x,q.z,.15,.7);if(R()<.6)this.grit(q.x,q.z,2,.7);cue('step',d.v)}return}
  if(n==='claw_down'){this.dust(q.x,q.z,.5,10);shake(.35);cue('claw_out');return}
  if(n==='strains'){const a=this.body.at.claw;if(a)this.grit(a[0],a[2],6,1);shake(.12);cue('strains');return}
  if(n==='sets'){this.dust(q.x,q.z,1.9,16);shake(.6,28);cue('sets');return}
  if(n==='body_down'){this.dust(q.x,q.z,1.2,18);shake(.6,26);cue('fall')}}
}
export {HERMIT};
