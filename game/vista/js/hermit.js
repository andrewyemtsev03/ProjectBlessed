// THE HERMIT AS HIS RULES WANT HIM: createHermit({assets}), the body that js/fight-great.js plugs in. Two models: the crab (assets/world/foes/hermit) and the stone head (assets/world/foes/hermithead: its halves are two joints of one model). Nothing here decides who is hurt.
//   NOTHING OF HIM IS A CLIP. Every piece of the crab has its joint at 0 and runs along +z; here each is put where it belongs, every picture, from what his rules say (.m: state, ext, tilt, up, split). Eight feet stand in the world and step when the body has gone on; the legs are reckoned back from them, the claws from where their hand has to be
//   .at    where a blow finds him: body, l0..l3, r0..r3, claw, shears, back, back2, stone, stone2, each [x,y,z,r]       .stone {x,z,v}  the middle of the stone and how fast it scrapes over the ground
// What it says (onEvent): foot_down {x,y,z,v}, claw_down, strains (he pulls at the claw in the slab), sets, body_down
import * as THREE from 'three';import {loadFoe} from '../assets/shore/foes/body.js';import {AT} from './hermit-rules.js';
const WHERE=new URL('../assets/world/foes/',import.meta.url).href,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),hyp=Math.hypot,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Qn=()=>new THREE.Quaternion(),UP=V(0,1,0),Z1=V(0,0,1),PI=Math.PI;
const m4=new THREE.Matrix4(),tx=V(),ty=V(),tz=V(),far=34;
/* legs, front to back: how long against the file, where the hip sits on him, where the foot stands: [radians from straight ahead, metres from his middle] */
const LS=[1.0,1.04,.92,.74],HIP=[[.46,-.06,.62],[.52,-.08,.28],[.52,-.08,-.06],[.44,-.06,-.36]],STAND=[[.56,4.15],[1.04,4.3],[1.50,4.05],[1.98,3.55]],L=[.88,1.79,1.75,1.91];
const CLAW={arm:1.49,wrist:.71,tip:[.45,2.88],hinge:[.53,1.32],at:[-.50,.02,.70],reach:2.12},SHEARS={arm:1.92,wrist:1.06,tip:[.05,2.3],hinge:[.18,.18],at:[.46,.02,.74],reach:2.9};
const basis=(q,d,u)=>{tz.copy(d).normalize();tx.crossVectors(u,tz);if(tx.lengthSq()<1e-6)tx.set(1,0,0);tx.normalize();ty.crossVectors(tz,tx);return q.setFromRotationMatrix(m4.makeBasis(tx,ty,tz))};
export async function createHermit({assets}){const stone={porous:.12,vary:.16,tint:[1.55,1.42,1.18],saturation:.72},[crab,head]=await Promise.all([loadFoe({assets,kind:'hermit',from:WHERE,feel:{porous:.05,vary:.10,tint:[.98,.90,.88]}}),loadFoe({assets,kind:'hermithead',from:WHERE,feel:stone})]);return new Hermit(crab,head)}
export class Hermit{
 constructor(crab,head){this.b=crab;this.head=head;for(const k of['root','bones','points','mesh','meshes','bend'])this[k]=crab[k];this.length=1;this.height=2.4;this.radius=2;this.clips=['idle'];this.fn=[];this.g={};this.at={};this.stone={x:0,z:0,v:0};this.seed=3;this.bodies=[crab,head];
  this.legs=[];for(let i=0;i<4;i++)for(const k of[1,-1])this.legs.push({i,k,n:(k>0?'l':'r')+i,p:V(),from:V(),to:V(),t:1,T:.3,high:.4,group:(i+(k>0?0:1))%2,inn:1,hip:V(),knee:V(),ankle:V()});this.fresh=true;
  this.claw=this.arm('G',CLAW);this.shears=this.arm('S',SHEARS);this.tail=Array.from({length:7},()=>V());this.P=V(0,1.3,AT.lead);this.Q=Qn();this.kick=V();this.lag=V()}
 arm(n,o){return{n,o,p:V(),d:V(0,0,1),u:V(0,1,0),open:0,sh:V()}}
 rnd(){return(this.seed=this.seed*16807%2147483647)/2147483647}
 say(n,d){for(const f of this.fn)f(n,d)}onEvent(f){this.fn.push(f)}
 set ground(f){this.floor=f}get ground(){return this.floor}
 enter(W){this.world=W;for(const b of this.bodies){W.join(b);W.own?.known?.(b.root,b===this.head?.5:1)}this.cam=W.cam||globalThis.VISTA?.rig?.cam||null}
 play(){return 1}
 flinch(k,x=0,z=0,s=1){const a=this.root.rotation.y,c=Math.cos(a),n=Math.sin(a),f=Math.min(1.4,Math.max(.4,s))*(k==='glance'?.05:.13);this.kick.x+=(x*c-z*n)*f;this.kick.z+=(x*n+z*c)*f;this.kick.y-=f*.4;this.shy=1}
 guide(g){this.g=g}told(){}still(){}
 reset(){this.fresh=true;this.T=0}

 // from the world into his own frame and back
 into(p,o=V()){const r=this.root.position,a=this.root.rotation.y,s=Math.sin(a),c=Math.cos(a),x=p.x-r.x,z=p.z-r.z;return o.set(x*c-z*s,p.y-r.y,x*s+z*c)}
 out(p,o=V()){const r=this.root.position,a=this.root.rotation.y,s=Math.sin(a),c=Math.cos(a);return o.set(r.x+p.x*c+p.z*s,r.y+p.y,r.z+p.z*c-p.x*s)}
 put(n,p,q,s=1,z=s){const o=this.bones[n];o.position.copy(p);o.quaternion.copy(q);o.scale.set(s,s,z)}
 // a point of his shell
 on(x,y,z,o=V()){return o.set(x,y,z).applyQuaternion(this.Q).add(this.P)}
 // a foot as the small waves follow it (gpu/shore-wake.js: a joint)
 foot_(l){return l.j??={matrixWorld:{elements:[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]}}}
 y(x,z){return this.floor?.(x,z)??this.root.position.y}

 update(dt){const m=this.m,f=m.f,S=f.state,t=f.st,n=f.move,A=m.A;this.T=(this.T||0)+dt;const T=this.T,jump=this.fresh,g=this.g;this.root.updateMatrixWorld(true);
  const k=jump?1:0,to=(a,b,r)=>k||mix(a,b,1-Math.exp(-dt*r)),soft=(a,b,r)=>jump?b:to(a,b,r);
  /* asleep he sits deep in the stone; waking the claw comes first, then the legs, pair by pair, and then he heaves it up */const w=S==='sleep'?0:S==='wake'?cl(t/m.W.wake):1;
  const inn=S==='sleep'?1:S==='wake'?1-ss((w-.14)/.34):0;this.inn=jump?inn:soft(this.inn,inn,S==='wake'?30:5);if(m.bare&&S==='sleep')this.inn=0;const IN=this.inn;
  /* forward out of the stone, how high, and what the blows do with him */const wind=S==='wind'?ss(t/m.T):0,beat=S==='strike'?cl(t/m.out):0,dead=f.dead;let fw=m.ext,y=m.bare?1.12:1.28,sx=0,roll=0,pitch=-.04,rate=8;const q=m.hit,spot=n==='claw'&&q?this.into({x:q.x,y:this.y(q.x,q.z),z:q.z}):null,ds=spot?hyp(spot.x,spot.z-m.lead):0;
  if(n==='claw'){if(S==='wind'){fw=-.40*wind;y+=.22*wind;pitch=-.20*wind}else if(S==='strike'){fw=cl(ds-4.5,0,2.3);y-=.12;pitch=.16;rate=26}else if(S==='rest'){if(m.jam){const p=Math.max(0,Math.sin(t*9.2))**3*ss((t-.35)/.2)*ss((m.len-t)/.4);fw=Math.max(m.ext,cl(ds-4.5,0,2.3)*(1-ss(t/.3)))-p*.24;y+=.30+p*.16;pitch=-.12-p*.14;roll=.06*Math.sin(t*9.2);if(Math.floor(t*9.2/(2*PI)+.75)!==this.tug){this.tug=Math.floor(t*9.2/(2*PI)+.75);if(t>.3&&t<m.len-.3)this.say('strains')}}else fw=cl(ds-4.5,0,2.3)*(1-ss(t/.7))}}
  if(n==='shears'){fw=S==='wind'?-.30*wind:S==='strike'?.35:.35*(1-ss(t/.6));roll=S==='wind'?-.07*wind:0;rate=S==='strike'?30:8}
  if(n==='wave'){fw=S==='wind'?-.75*wind:S==='strike'?.9*ss(beat*2):.9*(1-ss(t/.8));y+=S==='wind'?-.30*wind:S==='strike'?.25:0;pitch=S==='wind'?.10*wind:S==='strike'?-.18:0;rate=S==='strike'?16:7}
  if(n==='heave'){y+=S==='wind'?-.34*Math.sin(PI*cl(t/m.T*1.4)):S==='strike'?.38:0;rate=10}
  if(S==='stagger'||S==='seized'){y-=.25;pitch=.10}
  const C=S==='split'?cl(t/.35):0;if(S==='split'&&m.split<1){fw=Math.max(m.ext,-.2);y-=.20*C}if(m.bare&&!dead)y+=.05*Math.sin(T*5.3)/* frightened: he never stands still */;
  const tl=m.tilt*m.side;sx+=tl*2.45;roll+=-tl*.55;y-=Math.abs(tl)*.10;if(dead){const d=t;y=mix(y,.50,cl(d/.8)**2);pitch=.10;rate=14;if(!this.downed&&d>.74){this.downed=true;const o=this.out(this.P);this.say('body_down',{x:o.x,y:o.y,z:o.z})}}else this.downed=false;
  if(this.lead!==m.lead){this.fw=0;this.lead=m.lead}this.fw=soft(this.fw,fw,rate);this.hy=soft(this.hy,y,rate);this.sx=soft(this.sx,sx,14);this.rl=soft(this.rl,roll,12);this.pt=soft(this.pt,pitch,12);this.ya=soft(this.ya,dead||IN>.5||Math.abs(tl)>.1?0:cl(g.look||0,-.34,.34)*(S==='rest'?.2:1),5);
  for(const c of['x','y','z'])this.kick[c]*=Math.exp(-dt*9);this.shy=Math.max(0,(this.shy||0)-dt*1.6);
  const breath=dead?0:Math.sin(T*1.7)*.018,bob=this.bob=soft(this.bob||0,-.07*this.legs.reduce((a,l)=>a+(l.t<1?1:0),0)/4,12);
  this.P.set(this.sx+this.kick.x+.03*Math.sin(T*.9),mix(this.hy+breath+bob,1.42,IN)+this.kick.y,m.lead+this.fw+this.kick.z-IN*2.5);this.Q.setFromEuler(new THREE.Euler(this.pt*(1-IN),this.ya,this.rl,'YXZ'));
  this.b.mesh.visible=!(S==='sleep'&&IN>.97);
  this.stones(dt,jump,S,t,w);this.feet(dt,jump,w,S,dead,t);this.put('Body',this.P,this.Q);this.arms(dt,jump,w,S,t,wind,beat,spot,dead);this.face(dt,T,jump,S,dead,g);this.back(dt,jump,T,dead);
  this.b.step(jump);this.head.step(jump);this.fresh=false;this.marks();if(this.cam){const thin=this.cam.position.distanceTo(this.root.position)>far-(this.thin?2:0);if(thin!==this.thin){this.thin=thin;for(const b of this.bodies)b.far(thin)}}}

 /* ---- the stone: its face looks at the sky whatever he does ---- */
 stones(dt,jump,S,t,w){const m=this.m,R=this.root,h=this.head,a=R.rotation.y,H=this.S??={x:0,z:0,yaw:0,pull:0,up:0,rock:0};
  if(m.halves&&m.split>=0){const q=m.halves,o=h.root;o.position.set(q.x+Math.sin(q.yaw)*AT.neck,this.y(q.x,q.z)-.07,q.z+Math.cos(q.yaw)*AT.neck);o.rotation.set(0,q.yaw,0);const bare=m.bare&&m.f.state!=='split',T=bare?9:t;
   /* the crack opens a finger's breadth, then the left half goes, and the right one after it */const gap=.016*ss((T-.30)/.06)+.03*ss((T-.55)/.4);for(const [n,k,at] of[['HalfL',1,.95],['HalfR',-1,1.35]]){const b=h.bones[n],e=cl((T-at)/.72),j=e<1?e**2.3:1-.045*Math.exp(-(T-at-.72)*6)*Math.abs(Math.sin((T-at-.72)*11)),an=gap+j*(PI/2-.06-gap),x=AT.edge*k;
    b.quaternion.setFromAxisAngle(Z1,-an*k);b.position.set(x-Math.cos(an)*x,Math.sin(an)*Math.abs(x)+j*.06-.10*j,-k*.05*j)}this.stone.v=0;this.stone.dx=0;h.root.updateMatrixWorld(true);return}
  for(const n of['HalfL','HalfR']){h.bones[n].position.set(0,0,0);h.bones[n].quaternion.identity()}
  /* it hangs behind him: it comes round late, jerks after every pull, and its broken edge rides a hand higher than its crown */const v=hyp(m.f.vx,m.f.vz),f=m.f;this.gone=(this.gone||0)+v*dt;H.yaw=jump?a:a-cl(turn(a,H.yaw),-.16,.16)*Math.exp(-dt*(3.2));const jerk=v>.3?Math.sin(this.gone*4.1)*.09:0,pull=(f.move==='wave'?(S==='wind'?-.75*ss(t/m.T):S==='strike'?.55*ss(t/.3):.55*(1-ss(t/.9))):0)+jerk,mx=(a,b,r)=>jump?b:mix(a,b,1-Math.exp(-dt*r));H.pull=mx(H.pull,pull,7);
  const wake=S==='wake'?Math.sin(cl((w-.66)/.34)*PI)*.30+.015*Math.sin(t*41)*ss((w-.02)/.06)*(1-ss((w-.3)/.2)):0,up=m.up>0?ss(m.up)*.62+.05*Math.sin(this.T*7)*m.up:0,was=H.up;H.up=mx(H.up,up+wake,16);if(was>.12&&H.up<=.12&&!jump&&S!=='wake'||S==='wake'&&w>.985&&!this.set_)this.set_=true,this.say('sets',{x:this.stone.x,z:this.stone.z});if(S!=='wake')this.set_=false;
  H.rock=mx(H.rock,S==='rest'&&m.jam?.035*Math.sin(t*9.2):0,20);const pit=-.035*cl(v/1.5)-.05*cl(m.up)-(S==='rest'&&m.jam?.05*m.ext:0),al=-m.tilt*m.side*(PI/2-.05)+H.rock+(m.up>0?.05*Math.sin(this.T*5.1)*m.up:0),e=AT.edge*(m.side||1),p=V(e-Math.cos(al)*e,-Math.sin(al)*e*1,0);if(m.tilt<=0)p.set(0,Math.abs(Math.sin(al))*AT.edge,0);
  const s=Math.sin(H.yaw),c=Math.cos(H.yaw),z=AT.neck+H.pull,r=R.position,X=r.x+s*z+c*p.x,Z=r.z+c*z-s*p.x,mx_=X+s*(AT.mid-AT.neck),mz=Z+c*(AT.mid-AT.neck),y=(this.y(X,Z)+this.y(r.x+s*(AT.mid-1.6),r.z+c*(AT.mid-1.6)))/2;h.root.position.set(X,y-.09+p.y+H.up,Z);h.root.rotation.set(pit,H.yaw,al,'YXZ');h.root.updateMatrixWorld(true);
  const o=this.stone;o.v=jump||!(dt>0)?0:mix(o.v,hyp(mx_-o.x,mz-o.z)/dt*(H.up<.12?1:0),.3);o.dx=mx_-o.x;o.dz=mz-o.z;o.x=mx_;o.z=mz;o.yaw=H.yaw}

 /* ---- eight feet ---- */
 feet(dt,jump,w,S,dead,t){const m=this.m,a=this.root.rotation.y,P=this.out(this.P),o=this.was??={x:P.x,z:P.z},vx=dt>0&&!jump?(P.x-o.x)/dt:0,vz=dt>0&&!jump?(P.z-o.z)/dt:0;o.x=P.x;o.z=P.z;const V_=this.vel??={x:0,z:0},r=1-Math.exp(-dt*10);V_.x+=(cl(vx,-6,6)-V_.x)*r;V_.z+=(cl(vz,-6,6)-V_.z)*r;const sp=hyp(V_.x,V_.z),wr=Math.abs(m.w||0)*3.6,busy=[0,0];for(const l of this.legs)if(l.t<1)busy[l.group]++;
  const fold=m.tilt,bare=m.bare;
  for(const l of this.legs){const {i,k}=l,[an,rad]=STAND[i],s=LS[i];/* waking: the front pairs first */const inn=S==='sleep'&&!bare?1:S==='wake'?1-ss((w-.24-.075*i-(k>0?0:.03))/.15):0,was=l.inn;l.inn=inn;let R=rad*(bare?.93:1);/* the legs of the side on which the stone goes down fold under it */const mine=k===m.side;if(fold>0)R*=mine?mix(1,.72,fold):mix(1,1.0,fold);
   const A=a+this.ya*.4+an*k,h=tx.set(P.x+Math.sin(A)*R+V_.x*.20,0,P.z+Math.cos(A)*R+V_.z*.20);const home={x:h.x,z:h.z};
   if(dead){const e=ss((t-.1-.07*i)/.9);if(!l.fell)l.fell=l.p.clone();l.p.lerpVectors(l.fell,V(P.x+Math.sin(A)*2.3,this.y(P.x,P.z)+.05,P.z+Math.cos(A)*2.3),e*.85);l.p.y=Math.max(l.p.y,this.y(l.p.x,l.p.z))+Math.sin(e*PI)*.25;l.t=1;this.leg(l,a,0,e);continue}l.fell=null;
   if(jump||inn>=1){l.p.set(home.x,this.y(home.x,home.z),home.z);l.t=1}
   else if(was>=.999&&inn<1){l.t=1}
   if(l.t>=1&&!jump){const err=hyp(home.x-l.p.x,home.z-l.p.z),lim=(bare?.50:.42)+sp*.05,other=busy[1-l.group];if(inn<=0&&(err>lim&&!other&&busy[l.group]<4||err>1.45)){l.from.copy(l.p);l.t=0;l.T=cl(.62/(sp+wr+.9),bare?.12:.15,.36);l.high=cl(err*.45,.22,.75);busy[l.group]++}}
   if(l.t<1){l.to.set(home.x,0,home.z);l.to.y=this.y(home.x,home.z);l.t=Math.min(1,l.t+dt/l.T);const e=ss(l.t);l.p.lerpVectors(l.from,l.to,e);l.p.y+=Math.sin(PI*l.t)*l.high;if(l.t>=1)this.say('foot_down',{x:l.p.x,y:l.p.y,z:l.p.z,v:cl(.45+sp*.1+l.high*.4),leg:l.n})}
   if(was>.02&&inn<=.02&&!jump)this.say('foot_down',{x:l.p.x,y:l.p.y,z:l.p.z,v:1,leg:l.n});
   this.leg(l,a,inn,0)}}
 // from the foot back to the hip: the foot stands steep, and between it and the hip two long pieces find their knee
 leg(l,a,inn,curl){const {i,k}=l,s=LS[i],H=this.on(HIP[i][0]*k,HIP[i][1],HIP[i][2],l.hip),F=this.into(l.p,this.fa??=V());if(inn>0){/* folded away in the hollow, the points toward the light */const e=inn;F.lerp(tx.set((.18+.16*i)*k,1.0+.28*i,AT.neck-.3-.35*i),e);if(e<1)F.y+=Math.sin(e*PI)*.9}
  const d=this.da??=V();d.set(F.x-H.x,0,F.z-H.z);let D=d.length();if(D<.05)d.set(k,0,0),D=.05;d.divideScalar(D);const lift=mix(mix(.30,.05,curl),.1,inn),K0=this.k0??=V();K0.copy(H).addScaledVector(d,Math.cos(lift)*L[0]*s).addScaledVector(UP,Math.sin(lift)*L[0]*s);const l1=L[1]*s,l2=L[2]*s,An=l.ankle;let fi=mix(1.28,.5,curl);if(inn>.5)fi=-.15;else for(;;fi-=.07){An.copy(F).addScaledVector(d,-Math.cos(fi)*L[3]*s).addScaledVector(UP,Math.sin(fi)*L[3]*s);if(fi<.25||An.distanceTo(K0)<(l1+l2)*.985)break}
  An.copy(F).addScaledVector(d,-Math.cos(fi)*L[3]*s).addScaledVector(UP,Math.sin(fi)*L[3]*s);const u=(An.x-K0.x)*d.x+(An.z-K0.z)*d.z,v=An.y-K0.y,c=cl(hyp(u,v),Math.abs(l1-l2)+.02,l1+l2-.005),b=Math.acos(cl((l1*l1+c*c-l2*l2)/(2*l1*c),-1,1)),th=Math.atan2(v,u)+b,kx=Math.cos(th)*l1,ky=Math.sin(th)*l1,Kn=l.knee.copy(K0).addScaledVector(d,kx).addScaledVector(UP,ky);
  const q=this.qa??=Qn(),dir=this.db??=V(),seg=(n,p,x,y)=>{dir.copy(d).multiplyScalar(x).addScaledVector(UP,y);const o=this.up_??=V();o.copy(d).multiplyScalar(-y).addScaledVector(UP,x);basis(q,dir,o);this.put(l.n+n,p,q)};/* the file has them as long as they are already */
  seg('hip',H,Math.cos(lift),Math.sin(lift));seg('thigh',K0,kx/l1,ky/l1);const sx=((An.x-Kn.x)*d.x+(An.z-Kn.z)*d.z),sy=An.y-Kn.y,sl=hyp(sx,sy)||1;seg('shin',Kn,sx/sl,sy/sl);seg('foot',V(Kn.x+d.x*sx/sl*l2,Kn.y+sy/sl*l2,Kn.z+d.z*sx/sl*l2),Math.cos(fi),-Math.sin(fi))}

 /* ---- the great claw and the slender one: where the hand is, which way it points, how far it stands open ---- */
 arms(dt,jump,w,S,t,wind,beat,spot,dead){const m=this.m,n=m.f.move,T=this.T,G=this.claw,H=this.shears,bare=m.bare,IN=S==='wake'?1-ss((w-.10)/.16):S==='sleep'&&!bare?1:0,IS=S==='wake'?1-ss((w-.34)/.2):S==='sleep'&&!bare?1:0,idle=dead?0:1,br=.05*Math.sin(T*1.3)*idle;
  const goal=(A,p,d,u,open,r)=>{const k=jump?1:1-Math.exp(-dt*r);A.p.lerp(tx.set(...p),k);A.d.lerp(tx.set(...d).normalize(),k).normalize();A.u.lerp(tx.set(...u).normalize(),k).normalize();A.open=mix(A.open,open,k)},g=this.g.look||0,L=cl(g,-.5,.5);
  /* from the shoulder, in his own frame: x to his left, z ahead */let held=false;
  if(dead)goal(G,[-.9,-.28,1.35],[.45,-.06,.9],[.1,1,0],.25,6);else if(IN>0&&S!=='wake')goal(G,[.25,.1,.3],[.05,0,1],[0,1,0],.05,8);
  else if(S==='wake'){/* out over the broken edge, and down */const e=ss((w-.10)/.10),x=ss((w-.20)/.05);goal(G,[mix(.2,-.55,e),mix(.2,mix(.9,-.15,x),e),mix(.3,1.45,e)],[.2,mix(.15,mix(.35,-.30,x),e),1],[0,1,0],.5*e*(1-x)+.05,18);if(x>=1&&!this.out1){this.out1=true;const o=this.tip(G);this.say('claw_down',{x:o.x,z:o.z,v:1})}}
  else if(n==='claw'&&S==='wind'&&spot){/* it lifts out of the water and opens; before it falls it hangs still */const a=Math.atan2(spot.x-G.sh.x,spot.z-G.sh.z),s=Math.sin(a),c=Math.cos(a),e=ss(wind*1.25);goal(G,[-.55+s*.55*e,mix(.1,1.72,e),mix(1.1,.72,e)],[s*.9+.1,mix(-.1,.46,e),c*.9],[-.25,1,-.35*e],.12+.62*e,9)}
  else if(n==='claw'&&(S==='strike'||S==='rest')&&spot){const jam=S==='rest'&&m.jam,back=S==='rest'?ss((t-(jam?m.len-.35:.45))/.35):0;if(back<.5){/* its points are in the ground there. The hand hangs over them, before his shoulder or beside it */held=true;const a=Math.atan2(spot.x-this.P.x,spot.z-this.P.z),near=cl(hyp(spot.x-this.P.x,spot.z-this.P.z)/3),s=Math.sin(a)*near,c=Math.cos(a)*near,D=V(s*.72,-.78,c*.72).normalize(),u=V(s*.6,.75,c*.6),q=basis(this.qb??=Qn(),D,u),X=V(CLAW.tip[0],0,CLAW.tip[1]).applyQuaternion(q),p=V(spot.x,spot.y-.10,spot.z).sub(X).sub(G.sh);goal(G,p.toArray(),D.toArray(),u.toArray(),S==='strike'?.25:.10,S==='strike'?24:60)}else goal(G,[-.72,.35,1.2],[.3,-.15,.95],[0,1,0],.3,7)}
  else if(n==='wave'&&S!=='rest')goal(G,S==='wind'?[-1.0,-.1,.5]:[-.7,.3,1.8],S==='wind'?[-.2,-.25,1]:[.15,.1,1],[0,1,0],.1,S==='strike'?18:6);
  else if(n==='roll'&&S!=='hunt')goal(G,[-.9,-.2,1.2],[-.3,-.3,.9],[0,1,0],.15,6);
  else{/* before him like a shutter, a hand over the ground */const e=bare?1:0;goal(G,[-.72-.1*e,-.22+br+.35*e+.1*this.shy,1.25-.25*e],[.42+L*.5,-.20+.22*e+br,.9],[0,1,0],.10+.22*e+.08*Math.max(0,Math.sin(T*.7)),6)}
  if(S!=='wake')this.out1=false;
  if(dead)goal(H,[.9,-.3,1.5],[-.3,-.05,1],[0,1,0],.2,6);else if(IS>0)goal(H,S==='wake'?[mix(.9,-.1,IS),mix(.1,.3,IS),mix(1.5,.1,IS)]:[-.1,.3,.1],[0,.0,1],[0,1,0],0,S==='wake'?20:8);
  else if(n==='shears'&&S==='wind'){const a=this.ya+m.w*.1;goal(H,[1.05,1.35*ss(wind*1.3)+.1,mix(1.2,-.35,ss(wind*1.3))],[Math.sin(a)-.20,-.10,Math.cos(a)],[.2,1,0],.05+.5*ss(wind*1.2),9)}
  else if(n==='shears'&&S==='strike')goal(H,[.0,-.15,2.75],[-.06,-.14,1],[0,1,0],.5*(1-ss((beat-.5)/.4))-.16*ss((beat-.5)/.4),34);
  else if(n==='shears'&&S==='rest'&&t<.45)goal(H,[.1,-.25,2.6],[-.05,-.16,1],[0,1,0],-.16,20);
  else if(n==='wave'&&S!=='rest')goal(H,S==='wind'?[1.1,-.1,.7]:[.5,.3,2.3],S==='wind'?[.2,-.25,1]:[-.1,.1,1],[0,1,0],.1,S==='strike'?18:6);
  else{const pick=Math.max(0,Math.sin(T*.55+1))**6*idle;goal(H,[.92,.02-br-.25*pick+(bare?.3:0),1.55-(bare?.35:0)],[-.34+L*.5,-.24-.15*pick+(bare?.25:0),.9],[0,1,0],.08+.14*Math.max(0,Math.sin(T*1.9))+(bare?.2:0),6)}
  this.limb(G,IN);this.limb(H,IS);void held}
 limb(A,inn){const o=A.o,n=A.n,sh=this.on(...o.at,A.sh),p=this.pa??=V();p.copy(A.p);const l1=o.arm,l2=o.wrist,c0=p.length(),c=cl(c0,Math.abs(l1-l2)+.05,l1+l2-.01);if(c0>1e-4)p.multiplyScalar(c/c0);else p.set(0,0,c);const P=this.pb??=V();P.copy(sh).add(p);
  /* the elbow: up and outward */const dir=p.clone().divideScalar(c),x=(l1*l1+c*c-l2*l2)/(2*c),h=Math.sqrt(Math.max(0,l1*l1-x*x)),out=V(n==='G'?-.75:.75,.8,-.1);out.addScaledVector(dir,-out.dot(dir)).normalize();const E=sh.clone().addScaledVector(dir,x).addScaledVector(out,h),q=this.qc??=Qn();
  basis(q,tx.clone().subVectors(E,sh),out.clone().add(UP));this.put(n+'arm',sh,q);basis(q,P.clone().sub(E),out.clone().add(UP));this.put(n+'wrist',E,q);basis(q,A.d,A.u);this.put(n+'palm',P,q);A.P??=V();A.P.copy(P);(A.q??=Qn()).copy(q);
  const hi=V(o.hinge[0],0,o.hinge[1]).applyQuaternion(q).add(P);this.put(n+'finger',hi,(this.qd??=Qn()).copy(q).multiply((this.qe??=Qn()).setFromAxisAngle(UP,A.open)));void inn}
 tip(A){return this.out(V(A.o.tip[0],0,A.o.tip[1]).applyQuaternion(A.q).add(A.P))}

 /* ---- eyes, feelers, mouth ---- */
 face(dt,T,jump,S,dead,g){const shy=Math.max(this.shy,S==='split'?1:0),look=cl(g.look||0,-1,1),q=this.qf??=Qn(),B=this.Q,d=V(),u=V();
  for(const k of[1,-1]){const n=k>0?'EyeL':'EyeR',tw=dead?0:.06*Math.sin(T*(1.1+.2*k)+k*2);d.set(.30*k+look*.45+tw,dead?.25:mix(.95,.25,shy),mix(.55,.95,shy)+.05*Math.sin(T*.8+k)).normalize().applyQuaternion(B);basis(q,d,u.set(0,1,-.4));this.put(n,this.on(.20*k,.16,mix(.86,.66,shy)),q,1.05)}
  /* the feelers ask everything round him, one after the other; when he shrinks they lie back */const V_=this.vel||{x:0,z:0},a=this.root.rotation.y,vx=V_.x*Math.cos(a)-V_.z*Math.sin(a),vz=V_.x*Math.sin(a)+V_.z*Math.cos(a),lg=this.lag,r=1-Math.exp(-dt*5);lg.x+=(-vx*.10-lg.x)*r;lg.z+=(-vz*.08-lg.z)*r;
  for(const k of[1,-1]){const p=this.on(.30*k,.14,.92),c=k>0?'FL':'FR',ph=T*(.9+.13*k)+k*1.7;for(let i=0;i<8;i++){const e=i/7,sw=dead?0:Math.sin(ph-e*1.9);d.set(k*(.55+.5*e+.35*sw)+lg.x*e*2+look*.3,dead?.35-1.1*e:mix(.85-.95*e*e+.28*Math.sin(ph*1.6-e*2.4),.5,shy),mix(1.0-.25*e+.25*Math.cos(ph*.7-e),-.9,shy*e)+lg.z*e*3).normalize().applyQuaternion(B);basis(q,d,UP);this.put(c+i,p,q);p.addScaledVector(d,.30);if(dead)p.y=Math.max(p.y,-this.root.position.y+this.y(this.root.position.x,this.root.position.z)+.06)}}
  for(let i=0;i<4;i++){const k=i%2?-1:1,o=i>>1,s=dead?0:Math.sin(T*(6.5+o)+i*1.6);d.set(-k*.25+.16*s*k,-.75+.18*s,.65).normalize().applyQuaternion(B);basis(q,d,V(0,.6,.8));this.put('M'+i,this.on((.12+.12*o)*k,-.14,.98-.06*o),q)}}

 /* ---- the soft back: in the stone it runs back into the hollow; without the stone it comes after him over the ground ---- */
 back(dt,jump,T,dead){const m=this.m,Y=this.tail,q=this.qg??=Qn(),z=V(),bare=!m.stands_&&m.f.state!=='sleep'||m.bare,p=this.on(0,.02,-.42,Y[0]),L_=.46;if(bare){const W=this.trail??=Array.from({length:7},()=>V()),fresh=!this.loose;this.loose=true;const P0=this.out(p),B=V(0,-.10,-1).applyQuaternion(this.Q),a=this.root.rotation.y,bx=B.x*Math.cos(a)+B.z*Math.sin(a),bz=B.z*Math.cos(a)-B.x*Math.sin(a);W[0].copy(P0);
   for(let i=1;i<7;i++){if(fresh||jump)W[i].set(W[i-1].x+bx*L_,W[i-1].y,W[i-1].z+bz*L_);const e=i/6,wag=dead?0:Math.sin(T*5-e*3)*.10*e;z.copy(W[i]).sub(W[i-1]);z.y=0;const l=z.length()||1;z.divideScalar(l);const k=1-Math.exp(-dt*(3.5-2*e));z.x+=(bx+bz*wag-z.x)*k;z.z+=(bz-bx*wag-z.z)*k;const gy=this.y(W[i].x,W[i].z)+mix(.66,.50,e),y=mix(W[i-1].y,gy,.45)+.05*e*Math.sin(T*2.1-e*2)*(dead?0:1);const dy=cl(y-W[i-1].y,-.25,.25);z.normalize().multiplyScalar(Math.sqrt(L_*L_-dy*dy));W[i].set(W[i-1].x+z.x,W[i-1].y+dy,W[i-1].z+z.z);this.into(W[i],Y[i])}}
  else{this.loose=false;const ho=V(this.sx*.9,1.42,AT.neck-1.5),f=V(0,.04,1).applyQuaternion(this.Q);for(let i=1;i<7;i++){z.subVectors(Y[i-1],ho);if(Y[i-1].z<AT.neck-.9)z.set(0,0,1);else z.normalize().lerp(f,Math.max(0,1-i*.4));const sag=this.fw>.6?.05*Math.sin(T*7-i)*.8:0;z.y+=sag+(this.fw>.6&&i<4?.16-.07*i:0);z.normalize();Y[i].copy(Y[i-1]).addScaledVector(z,-L_)}}
  for(let i=0;i<6;i++){basis(q,z.subVectors(Y[i],Y[i+1]),UP);const s=(1.16+.42*Math.sin(Math.min(1,(i+.6)/3.4)*PI/2)-.10*Math.max(0,i-3))*(1+(dead?0:.03*Math.sin(T*2.4-i*.7)));this.put('B'+i,Y[i],q,s,1)}}

 /* ---- for the blows ---- */
 marks(){for(const l of this.legs)if(l.j){const e=l.j.matrixWorld.elements;e[12]=l.p.x;e[13]=l.p.y+.12+(l.inn>.5?9:0);e[14]=l.p.z}const A=this.at,set=(n,p,r)=>{const o=this.out(p,tx),a=A[n]??=[0,0,0,0];a[0]=o.x;a[1]=o.y;a[2]=o.z;a[3]=r};set('body',this.P,.95);A.enemy=A.body;for(const l of this.legs){const k=V().lerpVectors(l.knee,l.ankle,.75);set(l.n,k,.34)}set('claw',V(.1,0,1.3).applyQuaternion(this.claw.q).add(this.claw.P),.62);set('shears',V(0,0,1.1).applyQuaternion(this.shears.q).add(this.shears.P),.42);set('back',this.tail[2],.58);set('back2',this.tail[4],.5);
  for(const [n,z,r] of[['stone',-1.9,2.1],['stone2',-3.35,1.5]])if(this.m.stands_||this.m.f.state==='sleep'&&!this.m.bare){const p=V(0,2,z).applyMatrix4(this.head.root.matrixWorld);A[n]=[p.x,p.y,p.z,r]}else delete A[n]}
}
