// The hero in this fight only. Stains follow the garment UVs through cloth
// simulation. The existing surface pass still supplies all light and shadows.
import {Vector3} from 'three';
import {uniform,vec3,mix,smoothstep,float} from 'three/tsl';
import {LICK,SPARK,RIME} from './serpent-bits.js';
const MIST=7,SMOKE=8,R=Math.random;
export class Wear{
 constructor(hero){
  this.hero=hero;this.ice=uniform(0);this.char=uniform(0);this.p=new Vector3();
  for(const mesh of hero.root.children){
   const m=mesh.material;
   if(!mesh.isMesh||!mesh.userData.own||!m?.again||mesh.name==='hero_sword')continue;
   const paint=m.userData.o.paint;
   m.again({paint:q=>{paint?.(q);this.stains(q)}})
  }
 }
 stains({al,ro,me,PN,N,n3}){
  const grain=n3(PN.mul(5.4)).r.toVar(),fold=n3(PN.mul(.89)).g.toVar();
  const soot=smoothstep(.32,.68,fold.add(grain.sub(.5).mul(.5))).mul(this.char).toVar();
  al.mulAssign(soot.mul(-.84).add(1));ro.assign(mix(ro,float(.94),soot));
  const ridge=grain.mul(.44).add(fold.mul(.56)).add(N.y.mul(.11)).toVar();
  const rime=smoothstep(.84,1.09,ridge.add(this.ice.mul(.49))).mul(smoothstep(0,.35,this.ice)).toVar();
  al.assign(mix(al,vec3(.27,.44,.56).mul(grain.mul(.65).add(.49)),rime.mul(.79)));
  ro.assign(mix(ro,float(.73),rime));me.mulAssign(rime.oneMinus())
 }
 step(fx,dt,t){
  const H=this.hero,a=fx.s.affliction,B=fx.bits;
  this.ice.value=a?.ice||0;this.char.value=a?.scorch||0;
  if(!a||!(dt>0)||!H.b?.Head||!H.root.visible)return;
  const sn=Math.sin(H.shown??H.yaw),cs=Math.cos(H.shown??H.yaw),at=bone=>this.p.setFromMatrixPosition(bone.matrixWorld).sub(H.p).multiplyScalar(H.modelScale||1).add(H.p);
  if(a.ice>.06){
   const p=at(H.b.Head),beat=(t%1.36)/1.36;
   for(let i=fx.rate('exhale',beat<.33?43*a.ice:0,dt);i--;){
    const v=1.3+R()*.7;
    B.throw(MIST,p.x+.18*sn,p.y+.045,p.z+.18*cs,H.v.x*.38+sn*v+R()*.45-.225,.18+R()*.36,H.v.z*.38+cs*v+R()*.45-.225,.44+.22*R(),.17+.08*R())
   }
  }
  if(a.fire>0){
   for(let i=fx.rate('coatFire',168*a.fire,dt);i--;){
    const high=R()<.55,p=at(high?H.b.Spine2:H.b.Hips),x=(R()<.5?-1:1)*(.16+.18*R()),z=R()*.26-.35;
    const r=R(),kind=r<.23?SMOKE:r<.30?SPARK:LICK;
    B.throw(kind,p.x+cs*x+sn*z,p.y+(high?.16:-.18)+R()*.16,p.z-sn*x+cs*z,H.v.x*.66,.48+R()*.72,H.v.z*.66,kind===LICK?.21+R()*.11:.5+R()*.3,kind===LICK?(.19+.155*R())*a.fire:kind===SMOKE?.34:.005)
   }
  }
  // The last intake pulls flecks in through the open jaws.
  for(const h of fx.s.heads)if(h.act==='breath'&&h.t>.2&&!h.breath.on&&h.t<.95){
   for(let i=fx.rate('draw'+h.e,115*h.throat,dt);i--;){
    const p=h.mouth,d=h.dir,x=d.x*.86+R()-.5,y=d.y*.86+R()-.5,z=d.z*.86+R()-.5;
    B.throw(h.e?SPARK:RIME,p.x+x,p.y+y,p.z+z,-x*5,-y*5,-z*5,.23,.009+R()*.008)
   }
  }
 }
}
