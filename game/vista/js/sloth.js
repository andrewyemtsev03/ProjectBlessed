// THE MOSS SLOTH AS ITS RULES WANT IT: createSloth({assets}), the body that js/fight-great.js plugs in. 5 m long, 4.5 m high when it stands, built by tools/vista/world-foes/sloth/make.py. NOTHING OF IT IS A CLIP: its back is a chain of eight joints that grows out of the hips, and what they begin runs up through it, each joint later than the one before. Nothing here decides who is hurt.
//   WHAT IS ITS OWN: IT IS A PIECE OF THE FOREST, AND IT IS TAKEN OFF IT. Fourteen cushions of moss with their ferns grow on its back (M0..M13). For every fourteenth of its health one comes off, falls where it was struck, and stays lying there. How it stands with it one reads off its back: a green hill at first, a bare brown beast at last
//   events: foot_down {x,z,v}   moss {x,z} a cushion lies on the ground   sets {x,z} a hand is set down   holds, breathes: its breath, asleep
import * as THREE from 'three';import {loadFoe} from '../assets/shore/foes/body.js';import {CUSHIONS,SLOTH} from './sloth-rules.js';
const WHERE=new URL('../assets/world/foes/',import.meta.url).href,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Qn=()=>new THREE.Quaternion(),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,hyp=Math.hypot,PI=Math.PI,m4=new THREE.Matrix4(),tx=V(),ty=V(),tz=V(),UP=V(0,1,0),q1=Qn(),q2=Qn(),inv=Qn(),FAR=30;
const along=(q,d,up)=>{tz.copy(d).normalize();tx.crossVectors(up,tz);if(tx.lengthSq()<1e-6)tx.set(1,0,0);tx.normalize();ty.crossVectors(tz,tx);return q.setFromRotationMatrix(m4.makeBasis(tx,ty,tz))};
/* from the hips to the head: the joints and how far it is from each to the next */const JO=['Hips','S1','S2','S3','N1','N2','Head'],LEN=[.70,.70,.65,.45,.45,.45],ARM=[.95,1.05],LEG=[.72,.62];
/* hy, hz: where the hips are, over the ground and ahead of its middle. p: how steeply each joint of the back points up, t: the root of its tail */
const P_={
 sleep:{hy:.84,hz:-.75,p:[.02,-.04,-.20,-.46,-.52,-.18,.10],t:-.10,curl:1},
 walk:{hy:1.26,hz:-.95,p:[.20,.15,.02,-.06,.12,.22,-.30],t:-.55},
 gets:{hy:1.36,hz:-.90,p:[-.12,-.20,-.28,-.34,-.40,-.20,-.10],t:-.2},
 stand:{hy:1.40,hz:-.45,p:[1.02,1.10,1.10,.98,.66,.40,-.20],t:.35},
 mows:{hy:1.28,hz:-.55,p:[.56,.60,.56,.42,.30,.30,-.15],t:.10},
 swings:{hy:1.22,hz:.15,p:[.30,.28,.18,.06,.02,.10,-.10],t:-.1},
 /* while its hands are stuck he stands between them: the chest stays back, the neck goes straight up and the head to one side, over its own arm */holds:{hy:1.20,hz:-.15,p:[.12,.06,-.04,-.02,1.00,1.22,.10],t:-.3},
 lifts:{hy:1.46,hz:-.75,p:[-.46,-.36,-.20,-.02,.22,.36,.10],t:-.05},
 sits:{hy:.80,hz:-1.10,p:[.34,.36,.32,.24,.24,.24,-.20],t:.15},
 reels:{hy:1.16,hz:-1.0,p:[.34,.34,.22,.05,-.2,-.25,-.4],t:-.4},
 dead:{hy:.80,hz:-.75,p:[-.02,-.07,-.20,-.34,-.34,-.12,-.06],t:-.15}};
const ORDER=[7,1,12,4,10,2,8,0,13,5,9,3,11,6];
export async function createSloth({assets}={}){return new Body(await loadFoe({assets,kind:'sloth',from:WHERE,feel:{porous:0,vary:.16,rough:1,cloth:0}}))}
class Body{
 constructor(b){this.b=b;for(const k of['root','bones','points','mesh','meshes','bend'])this[k]=b[k];this.skins={sloth:[b.mesh.material]};this.clips=['idle','walk','turn_l','turn_r','sleep','wake','mow_wind','mow','mow2_wind','mow2','pull_wind','pull','sit_wind','sit','rest','reel','held','die'];this.length=1;this.height=4.6;this.radius=1;this.fn=[];this.T=3;this.g={};this.at={};this.kick=V();this.fresh=true;
  const names=Object.keys(b.bones),R=n=>b.rest[names.indexOf(n)];this.p=P_.sleep.p.slice();this.y=new Array(7).fill(0);this.o={};this.P=JO.map(()=>V());this.Q=JO.map(()=>Qn());this.D=JO.map(()=>V());this.TP=V();this.TQ=Qn();
  /* each cushion between two joints of the back, as the skin under it is */const Z=['Tail',...JO];this.moss=Array.from({length:CUSHIONS},(_,i)=>{const r=R('M'+i);let k=0;while(k<Z.length-2&&R(Z[k+1]).z<r.z)k++;const a=R(Z[k]),c=R(Z[k+1]),t=ss((r.z-a.z)/(c.z-a.z));return{i,k,t,a:r.clone().sub(a),c:r.clone().sub(c),out:V(r.x,r.y,0).normalize(),p:V(),q:Qn(),fell:null}});
  this.limbs=[['L',1,0],['R',-1,0],['L',1,1],['R',-1,1]].map(([n,k,leg],i)=>({n,k,leg,i,p:V(),from:V(),t:1,T:.6,w:0,g:V(),h:V(0,0,1),u:V(0,1,0),hp:V()}))}
 on(f){this.fn.push(f)}onEvent(f){this.fn.push(f)}say(n,d){for(const f of this.fn)f(n,d)}
 set ground(f){this.floor=f}get ground(){return this.floor}
 enter(W){this.world=W;W.join(this.b);W.own?.known?.(this.root);this.cam=W.cam||globalThis.VISTA?.rig?.cam||null}
 play(n){this.now=n;return 1}guide(g){this.g=g}told(){}
 flinch(k,x=0,z=0,w=1){const y=this.root.rotation.y,s=Math.sin(y),c=Math.cos(y),q=Math.min(1.2,w)*.07;this.kick.x+=(x*c-z*s)*q;this.kick.z+=(x*s+z*c)*q;this.struck=[x,z]}
 reset(){this.fresh=true;if(!this.m||this.m.f.hp>=SLOTH.hp)for(const c of this.moss)c.fell=null}
 set(n,p,q,s=1){const o=this.bones[n];o.position.copy(p);o.quaternion.copy(q);o.scale.setScalar(s)}
 update(dt){this.T+=dt;const m=this.m,f=m.f,S=f.state,n=f.move,T=this.T,F=this.floor||(()=>0),R=this.root,jump=this.fresh,o=this.o,to=(k,z,r)=>o[k]=jump||o[k]===undefined?z:mix(o[k],z,1-Math.exp(-dt*r)),u=S==='wind'?f.st/(m.T||1):0,out=S==='strike'?cl(f.st/(m.out||.3)):0,done=S==='rest'?f.st/(m.len||1):0,side=m.side||1,dead=S==='die';
  const yaw=R.rotation.y,s=Math.sin(yaw),c=Math.cos(yaw),P0=R.position;
  /* ---- what it does: a pose, how fast it goes there, how much later each joint of the back follows the one before, and what its arms do */
  let E=P_.walk,r=3,late=.10,aside=0,tw=0/* it turns in the back, + to its left */,roll=0,arms=null,dy=0;const sway=Math.sin(T*.9);
  if(S==='sleep'){E=P_.sleep;r=1.6}
  else if(S==='wake'){const k=f.st/SLOTH.wake;/* the hind part first, then the rest of it after it */E=k<.45?P_.gets:k<.80?P_.stand:P_.walk;r=k<.45?2.6:2.9;late=.06;if(k>.45&&k<.8)arms='hang'}
  else if(n==='mow'||n==='mow2'){if(S==='wind'){E=P_.mows;tw=side*.30*ss(u*1.6);roll=-side*.10;r=n==='mow2'?6:3.6;arms='wide'}else if(S==='strike'){E=P_.swings;const a=m.hit?m.hit.lead??side*1.3:0;tw=a*.34;r=30;late=.02;arms='sweep'}else if(done<.72){E=P_.swings;tw=-side*.36*(1-ss(done));r=6;arms='swept'}}
  else if(n==='pull'){if(S==='wind'){E=P_.stand;r=u>.8?9:3.0;arms='up';dy=.10*ss(u*1.3)+(u>.8?.06:0)}else if(S==='strike'){E=P_.holds;r=30;late=.01;arms='down'}else if(done<.90){E=P_.holds;r=8;arms='down';aside=m.aside||1;/* it pulls, and they do not come */const q=done>.35?Math.sin(T*9)*.05:0;dy=q;tw=.05*Math.sin(T*4.3)*(done>.35?1:0)}}
  else if(n==='sit'){if(S==='wind'){E=P_.lifts;r=3.2;roll=.06*Math.sin(T*5)*cl(u*2-1)}else if(S==='strike'){E=P_.sits;r=26;late=.03}else if(done<.66){E=P_.sits;r=8}}
  else if(S==='stagger'||S==='seized'||S==='dazed'){E=P_.reels;r=7;roll=.07*Math.sin(T*6);tw=.14*Math.sin(T*3.1)}
  if(dead){E=P_.dead;r=f.st<.5?1.4:3.4;roll=.05;late=.05}
  const sp=Math.min(3,hyp(f.vx||0,f.vz||0)),walk=S==='hunt'||S==='home'?cl(sp/.8+Math.abs(m.w||0)*.8):0;this.ph=(this.ph||0)+dt*(1.5+sp*1.5)*walk;const w_=Math.sin(this.ph)*walk;roll+=w_*.07;tw+=w_*.06;
  /* its breath: slow through a wide nose; near him it holds it, and that is the warning */const hold=S==='sleep'&&m.held_;if(S==='sleep'){if(hold!==this.hold_){this.hold_=hold;if(hold)this.say('holds',{})}}else this.hold_=false;const bp=(this.bp=(this.bp||0)+dt*(S==='sleep'?hold?0:1.25:2.3)),br=dead?-.02:hold?to('br',.95,4):to('br',Math.sin(bp),S==='sleep'?6:9);if(S==='sleep'&&!hold&&Math.cos(bp)>0!==this.in_){this.in_=Math.cos(bp)>0;this.say('breathes',{in:this.in_})}
  const amp=dead?0:S==='sleep'?.050:S==='wind'&&n==='pull'?.07*ss(u*1.4):.022,belly=1+br*amp;
  to('hy',E.hy+dy+Math.abs(w_)*.035,r*1.25);to('hz',E.hz,r*1.2);to('t',E.t+.05*sway,r);to('roll',roll,r);to('curl',(E.curl||0),S==='sleep'?2:2.2);this.kick.multiplyScalar(Math.exp(-dt*5));
  const look=S==='sleep'||dead?0:cl(this.g.look??0,-1.2,1.2);
  for(let i=0;i<7;i++){const rr=r*Math.max(.3,1-late*i),e=jump?1:1-Math.exp(-dt*rr);this.p[i]+=(E.p[i]-this.p[i])*e;const yw=tw*(i===0?.12:i<4?.30:i<6?.14:.06)*(i?1:1)+(i>3&&S!=='strike'?look*[0,0,0,0,.16,.20,.36][i]:0)+aside*[0,0,0,0,.45,.50,.50][i]+o.curl*[0,.10,.26,.46,.70,.72,.60][i];this.y[i]+=(yw-this.y[i])*(jump?1:1-Math.exp(-dt*(S==='strike'?40:rr*1.3)))}
  /* the back, out of the hips */const B=V(this.kick.x-o.curl*.25,o.hy,o.hz+this.kick.z),d=V(),up=V();let a=0;for(let i=0;i<7;i++){a+=this.y[i];const p=this.p[i]+(i===6?0:0),q=o.roll*(1-i*.1);d.set(Math.sin(a)*Math.cos(p),Math.sin(p),Math.cos(a)*Math.cos(p));up.set(-Math.sin(a)*Math.sin(p),Math.cos(p),-Math.cos(a)*Math.sin(p)).applyAxisAngle(d,q);this.D[i].copy(d);along(this.Q[i],d,up);if(i===0)this.P[0].copy(B);else this.P[i].copy(this.P[i-1]).addScaledVector(this.D[i-1],LEN[i-1]);this.set(JO[i],this.P[i],this.Q[i],i<4?belly:1)}
  this.TP.copy(this.P[0]).addScaledVector(this.D[0],-.66);{const t=o.t;d.set(0,Math.sin(t),Math.cos(t));up.set(0,Math.cos(t),-Math.sin(t));along(this.TQ,d,up);this.set('Tail',this.TP,this.TQ,1)}
  this.limb(dt,{S,n,m,f,F,s,c,sp,arms,side,u,out,done,dead,jump,r,E,o});
  R.updateMatrixWorld(true);this.garden(dt,m,F,R);
  const Z=(id,w)=>{const e=this.at[id]??=[0,0,0,.45];tx.copy(w).applyMatrix4(R.matrixWorld);e[0]=tx.x;e[1]=tx.y;e[2]=tx.z};if(S!=='sleep')Z('head',V().copy(this.P[6]).addScaledVector(this.D[6],.45));else delete this.at.head;
  this.b.step(jump);this.fresh=false;if(this.cam){const thin=this.cam.position.distanceTo(P0)>FAR-(this.thin?2:0);if(thin!==this.thin){this.thin=thin;this.b.far(thin)}}}
 // two arms to the ground and two short legs. Each stands where it was set until the body has gone too far on
 limb(dt,{S,n,m,f,F,s,c,sp,arms,side,u,out,done,dead,jump,r,o}){const P0=this.root.position,L=this.limbs,low=S==='sleep'||dead,world=(x,z)=>{const X=P0.x+x*c+z*s,Z=P0.z-x*s+z*c;return[X,F(X,Z)??P0.y,Z]},local=w=>{const x=w.x-P0.x,z=w.z-P0.z;return V(x*c-z*s,w.y-P0.y,x*s+z*c)};let busy=-1;for(const l of L)if(l.t<1)busy=l.i;
  for(const l of L){const k=l.k,S3=this.P[3],hz=o.hz;let x,z;if(l.leg){x=low?.86:.80;z=hz+(low?.35:n==='sit'&&S!=='wind'?.75:.18)}else{x=S==='sleep'?.52:dead?.95:n==='pull'?.9:.92;z=S==='sleep'?S3.z+.05:dead?S3.z+.6:Math.max(S3.z+.62,1.25)}
   const [X,Y,Z]=world(k*x,z),err=hyp(X-l.p.x,Z-l.p.z),fast=S==='strike'||S==='wake';if(jump){l.p.set(X,Y,Z);l.t=1}else if(l.t>=1&&err>(fast?.5:.36)&&(busy<0||busy===3-l.i||err>1.1)){l.from.copy(l.p);l.t=0;l.T=cl(.85/(sp+.8),.26,.62);busy=l.i}
   if(l.t<1){l.t=Math.min(1,l.t+dt/l.T);l.p.lerpVectors(l.from,V(X,Y,Z),ss(l.t));l.p.y+=Math.sin(PI*l.t)*(l.leg?.20:.30);if(l.t>=1&&(l.leg||!l.w))this.say(l.leg?'foot_down':'sets',{x:l.p.x,z:l.p.z,v:.6})}
   const g=local(l.p),sh=V(),h=V(),up=V(),pole=V(),tgt=V();
   if(l.leg){sh.set(k*.58,-.30,.02).applyQuaternion(this.Q[0]).add(this.P[0]);tgt.set(g.x,g.y+.17,g.z);h.set(-k*.34,low?.05:-.02,1);up.set(k*.42,1,0);pole.set(k*.7,.15,low?1:.8);this.two(l,sh,tgt,LEG,pole,h,up,'Thigh','Shin','Foot');continue}
   sh.set(k*.58,-.16,-.02).applyQuaternion(this.Q[3]).add(S3);tgt.set(g.x,g.y+.24,g.z);h.set(-k*.30,-.12,1);up.set(k*.45,1,0);pole.set(k*.9,.35,-.5);let w=0,rate=jump?99:r*1.1;const G=l.g,mine=k===side,A=V(),Ah=V(),Au=V();
   if(arms==='wide'&&mine){/* far out to the side, and it waits there */const e=ss(u*1.5);A.set(k*mix(1.6,2.95,e),mix(1.2,2.05,e),S3.z-.35*e);Ah.set(k,.10,-.25);Au.set(0,.25,-1);w=1}
   else if(arms==='sweep'&&mine||arms==='swept'&&k===side){const a=arms==='sweep'?m.hit?.lead??0:-side*1.3+side*.25*ss(done*1.5),R_=4.1;A.set(Math.sin(a)*R_,arms==='sweep'?.85:.55,Math.cos(a)*R_);Ah.set(Math.sin(a),-.10,Math.cos(a));Au.set(Math.cos(a)*side,.15,-Math.sin(a)*side);w=1;rate=arms==='sweep'?60:10}
   else if(arms==='hang'){A.set(k*.95,S3.y-1.35,S3.z+.55);Ah.set(0,-1,.35);Au.set(0,.3,1);w=1}
   else if(arms==='up'){const e=ss(u*1.5);A.set(k*mix(1.0,.85,e),S3.y+mix(-.6,1.95,e)+.05*Math.sin(this.T*3+k),S3.z+mix(.7,-.05,e));Ah.set(k*.05,mix(-.3,1,e),mix(1,.10,e));Au.set(0,mix(1,.1,e),mix(0,-1,e));w=1}
   else if(arms==='down'){const q=m.two?.[k>0?0:1];if(q)this['stuck'+l.n]=[q.x,q.z];const e=this['stuck'+l.n],y=e?F(...e)??P0.y:P0.y,t=e?local(V(e[0],y,e[1])):V(k*1.15,0,3);A.set(t.x,t.y+.62+(done>.35?.04*Math.sin(this.T*9):0),t.z-.34);Ah.set(0,-.86,.5);Au.set(0,.5,.86);w=1;rate=60}
   l.w=jump?w:mix(l.w,w,1-Math.exp(-dt*(w?Math.max(5,rate*.6):3.2)));if(w){const e=jump||l.w<.02?1:1-Math.exp(-dt*rate);G.lerp(A,e);l.h.lerp(Ah,e);l.u.lerp(Au,e)}
   const e=ss(l.w);tgt.lerp(G,e);h.lerp(l.h,e);up.lerp(l.u,e);this.two(l,sh,tgt,ARM,pole,h,up,'Up','Fore','Hand')}}
 two(l,sh,t,[a,b],pole,h,up,A,B,C){const d=t.clone().sub(sh),D=cl(d.length(),.30,(a+b)*.995);d.normalize();pole.addScaledVector(d,-pole.dot(d)).normalize();const ca=cl((a*a+D*D-b*b)/(2*a*D),-1,1),kn=sh.clone().addScaledVector(d,a*ca).addScaledVector(pole,a*Math.sqrt(1-ca*ca)),e=sh.clone().addScaledVector(d,D);along(q1,kn.clone().sub(sh),pole);this.set(A+l.n,sh,q1);along(q1,e.clone().sub(kn),pole);this.set(B+l.n,kn,q1);along(q1,h,up);this.set(C+l.n,e,q1);l.hp.copy(e)}
 // the cushions: laid on the skin between the two joints they grow over, or where they fell
 garden(dt,m,F,R){const J=[['TP','TQ'],...JO.map((_,i)=>i)],P=k=>k?this.P[k-1]:this.TP,Q=k=>k?this.Q[k-1]:this.TQ,left=m.f.dead?Math.max(0,this.moss.filter(c=>!c.fell).length-(m.f.st<.1?2:0)):m.cushions;void J;
  for(const c of this.moss){if(c.fell)continue;c.p.copy(c.a).applyQuaternion(Q(c.k)).add(P(c.k)).lerp(V().copy(c.c).applyQuaternion(Q(c.k+1)).add(P(c.k+1)),c.t);c.q.copy(Q(c.k)).slerp(Q(c.k+1),c.t);this.set('M'+c.i,c.p,c.q)}
  let on=this.moss.filter(c=>!c.fell);for(let g=0;on.length>left&&g<3;g++){/* the next one: on the side he struck */const w=this.struck,yaw=R.rotation.y,x=w?-(w[0]*Math.cos(yaw)-w[1]*Math.sin(yaw)):0,z=w?-(w[0]*Math.sin(yaw)+w[1]*Math.cos(yaw)):0,best=on.sort((a,b)=>b.p.x*x+(b.p.z+.3)*z*.7-ORDER.indexOf(b.i)*.09-(a.p.x*x+(a.p.z+.3)*z*.7-ORDER.indexOf(a.i)*.09))[0],o=V().copy(best.out).applyQuaternion(best.q).transformDirection(R.matrixWorld);if(this.fresh){best.fell={p:V(0,-50,0),q:Qn(),t:9,down:true}}else best.fell={p:best.p.clone().applyMatrix4(R.matrixWorld),q:R.quaternion.clone().multiply(best.q),v:V(o.x*1.9,1.0+o.y*1.2,o.z*1.9),w:V(o.z,0,-o.x).multiplyScalar(2.6),t:0,down:false};on=on.filter(c=>c!==best)}
  inv.copy(R.quaternion).invert();for(const c of this.moss){const q=c.fell;if(!q)continue;if(!q.down){q.v.y-=9.8*dt;q.p.addScaledVector(q.v,dt);q.t+=dt;const a=q.w.length()*dt;if(a>0)q.q.premultiply(q2.setFromAxisAngle(tx.copy(q.w).normalize(),a));/* it comes down on its roots */const u=V().copy(c.out).applyQuaternion(q.q);q2.setFromUnitVectors(u,UP);q.q.premultiply(q1.identity().slerp(q2,1-Math.exp(-dt*(2+q.t*9))));const y=(F(q.p.x,q.p.z)??R.position.y)+.02;if(q.p.y<=y&&q.v.y<0){q.p.y=y;q.down=true;q.q.premultiply(q2.setFromUnitVectors(V().copy(c.out).applyQuaternion(q.q),UP));this.say('moss',{x:q.p.x,z:q.p.z})}}
   this.set('M'+c.i,V().copy(q.p).sub(R.position).applyQuaternion(inv),q1.multiplyQuaternions(inv,q.q))}}
 still(){this.root.updateMatrixWorld(true);this.b.step(false)}
}
