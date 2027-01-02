// ONE OF THE SUN CATS: a light hunter, 1.9 m from nose to rump, .95 at the shoulder. The moves are those of the big one (suncat.js: no clips, feet that stand); its body is a file of its own (assets/world/foes/suncats: the same sculpt with less weight on it, a quarter of the triangles, shared by all of them, and a far form). Here a creature of the packs (roam-beast.js) is put into the words the big one's body understands.
//   The big one thinks in its own metres. So it is posed there, and stands in the world S times as large
import * as THREE from 'three';import {createSuncat} from './suncat.js';
const S=.60,FAR=24/* metres from the eye on: the far form */,R=Math.random,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),X=new THREE.Vector3(1,0,0),q1=new THREE.Quaternion(),mid=new THREE.Vector3(),TAU=Math.PI*2;
export async function createCat({assets}){return new Cat(await createSuncat({assets,kind:'suncats'}))}
class Cat{
 constructor(c){this.c=c;this.b=c.b;for(const k of['root','mesh','meshes','bend','bones','points'])this[k]=c[k];/* what the pose asks of its body is done here, when it stands in the world */c.b={step(){},far(){}};this.fn=[];this.skins={suncats:[c.mesh.material]};this.at={x:0,y:0,z:0};
  this.m={f:{state:'sleep',st:0,move:null,vx:0,vz:0,hp:1,dead:false},v:0,w:0,breath:3,T:1,out:1,len:1,side:1,on:false,home:[0,0],rim:()=>99};c.m=this.m;c.on((n,d)=>{if(n==='foot_down')for(const f of this.fn)f('step',{x:d.x*this.k,y:this.at.y,z:d.z*this.k,run:d.run})});c.ground=(x,z)=>{const y=this.ground?.(x*this.k,z*this.k);return(y??this.at.y)/this.k};this.size=1;this.whole()}
 on(f){this.fn.push(f)}
 set size(k){this.s=k;this.k=S*k}get size(){return this.s}
 // as new, for whoever has this body next
 whole(){const c=this.c;c.fresh=true;c.T=R()*5;c.tq=R()*6;c.bp=R()*6;c.fs=c.ls=R()<.5?1:-1;c.kick.set(0,0,0);this.q=null;this.yaw=null;this.word='rest';this.air=false;this.tum=this.spin=0;this.vx=this.vz=0;this.bed=this.hop=this.pin=null;this.jump=true;this.daze=0;this.m.side=c.fs}
 reset(){this.whole()}
 hide(on=true){this.root.visible=!on}
 place(x,y,z,face){const p=this.at,g=this.pin,q=this.q;if(g&&q?.lives){/* on its stone, or in the leap from it: the rules would put it beside what nobody can walk on */x=q.x=g.x;z=q.z=g.z;q.y=g.y;q.high=g.high;y=g.y+g.high;face=q.face=g.face??face}this.face=face;this.yaw??=face;p.x=x;p.y=y;p.z=z}
 pace(){}
 play(w){this.word=w;if(w==='fly'||w==='die'&&this.q?.fly){this.air=true;this.spin=(5+3*R())*(R()<.25?-1:1)}}
 lands(){this.air=false}
 hit(x,z,w){this.c.flinch('',x,z,w)}
 // how it stands in the rules, in the words of the big one's body
 reads(dt){const q=this.q,m=this.m,f=m.f,A=q.now,t=q.t,calm=q.pack?.mode!=='hunt';let s='hunt',n=null,st=t;m.up=false;m.on=!!this.bed;
  if(!q.lives){f.dead=true;this.gone=(this.gone||0)+dt;s='dead';st=.3+this.gone}
  else{f.dead=false;this.gone=0;
   if(this.hop){s='climb';st=.22+.5*this.hop.t}
   else if(q.caught>0)s='seized';
   else if(q.state==='strike'&&A){n='leap';if(t<A.wind){s='wind';m.T=A.wind}else if(t<A.wind+A.strike){s='strike';st=t-A.wind;m.out=A.strike}else{s='rest';n='paw2';st=t-A.wind-A.strike;m.len=A.rest}}
   else if(q.state==='alert'&&q.t<q.wait){s='sleep';m.up=true}
   else if(q.state==='alert'||q.state==='up'){s='rest';n='leap';st=.8;m.len=1}
   else if(q.state==='hurt'||q.state==='down')s='stagger';
   else if(q.state==='fly')s='climb',st=.45;
   else if(q.state==='stay'&&calm){s='sleep';m.up=this.word!=='rest'}
   else s=calm?'home':'hunt'}
  f.state=s;f.move=n;f.st=st}
 step(dt){const q=this.q,c=this.c,r=this.root,m=this.m,p=this.at,k=this.k;if(!q)return;const jump=this.jump;this.jump=false;
  /* how fast it really goes, and how it turns with its weight */if(dt>0&&!jump){const e=1-Math.exp(-dt*16),dx=p.x-this.px,dz=p.z-this.pz;if(Math.hypot(dx,dz)>2)c.fresh=true;else{this.vx+=(dx/dt-this.vx)*e;this.vz+=(dz/dt-this.vz)*e}}this.px=p.x;this.pz=p.z;const was=this.yaw,a=q.lives?cl(turn(this.face,this.yaw)*(1-Math.exp(-dt*(q.state==='strike'?26:13))),-9*dt,9*dt):0;this.yaw=jump?this.face:this.yaw+a;
  this.reads(dt);m.f.vx=this.vx/k;m.f.vz=this.vz/k;m.v=q.lives?Math.hypot(this.vx,this.vz)/k:0;m.w=dt>0?cl(turn(this.yaw,was)/dt,-4,4):0;const h=q.W.hero;c.g.look=m.f.state==='sleep'&&!m.up?0:turn(Math.atan2(h.x-p.x,h.z-p.z),this.yaw);
  r.scale.setScalar(1);r.position.set(p.x/k,p.y/k,p.z/k);r.rotation.set(0,this.yaw,0);c.update(dt);
  /* thrown, it goes over and over; on the ground it comes to rest on its side */if(this.air)this.tum+=this.spin*dt;else if(this.tum){const to=Math.round(this.tum/TAU)*TAU;this.tum+=(to-this.tum)*(1-Math.exp(-dt*11));if(Math.abs(this.tum-to)<.01)this.tum=0}
  r.scale.setScalar(k);r.position.set(p.x,p.y,p.z);if(this.tum){r.quaternion.multiply(q1.setFromAxisAngle(X,this.tum));mid.set(0,.35*k,0).applyQuaternion(r.quaternion);r.position.x-=mid.x;r.position.y+=.35*k-mid.y;r.position.z-=mid.z}
  if(this.cam){const far=this.cam.position.distanceTo(r.position)>FAR-(this.thin?1.5:0);if(far!==this.thin){this.thin=far;this.b.far(far)}}this.b.step(jump)}
}
