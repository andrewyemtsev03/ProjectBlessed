// A PLAIN STAND-IN for the Tyrant and the Club-tail, so that their fights can be played before their bodies are there: capsules and boxes of the right size, no animal. Its clips are names and seconds and nothing more; only the head goes down and the tail goes where the rules have it, so that one can see what is meant.
// As soon as js/tyrant.js (createTyrant) or js/clubtail.js (createClubtail) exists, fight-great.js takes that one. What it has to bring is what stands here; ROAM.md, section 6, has it in words.
import * as THREE from 'three';import {surface} from './material.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),UP=V(0,1,0),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
// seconds of each clip, as in design/shore/DINOSAURS.md
export const CLIPS={tyrant:{sleep:6,wake:2.4,idle:4,sniff:1.6,walk:1.8,turn_l:1.2,turn_r:1.8,bite_wind:1,bite_again:.85,bite:.16,bite_rest:1.2,plough_wind:1.2,plough:.45,plough_rest:1.3,stamp_wind_l:.95,stamp_wind_r:.95,stamp_l:.12,stamp_r:.12,stamp_rest:.9,tail_wind_l:1.1,tail_wind_r:1.1,tail_l:.38,tail_r:.38,tail_rest:1.2,run_wind:1.3,run:.62,run_rest:1.5,slam_wind:1.15,slam:.34,slam_rest:1.3,roar:2.6,flinch:.3,kneel:1.2,dazed:2,held:2,die:4.5},
 clubtail:{graze:5,drink:4,idle:4,warn:1.6,walk:1.7,turn_l:1.4,turn_r:1.4,sweep_wind_l:1,sweep_wind_r:1,sweep_l:.36,sweep_r:.36,sweep_rest:1.1,hammer_wind:1.15,hammer:.12,hammer_stuck:.8,hammer_free:.5,circle_wind:1.3,circle:.6,circle_rest:1.5,shove_wind:1,shove:.6,shove_rest:1,drop_wind_l:.95,drop_wind_r:.95,drop_l:.18,drop_r:.18,drop_lie:.75,drop_up:.5,hunker_in:.6,hunker:2.5,hunker_out:.5,glance:.25,sag:1,dazed:1.8,held:2,die:3.6}};
// metres: a capsule from a to b, r thick
const FORM={tyrant:{length:11,height:4.6,radius:1.3,hip:2.9,parts:[[[0,3.1,-1],[0,3.3,1.6],1.05],[[0,3.5,1.5],[0,4.1,3.1],.6]],legs:[[1.1,0,.38],[-1.1,0,.38]],neck:[0,4,3.1],head:[[0,0,.1],[0,-.1,1.9],.52,.5/* half as wide */],down:[0,1.0,3.3],tail:[0,3.2,-1.8],long:4.2,thick:.55},
 clubtail:{length:8,height:2.6,radius:1.3,hip:1.4,parts:[[[0,1.45,-1.2],[0,1.45,1.3],1.12]],legs:[[.85,1.2,.28],[-.85,1.2,.28],[.85,-1.2,.32],[-.85,-1.2,.32]],neck:[0,1.2,2.2],head:[[0,0,0],[0,-.1,.95],.42,.5],down:[0,.7,2.1],tail:[0,1.35,-2.1],long:2.5,thick:.34,club:.5}};
export async function createPlain({assets,kind,size=1}){return new Plain(await assets.set('rock_face_03'),kind,size)}
class Plain{
 constructor(rock,kind,k){const F=this.F=FORM[kind],R=this.root=new THREE.Group(),I=this.in=new THREE.Group();R.name=kind+' (stand-in)';R.add(I);I.userData.shadowRoot=true;I.scale.setScalar(k);this.plain=true;this.kind=kind;this.length=F.length*k;this.height=F.height*k;this.radius=F.radius*k;this.times=CLIPS[kind];this.clips=Object.keys(this.times);this.g={};this.jar=0;this.dip=0;this.lie=0;this.swing=0;this.lift=0;this.t=0;
  const skin=tint=>surface({...rock,scale:.9,tint,rough:.85,snow:0,frost:0,glaze:0,film:0,porous:0,vary:.15,see:'foe'}),hide=skin(kind==='tyrant'?[.36,.31,.26]:[.40,.36,.28]),mark=skin([.55,.16,.10]),dark=skin([.14,.12,.11]);
  const cap=(a,b,r,m,to=I)=>{const p=V(...a),q=V(...b),l=p.distanceTo(q),e=new THREE.Mesh(new THREE.CapsuleGeometry(r,l,6,14),m);e.position.copy(p).add(q).multiplyScalar(.5);e.quaternion.setFromUnitVectors(UP,q.sub(p).normalize());to.add(e);return e},group=p=>{const g=new THREE.Group();g.position.set(...p);I.add(g);g.userData.shadowRoot=true/* a shadow of its own */;return g};
  for(const [a,b,r] of F.parts)cap(a,b,r,hide);this.legs=F.legs.map(([x,z,r])=>{const g=group([x,F.hip,z]);cap([0,0,0],[0,-F.hip+r,0],r,hide,g);const f=new THREE.Mesh(new THREE.BoxGeometry(r*2.2,.22,r*3.2),dark);f.position.set(0,-F.hip+.11,r*.8);g.add(f);return g});
  this.neck=group(F.neck);const h=F.head;cap(h[0],h[1],h[2],hide,this.neck);const jaw=new THREE.Mesh(new THREE.BoxGeometry(h[2]*1.5,.22,1.2),dark);jaw.position.set(0,-h[2]*.9,h[1][2]*.7);this.neck.add(jaw);
  this.tail=group(F.tail);cap([0,0,0],[0,-.1,-F.long],F.thick,hide,this.tail);if(F.club){const c=new THREE.Mesh(new THREE.BoxGeometry(1.1,.9,1.1),dark);c.position.set(0,-.1,-F.long-.6);this.tail.add(c)}
  /* the Tyrant's blind eye, in red; the Club-tail has spikes on both sides */if(kind==='tyrant'){const e=new THREE.Mesh(new THREE.SphereGeometry(.13,10,8),mark);e.position.set(-.5,.15,1);this.neck.add(e)}else for(const s of [1,-1])for(const z of [-1.1,0,1.1])cap([s*1.0,1.7,z],[s*1.55,2.3,z],.09,dark);
  R.traverse(m=>{if(m.isMesh)m.castShadow=true});this.fn=[];this.name=''}
 onEvent(f){this.fn.push(f)}
 play(n,o={}){this.name=n;this.t=0;return(this.times[n]||1)/(o.speed||1)}
 flinch(){this.jar=1}
 reset(){this.jar=0;this.name=''}
 guide(g){this.g=g}
 update(dt){const g=this.g,F=this.F,q=1-Math.exp(-dt*12),to=(k,v)=>this[k]+=(v-this[k])*q;this.t+=dt;this.jar*=Math.exp(-dt*12);const low=g.head==='down',flat=g.lies?1:0;to('dip',low?1:0);to('lie',flat);to('lift',g.lift||0);if(g.tail===undefined)to('swing',0);else this.swing=g.quick?g.tail:this.swing+(g.tail-this.swing)*q;
  for(const [i,k] of ['x','y','z'].entries())this.neck.position[k]=F.neck[i]+(F.down[i]-F.neck[i])*this.dip;this.neck.position.y+=(g.low||0)*this.dip*F.hip*.35;this.neck.rotation.set(.15*this.dip,(g.look||0)*(1-this.dip)*.6,0);this.tail.rotation.set(-this.lift*1.35-(g.quick?.28*(1-this.lift):0),this.swing,0);
  /* on its side: the Tyrant lies on its left, the blind side up */const s=g.lies||1;this.tip=(this.tip||0)+((g.lean||0)-(this.tip||0))*(1-Math.exp(-dt*18));this.in.rotation.z=-s*1.25*this.lie-this.tip*.28;/* it lies where its ground is, not beside it */this.in.position.x=-s*Math.sin(1.25*this.lie)*F.hip*this.in.scale.x+this.tip*.7*this.in.scale.x;this.in.position.y=(F.radius*.75*this.lie-(g.low||0)*F.hip*.35)*this.in.scale.y+Math.sin(this.t*60)*.03*this.jar;this.legs.forEach((l,i)=>{const v=g.speed||0;l.rotation.x=v>.2?Math.sin(this.t*4*Math.min(2,v/3)+(i%3?Math.PI:0))*.35:0;l.position.y=F.hip+(g.foot&&(i===0)===(g.foot>0)&&F.legs.length===2?1.1*(g.up||0):0)});
  this.root.updateMatrixWorld(true)}
}
