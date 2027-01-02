// THE MASON AS HIS RULES WANT HIM: createMason({assets}), the body that js/fight-great.js plugs in, his maul, and the blocks he makes into guardians. He moves by js/man-pose.js and his own tables (js/mason-clips.js). Nothing here decides who is hurt.
//   .m = his rules (js/mason-rules.js), set by js/fight-mason.js: from there come the blocks (blocks: where, and how far each has come)
//   .stone {x,y,z}: the middle of the maul's stone in the world, now. .drags: how fast it goes over the ground, m/s (0: it is in the air or lies still)
// Body and maul: tools/vista/world-foes/mason/make.py, the stones: stone.py there
import * as THREE from 'three';import {loadFoe} from '../assets/shore/foes/body.js';import * as DOES from './mason-clips.js';import {create} from './hauler.js';import {key} from './stalker-alive.js';
const WHERE=new URL('../assets/world/foes/',import.meta.url).href,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,hyp=Math.hypot,V=(...a)=>new THREE.Vector3(...a),Qn=()=>new THREE.Quaternion();
/* the maul is drawn so many times as large as its file; from the right hand to the middle of its stone; half of that stone, flat on the ground */
export const TALL=2.6,SIZE=TALL/1.95,BIG=1.12,ARM=1.10*BIG,FLAT=.27,BUTT=.78*BIG;const FAR=30,SMALL=1e-4,v=V(),w=V(),X=V(),Y=V(),Z=V(),q=Qn(),M=new THREE.Matrix4();
export async function createMason({assets,seed=5,blocks=4}={}){const stone={porous:0,vary:.06},[man,maul,head,...rocks]=await Promise.all([create({assets,seed,size:SIZE,kind:'mason',does:DOES}),loadFoe({assets,kind:'masonmaul',from:WHERE,feel:{porous:.1,vary:.1}}),loadFoe({assets,kind:'masonhead',from:WHERE,feel:stone}),...Array.from({length:blocks},()=>loadFoe({assets,kind:'masonblock',from:WHERE,feel:stone}))]);return new Mason({man,maul,head,rocks})}
// ONE OF HIS STONES: rough, hewn, a face, and the face in two halves
class Block{
 constructor(b){this.b=b;this.root=b.root;this.stage=-1;this.t=0;this.at=new Map(Object.values(b.bones).map(o=>[o,o.position.clone()]))}
 set(stage){if(stage===this.stage)return;const was=this.stage;this.stage=stage;this.t=was<0?9:0;const on=[['Rough'],['Hewn','Base'],['Whole','Base'],['Left','Right','Base']][stage],B=this.b.bones;for(const n of['Rough','Hewn','Whole','Left','Right','Base'])B[n].scale.setScalar(on.includes(n)?1:SMALL);this.turn=.10+.06*Math.random()}
 put(x,y,z,a){this.root.position.set(x,y,z);this.root.rotation.y=a}
 step(dt){const first=!this.drawn;if(this.stage===3&&this.t<2.2||first||this.was!==this.stage||this.t<.3){this.t+=dt;if(this.stage===3){/* they open slowly, fall, and come to lie beside what they stood on */const t=this.t,f=cl(.35*t*t+2.6*Math.max(0,t-.28)**2.2,0,1.90),e=f>=1.9?Math.exp(-(t-.95)*5)*.06*Math.cos((t-.95)*22):0;for(const [n,s] of[['Left',1],['Right',-1]]){const o=this.b.bones[n],p=this.at.get(o),k=ss(f/1.9);o.rotation.set(0,s*this.turn*2*k,-s*(f-e));o.position.set(p.x+s*k*.42,p.y-k*k*(p.y-.47),p.z+.06*k)}}else for(const [o,p] of this.at){o.position.copy(p);o.rotation.set(0,0,0)}
   this.root.updateMatrixWorld(true);this.b.step(first||this.was!==this.stage);this.was=this.stage;this.drawn=true}}
}
export class Mason{
 constructor({man,maul,head,rocks}){this.man=man;this.maul=maul;this.head=head;const b=man.b;this.root=b.root;for(const k of['bones','points','mesh','meshes','bend'])this[k]=b[k];this.pose=man.pose;this.length=1;this.height=TALL;this.radius=.62;this.clips=Object.keys(DOES.CLIPS);this.skins={mason:[b.mesh.material]};this.fn=[];this.g={};this.name='work';this.fresh=true;this.at={body:[0,0,0,.62]};this.at.enemy=this.at.body;this.blocks=rocks.map(r=>new Block(r));this.stone={x:0,y:0,z:0};this.drags=0;
  man.on((n,d)=>this.say(n==='step'?'foot_down':n,d));maul.root.scale.setScalar(BIG);head.root.scale.setScalar(BIG);this.take={l:{x:0,y:0,z:0,k:0},r:{x:0,y:0,z:0,k:0}};this.pose.take=this.take;this.d=V(0,-1,0);this.lie=null;this.lay=0}
 say(n,d){for(const f of this.fn)f(n,d)}onEvent(f){this.fn.push(f)}
 set ground(f){this.floor=f}get ground(){return this.floor}
 get bodies(){return[this.man.b,this.maul,this.head,...this.blocks.map(o=>o.b)]}
 enter(W){this.world=W;for(const b of this.bodies){W.join(b);W.own?.known?.(b.root)}this.cam=W.cam||globalThis.VISTA?.rig?.cam||null;this.man.cam=null}
 play(n,{speed=1}={}){if(!DOES.CLIPS[n])n='idle';const L=DOES.CLIPS[n].len/speed;this.name=n;if(this.fresh){this.first=[n,speed];return L}const p=this.pose;if(p.name===n&&DOES.CLIPS[n].loop){p.speed=speed;return L}p.play(n,{speed,side:1,chain:false});return L}
 flinch(k,x=0,z=0,s=1){this.pose.struck(x,z,Math.min(1.4,Math.max(.4,s)**.7)*.6)}
 guide(g){this.g=g}told(){}
 reset(){this.fresh=true;this.first=['work',1];this.pose.reset();this.lie=null;this.lay=0;this.hands=false;this.was=null;this.drawn=false}
 update(dt){const P=this.root.position,p=this.pose,F=this.floor||(()=>0),g=this.g;if(this.fresh){this.fresh=false;p.reset();p.play(this.first[0],{speed:this.first[1],side:1,chain:false})}
  p.ground=(x,z)=>F(x,z);p.to=g.to&&!/^(work|die|bows|kneel)$/.test(p.name)?[g.to.x,P.y+1.2,g.to.z]:null;const H=this.here??={};H.x=P.x;H.y=P.y;H.z=P.z;H.yaw=this.root.rotation.y;
  this.grips(dt,F);p.step(dt,H);this.root.updateMatrixWorld(true);this.carries(dt,F);const first=!this.drawn;this.man.b.step(first);this.maul.step(first);this.head.step(first);this.drawn=true;this.stones(dt,F);
  const A=this.at.body;v.setFromMatrixPosition(this.bones.Spine1.matrixWorld);A[0]=v.x;A[1]=v.y;A[2]=v.z;if(this.cam){const thin=this.cam.position.distanceTo(P)>FAR-(this.thin?2:0);if(thin!==this.thin){this.thin=thin;this.man.b.far(thin);this.maul.far(thin);this.head.far(thin);for(const o of this.blocks){o.b.far(thin);o.was=-1}}}}
 stones(dt,F){const L=this.m?.blocks||[];this.blocks.forEach((o,i)=>{const q=L[i];o.root.visible=!!q;if(!q)return;if(o.q!==q){o.q=q;o.put(q.x,(F(q.x,q.z)??0)-.02,q.z,q.yaw);o.stage=-1;o.drawn=false}o.set(q.stage);o.step(dt)})}

 /* ---- the maul ---- */
 // before the pose: where both hands are to be, and which way the stone points
 grips(dt,F){const p=this.pose,n=p.name,k=p.k,K=DOES.S[n]||DOES.S.idle,x=this.x??={},T=this.take,out={};for(const c in K)out[c]=typeof K[c]==='number'?K[c]:key(K[c],k);const r=1-Math.exp(-dt*(p.hold>40?90:p.hold?24:11));for(const c in out)x[c]=x[c]===undefined||!this.hands?out[c]:x[c]+(out[c]-x[c])*r;this.hands=true;const d=this.d;d.set(x.dx,x.dy,x.dz);if(d.lengthSq()<1e-4)d.set(0,-1,0);d.normalize();
  /* the hips sink and lean: what he holds goes with them, or his arms would be too short */const dy=p.x.hy*.7+(p.K.h.x||0)*.4,dz=p.x.fw,gone=p.dead?ss((k-.46)/.08):0,R=T.r;R.x=x.px;R.y=x.py+dy*(x.py>1.2?1:.55);R.z=x.pz+dz;this.gs=x.gs;const P=this.root.position,a=this.root.rotation.y,s=Math.sin(a),c=Math.cos(a),hx=P.x+(R.x*c+R.z*s)*SIZE,hz=P.z+(R.z*c-R.x*s)*SIZE,hy=P.y+R.y*SIZE;
  /* on the ground: as far down as the floor lets it. On the place of the blow: there and nowhere else */const L=ARM+x.gs;if(x.dg>.01){const gx=hx+(d.x*c+d.z*s)*L,gz=hz+(d.z*c-d.x*s)*L,y=((F(gx,gz)??P.y)+FLAT-hy)/L,u=cl(y,-.995,.3),f=Math.sqrt(1-u*u)/(hyp(d.x,d.z)||1);w.set(d.x*f,u,d.z*f);d.lerp(w,x.dg).normalize()}
  const at=this.g.at;if(at&&x.to>.01){const X1=at.x-hx,Z1=at.z-hz,Y1=(F(at.x,at.z)??P.y)+FLAT-.08-hy,l=hyp(X1,Y1,Z1);if(l<2.6){w.set((X1*c-Z1*s)/l,Y1/l,(X1*s+Z1*c)/l);d.lerp(w,x.to).normalize();this.gs=mix(this.gs,cl(l-ARM,-.2,.62),x.to)}}
  R.k=1-gone;T.l.x=R.x+d.x*x.ls;T.l.y=R.y+d.y*x.ls;T.l.z=R.z+d.z*x.ls;T.l.k=ss(x.lh)*(1-gone)}
 // after it: it is where his hand is. Let go, it falls beside him and stays
 carries(dt,F){const x=this.x,a=this.root.matrixWorld,e=this.maul.root,h=this.head.root,P=this.root.position;v.setFromMatrixPosition(this.points.handR.matrixWorld);w.copy(this.d).transformDirection(a);Z.copy(w).negate();/* which way it strikes */const y=this.root.rotation.y,s=Math.sin(y),c=Math.cos(y),k=x.ro*Math.PI/2;X.set(c*Math.cos(k),Math.sin(k),-s*Math.cos(k));X.addScaledVector(Z,-X.dot(Z)).normalize();Y.crossVectors(Z,X);q.setFromRotationMatrix(M.makeBasis(X,Y,Z));v.addScaledVector(w,this.gs);
  if(x.pl>.5){if(!this.lie){this.lie={p:v.clone(),q:q.clone(),t:0};const l=V(P.x-c*.62+s*1.0,0,P.z+s*.62+c*1.0);l.y=(F(l.x,l.z)??P.y)+.17;this.lie.P=l;this.lie.Q=Qn().setFromEuler(new THREE.Euler(.085,y+Math.PI+.5,0,'YXZ'))}const o=this.lie,t=o.t+=dt,f=cl(t/.55)**2;v.copy(o.p).lerp(o.P,f);q.copy(o.q).slerp(o.Q,f);if(f>=1&&!o.told){o.told=true;this.say('maul_down',{x:v.x,y:v.y,z:v.z})}}else this.lie=null;
  /* its stone never through the floor */const S=this.stone;w.set(0,0,-1).applyQuaternion(q);let sy=v.y+w.y*ARM;const sx=v.x+w.x*ARM,sz=v.z+w.z*ARM,fy=F(sx,sz)??P.y,low=fy+FLAT-.10;if(sy<low){v.y+=low-sy;sy=low}const was=this.was,on=sy<fy+FLAT+.07;this.drags=was&&on&&dt>0&&!this.lie?Math.min(6,hyp(sx-was[0],sz-was[1])/dt):0;this.was=[sx,sz];S.x=sx;S.y=sy;S.z=sz;S.floor=fy;
  e.position.copy(v);e.quaternion.copy(q);e.updateMatrixWorld(true);h.position.set(sx,sy,sz);h.quaternion.copy(q).multiply((this.q1??=Qn().setFromAxisAngle(V(1,0,0),-Math.PI/2)));h.updateMatrixWorld(true)}
 still(){this.root.updateMatrixWorld(true);this.man.b.step(false);this.maul.step(false);this.head.step(false)}
}
