// The Beast's venom on the hero (gpu/foes/scorpion-fx.js makes one). It has no clock of its own: it is on him at its full strength for as long as the rule takes health from him (S.venom, from js/scorpion-rules.js: poison), and off him when the rule ends it.
//  runs    over skin, leather and cloth, downward, in strings that wander: black green and wet, yellow green only where a string runs thin
//  drops   off his hands, elbows and the edge of his clothes, more as it bites (every half second); a roll flings them all off
//  vapour  thin, from his shoulders
import {Vector3} from 'three';
import {uniform,vec3,mix,smoothstep,float,normalize} from 'three/tsl';
const R=Math.random,pn=()=>R()*2-1,some=n=>{const m=n|0;return m+(R()<n-m?1:0)},FROM=['LeftHand','RightHand','LeftHand','RightHand','LeftForeArm','RightForeArm','Spine1','Hips'];
export class VenomWear{
 constructor(hero,fx){
  this.hero=hero;this.fx=fx;this.k=uniform(0);this.t=uniform(0);this.at=uniform(new Vector3());this.turn=uniform(new Vector3(0,0,1));this.p=new Vector3();this.beat=0;this.was=0;this.age=0;
  for(const mesh of hero.root.children){const m=mesh.material;if(!mesh.isMesh||!mesh.userData.own||!m?.again||mesh.name==='hero_sword')continue;const paint=m.userData.o.paint;m.again({paint:q=>{paint?.(q);this.stains(q)}})}
 }
 // where a point lies on him: metres from his feet, turned with him, so that a string stays on the side it runs down
 stains({al,ro,me,N,P,G,PN,n3}){
  const d=P.sub(this.at).toVar(),x=d.x.mul(this.turn.z).sub(d.z.mul(this.turn.x)).toVar(),z=d.x.mul(this.turn.x).add(d.z.mul(this.turn.z)).toVar();
  const way=n3(vec3(x.mul(.9),d.y.mul(.9),z.mul(.9))).rg.sub(.5).mul(.09).toVar();/* they wander */
  const run=n3(vec3(x.add(way.x).mul(2.7),d.y.mul(.10).add(this.t.mul(.022)),z.add(way.y).mul(2.7))).g.toVar(),fine=n3(vec3(x.add(way.y).mul(4.6),d.y.mul(.20).add(this.t.mul(.065)).add(.4),z.add(way.x).mul(4.6))).r.toVar(),skin=n3(PN.mul(3.1)).g.toVar();
  /* thickest over shoulders and chest, in strings below */const high=smoothstep(.35,1.45,d.y).mul(.035),s=run.mul(.62).add(fine.mul(.28)).add(skin.mul(.06)).add(.02).add(high).toVar();
  const edge=smoothstep(.685,.702,s).mul(this.k).toVar(),deep=smoothstep(.692,.722,s).toVar();
  al.assign(mix(al,mix(vec3(.072,.118,.018),vec3(.007,.026,.007),deep),edge.mul(.95)));/* the light runs along the middle of a string, as on anything wet */al.addAssign(vec3(.15,.20,.085).mul(smoothstep(.775,.79,s).mul(smoothstep(.815,.80,s))).mul(smoothstep(.35,.7,skin.add(fine.sub(.5)))).mul(this.k));ro.assign(mix(ro,mix(float(.34),.13,deep),edge));me.assign(mix(me,float(.25),edge));
  /* it stands up a little and fills the weave: smooth, with a rounded side that catches the light */N.assign(normalize(mix(N,normalize(G.add(vec3(fine.sub(.5),0,skin.sub(.5)).mul(.35))),edge.mul(.8))));
 }
 drop(x,y,z,vx,vy,vz,s){const h=Math.max(.05,y-this.hero.p.y);this.fx.put(x,y,z,vx,vy,vz,s,(vy+Math.sqrt(vy*vy+19.6*h))/9.8+.02,1,2.2)}
 // k: what is left of it, 1 to 0, or nothing. Only whether there is any counts for how strong it shows
 step(k,dt){
  const H=this.hero,on=k>0&&H.root.visible;if(!(dt>0))return;this.t.value=(this.t.value+dt)%1000;this.at.value.copy(H.p);const yaw=H.shown??H.yaw??0;this.turn.value.set(Math.sin(yaw),0,Math.cos(yaw));
  if(on){this.age+=dt;const b=Math.ceil(k*8-1e-4);if(k>this.was)this.age=Math.min(this.age,.0);else if(b!==this.bite)this.beat=1;this.bite=b}
  else if(this.was>0&&this.was>.03&&H.root.visible)/* shaken off before its time */for(let i=70;i--;){const a=R()*6.283,s=Math.sin(a),c=Math.cos(a),v=1.6+2.6*R();this.drop(H.p.x+s*.3,H.p.y+.3+1.1*R(),H.p.z+c*.3,s*v,.6+1.8*R(),c*v,.010+.012*R())}
  this.was=on?k:0;this.k.value+=((on?1:0)-this.k.value)*(1-Math.exp(-dt*(on?11:22)));if(this.k.value<.004&&!on){this.k.value=0;this.age=0;return}if(!on)return;
  this.beat*=Math.exp(-dt*7);const q=this.p,m=H.modelScale||1,vx=(H.v?.x||0)*.35,vz=(H.v?.z||0)*.35;
  for(let i=some(dt*(34+110*this.beat));i--;){const b=H.b?.[FROM[R()*FROM.length|0]];if(!b)continue;q.setFromMatrixPosition(b.matrixWorld).sub(H.p).multiplyScalar(m).add(H.p);const body=b.name==='Spine1'||b.name==='Hips',a=R()*6.283,r=body?.24+.10*R():.05;this.drop(q.x+Math.sin(a)*r,q.y-(body?.1+.35*R():.03),q.z+Math.cos(a)*r,vx+pn()*.18,-.1,vz+pn()*.18,.009+.011*R())}
  for(let i=some(dt*(10+8*this.beat));i--;){const a=R()*6.283,r=.16+.16*R();this.fx.put(H.p.x+Math.sin(a)*r,H.p.y+1.1+.7*R(),H.p.z+Math.cos(a)*r,vx+pn()*.10,.30+.25*R(),vz+pn()*.10,.20+.14*R(),1+.5*R(),.13,-2)}
 }
}
