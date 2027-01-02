// A FORD CRAB, alive: a flat broad crab the colour of its sand, 1.6 m wide, 2.6 m across its legs. The body is assets/world/foes/fordcrab/fordcrab.glb (built by tools/vista/world-foes/fordcrab/crab.py). No rules, no damage, no sounds in here.
//   NOTHING OF IT IS A CLIP: every piece has its joint at 0 and runs along +z, and is put where it belongs in every picture, from what its rules say. Its feet stand in the world and step when the body has gone on.
//   const c=await create({assets,seed:1});world.join(c.b);world.own?.known?.(c.root);c.ground=(x,z)=>metres
//   every picture:   c.place(x,y,z,yaw); c.step(dt)        c.deep 0 it stands on the sand .. 1 it lies in it, only the eyes out        c.q the animal as its rules know it (roam-beast.js)
//   hit(x,z,k)  a blow it lives through      on(fn)  fn('step',{x,z}) a foot is set down, now and then
import * as THREE from 'three';import {loadFoe} from '../assets/shore/foes/body.js';
export const WHERE=new URL('../assets/world/foes/',import.meta.url).href;
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,hyp=Math.hypot,PI=Math.PI,UP=V(0,1,0),m4=new THREE.Matrix4(),tx=V(),ty=V(),tz=V(),d_=V(),u_=V(),a_=V(),h_=V(),f_=V(),k_=V(),q_=new THREE.Quaternion(),e_=new THREE.Euler();
const basis=(q,d,u)=>{tz.copy(d).normalize();tx.crossVectors(u,tz);if(tx.lengthSq()<1e-6)tx.set(1,0,0);tx.normalize();ty.crossVectors(tz,tx);return q.setFromRotationMatrix(m4.makeBasis(tx,ty,tz))};
/* legs front to back: length against the file, where the hip sits on it, where the foot stands: radians from straight ahead, metres from its middle */
const LS=[.92,1.04,1.02,.88],HIP=[[.50,-.01,.20],[.54,-.01,.07],[.53,-.01,-.07],[.45,-.01,-.20]],STAND=[[1.05,1.17],[1.38,1.30],[1.76,1.28],[2.14,1.13]],L1=.47,L2=.49,ARM=.32,SH=[.40,.02,.34],STANDS=.27,LIES=-.098,FAR=24;
/* how it holds its claws: arm outward, up; hand outward, up; how far open */
const HOLD={idle:[.80,.02,-.80,-.06,.10],ready:[.85,.22,-.40,.12,.38],wind:[1.38,.50,.95,.48,.80],strike:[.12,.05,-.42,-.03,0],rest:[.45,-.12,-.45,-.16,.04],up:[1.05,.85,.55,.80,.75],hurt:[.95,-.12,-1.0,.05,.06],air:[1.2,.35,.6,.25,.6],dead:[1.15,-.30,.30,-.30,.30],sand:[.75,-.50,-.75,-.30,0]};
let many=0;
export async function create({assets,seed=++many,tint=[.97,.95,.80]}={}){return new Crab(await loadFoe({assets,kind:'fordcrab',from:WHERE,feel:{porous:.06,vary:.12,tint}}),seed)}
export class Crab{
 constructor(b,seed=1){this.b=b;for(const k of['root','bones','points','mesh','meshes','bend'])this[k]=b[k];this.skins={fordcrab:[b.mesh.material]};this.n=seed*48271%2147483647;this.life=this.rnd()*40;this.q=null;this.deep=0;this.at={x:0,y:0,z:0};this.face=this.yaw=0;this.fn=[];this.r=this;this.clip='';this.fresh=true;
  this.P=V(0,STANDS,0);this.Q=new THREE.Quaternion();this.kick=V();this.rl=this.pt=this.fw=this.flip=0;this.hy=STANDS;this.hold=[...HOLD.idle];this.legs=[];for(let i=0;i<4;i++)for(const k of[1,-1])this.legs.push({i,k,n:(k>0?'l':'r')+i,p:V(),from:V(),to:V(),t:1,T:.2,high:.1,group:(i+(k>0?0:1))%2})}
 rnd(){return(this.n=this.n*16807%2147483647)/2147483647}
 on(f){this.fn.push(f)}say(n,d){for(const f of this.fn)f(n,d)}
 set size(k){this.k=k;this.root.scale.setScalar(k)}get size(){return this.k??1}
 place(x,y,z,face){this.at.x=x;this.at.y=y;this.at.z=z;this.yaw=this.face=face}
 pace(){}play(w){this.clip=w}hide(on=true){this.root.visible=!on}frame(){return this}lands(){}
 hit(x,z,k=1){const s=Math.sin(this.yaw),c=Math.cos(this.yaw);this.kick.x+=(x*c-z*s)*.16*k;this.kick.z+=(x*s+z*c)*.16*k;this.kick.y-=.05*k}
 put(n,p,q,s=1){const o=this.bones[n];o.position.copy(p);o.quaternion.copy(q);o.scale.setScalar(s)}
 local(p,o){const r=this.at,s=Math.sin(this.yaw),c=Math.cos(this.yaw),k=1/this.size,x=(p.x-r.x)*k,z=(p.z-r.z)*k;return o.set(x*c-z*s,(p.y-r.y)*k,x*s+z*c)}
 step(dt){const q=this.q,b=this.b,p=this.at,S=q?.state||'stay',t=q?.t||0,A=S==='strike'?q.now:null,out=A?.name==='out',dead=!!q&&!q.lives,jump=this.fresh||hyp(p.x-(this.px??p.x),p.z-(this.pz??p.z))>2,hunt=q?.pack?.mode==='hunt',air=S==='fly'||S==='down',E=A?A.wind+A.strike:0;this.life+=dt;const T=this.life;
  const vx=dt>0&&!jump?(p.x-this.px)/dt:0,vz=dt>0&&!jump?(p.z-this.pz)/dt:0;this.px=p.x;this.pz=p.z;const r_=1-Math.exp(-dt*12);this.vx=jump?0:mix(this.vx||0,cl(vx,-5,5),r_);this.vz=jump?0:mix(this.vz||0,cl(vz,-5,5),r_);const sp=hyp(this.vx,this.vz);
  this.root.position.set(p.x,p.y,p.z);this.root.rotation.set(0,this.yaw,0);
  /* what it does: how high, how far forward, which way it leans, how the claws are held */let D=this.deep,y=STANDS-.012+.010*Math.sin(T*2.1),fw=0,pt=0,rl=0,w='idle',r=9;if(hunt)w='ready';if(sp>.5){y-=.03;rl=-(this.vx*Math.cos(this.yaw)-this.vz*Math.sin(this.yaw))*.035}
  if(A&&!out){const u=cl(t/A.wind);if(t<A.wind){w='wind';y+=.10*ss(u*1.6);pt=-.24*ss(u*1.4);fw=-.16*ss(u);r=8}else if(t<E){w='strike';y-=.03;pt=.10;fw=.62;r=34}else{w='rest';y-=.05;fw=.62*(1-ss((t-E)/.55));pt=.06;r=10}}
  if(out){if(t<A.wind){const u=cl(t/A.wind);w='sand';y=STANDS+.035*u*Math.sin(t*(38+14*u))+.03*u*u;rl=.05*u*Math.sin(t*31)}else if(t<E+.30){const u=(t-A.wind)/(A.strike+.30);w='up';y=STANDS*ss(u*3)+.62*Math.sin(PI*cl(u));pt=-.42*Math.sin(PI*cl(u));r=34}else{w='rest';y-=.07*Math.exp(-(t-E-.3)*7)}}
  else if(D>.02)w=D>.3?'sand':w;
  if(S==='hurt'||q?.caught>0){w='hurt';y-=.06;r=16}if(air){w='air';r=14;y=.17}if(dead){w='dead';r=6;y=S==='fly'?.2:mix(STANDS,.085,ss(t/.5))}
  /* thrown it comes down on its back, and its legs look for the ground */const over=air||dead&&this.flipped;if(S==='fly')this.flipped=true;else if(!dead&&S!=='down')this.flipped=false;const to=(a,z,k)=>jump?z:mix(a,z,1-Math.exp(-dt*k));this.flip=to(this.flip,over?1:0,over?9:11);if(dead&&this.flipped)y=.17;
  this.hy=to(this.hy,y,r+6);this.fw=to(this.fw,fw,r);this.pt=to(this.pt,pt,r);this.rl=to(this.rl,rl,9);for(const c of['x','y','z'])this.kick[c]*=Math.exp(-dt*9);
  const under=ss(D);this.P.set(this.kick.x,mix(this.hy,LIES+(out?y-STANDS:0),under)+this.kick.y+.22*Math.sin(PI*this.flip)*(over?1:.6),this.fw+this.kick.z);this.Q.setFromEuler(e_.set(this.pt*(1-under),0,this.rl+this.flip*PI,'YXZ'));
  const G=HOLD[w],wig=air||S==='up';for(let i=0;i<5;i++)this.hold[i]=to(this.hold[i],G[i]+(wig&&i<4?.3*Math.sin(T*(13+i*2)+i):w==='idle'||w==='ready'?.05*Math.sin(T*(1.3+i*.4)+i*2):0),r);
  this.put('Body',this.P,this.Q);this.arms(w);this.feet(dt,jump,sp,over||S==='fly',dead,under);this.face_(T,dead,under,sp);b.step(jump);this.fresh=false;
  if(this.cam){const thin=this.cam.position.distanceTo(this.root.position)>FAR-(this.thin?2:0);if(thin!==this.thin){this.thin=thin;b.far(thin)}}}
 arms(){const H=this.hold;for(const k of[1,-1]){const n=k>0?'R':'L'/* in the file the left one's fixed finger lies inside */,lag=k>0?0:.04,dir=(a,p,o)=>o.set(Math.sin(a)*Math.cos(p)*k,Math.sin(p),Math.cos(a)*Math.cos(p)),s=h_.set(SH[0]*k,SH[1],SH[2]),d=dir(H[0]+lag,H[1],d_);u_.set(0,1,0);basis(q_,d,u_);const w=a_.copy(s).addScaledVector(d,ARM);this.set(n+'arm',s,q_);dir(H[2]-lag,H[3],d_);basis(q_,d_,u_);this.set(n+'palm',w,q_);/* the finger that moves, on its hinge in the hand */f_.set(-.072*k,.004,.325).applyQuaternion(q_).add(w);k_.copy(d_).applyAxisAngle(UP,-H[4]*.9*k);basis(q_,k_,u_);this.set(n+'finger',f_,q_)}}
 // laid on the body, which leans and turns over
 set(n,p,q,s=1){const o=this.bones[n];o.position.copy(p).applyQuaternion(this.Q).add(this.P);o.quaternion.multiplyQuaternions(this.Q,q);o.scale.setScalar(s)}
 feet(dt,jump,sp,loose,dead,under){const y=(x,z)=>this.ground?.(x,z)??this.at.y,s=Math.sin(this.yaw),c=Math.cos(this.yaw),K=this.size,busy=[0,0],free=this.loose=jump?+loose:mix(this.loose||0,+loose,1-Math.exp(-dt*12)),T=this.life;for(const l of this.legs)if(l.t<1)busy[l.group]++;if(dead)this.curl=Math.min(1,(this.curl||0)+dt*1.8);else this.curl=0;const cu=ss(this.curl);
  for(const l of this.legs){const {i,k}=l,[an,rad]=STAND[i],R=rad*(1-.26*under)*K,lx=Math.sin(an)*k*R+(this.P.x)*K*.6,lz=Math.cos(an)*R+this.fw*.35*K,x=this.at.x+lx*c+lz*s+this.vx*.06,z=this.at.z-lx*s+lz*c+this.vz*.06,err=hyp(x-l.p.x,z-l.p.z);
   if(jump||under>.6||err>1.1){l.p.set(x,y(x,z),z);l.t=1}else if(l.t>=1&&!dead&&(err>.15+sp*.05&&!busy[1-l.group]||err>.5)){l.from.copy(l.p);l.t=0;l.T=cl(.40/(sp+1.5),.07,.2);l.high=cl(err*.5,.06,.18);busy[l.group]++}
   if(l.t<1){l.to.set(x,y(x,z),z);l.t=Math.min(1,l.t+dt/l.T);l.p.lerpVectors(l.from,l.to,ss(l.t));l.p.y+=Math.sin(PI*l.t)*l.high;if(l.t>=1&&(i===1||i===2))this.say('step',{x:l.p.x,z:l.p.z,sp})}
   const F=this.local(l.p,f_),H=h_.set(HIP[i][0]*k,HIP[i][1],HIP[i][2]).applyQuaternion(this.Q).add(this.P);F.y-=.34*under;
   if(free>.01||cu>0){/* in the air, or dead: the feet are its own, over its belly */const w=dead?0:Math.sin(T*15+i*1.7+k)*.16,g=a_.set((mix(.95,.50,cu)+w*.5)*k,-mix(.30,.20,cu)-.10+w,(HIP[i][2]*2.2)*mix(1,.7,cu)+w*.4).applyQuaternion(this.Q).add(this.P);if(dead&&this.flip<.5)g.y=Math.max(g.y,.01);F.lerp(g,Math.max(free,cu*.9))}
   const s1=L1*LS[i],s2=L2*LS[i],d=d_.copy(F).sub(H);let D=cl(d.length(),.12,(s1+s2)*.995);d.normalize();const up=u_.copy(UP).applyQuaternion(this.Q);if(under>0)up.y*=1;const side=up.addScaledVector(d,-up.dot(d)).normalize(),ca=cl((s1*s1+D*D-s2*s2)/(2*s1*D),-1,1),sa=Math.sqrt(1-ca*ca)*(1-1.6*under);k_.copy(H).addScaledVector(d,ca*s1).addScaledVector(side,sa*s1);
   const d1=a_.copy(k_).sub(H),n1=tzz.copy(side);basis(q_,d1,n1);this.put(l.n+'thigh',H,q_,LS1);const d2=a_.copy(H).addScaledVector(d,D).sub(k_);basis(q_,d2,n1);this.put(l.n+'foot',k_,q_,LS1)}}
 face_(T,dead,under,sp){const q=this.q,h=q?.W?.hero,bl=(T*.31+this.n%7)%1<.03?.5:0;let yaw=0;if(h&&!dead){const a=Math.atan2(h.x-this.at.x,h.z-this.at.z)-this.yaw;yaw=cl(Math.atan2(Math.sin(a),Math.cos(a)),-1,1)*.35}
  for(const k of[1,-1]){const n=k>0?'EyeL':'EyeR',lie=dead?1.1:bl;d_.set(.22*k+yaw+.05*Math.sin(T*1.7+k),1,.25+lie*2+(under>.5?-.15:0)+sp*.05);u_.set(0,0,-1);basis(q_,d_,u_);this.set(n,h_.set(.135*k,.045,.40),q_)}
  for(const k of[0,1]){d_.set((k?-.4:.4)+.3*Math.sin(T*7+k*2)*(dead?0:1),-.7,.6);u_.set(0,1,0);basis(q_,d_,u_);this.set('M'+k,h_.set(k?-.06:.06,-.02,.44),q_)}}
}
const tzz=V(),LS1=1;/* the file has them as long as they are already */
