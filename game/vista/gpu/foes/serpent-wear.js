// The hero in this fight only. Stains follow the garment UVs through cloth
// simulation. The existing surface pass still supplies all light and shadows.
import {Vector3} from 'three';
import {uniform,vec3,mix,smoothstep,float} from 'three/tsl';
import {SPARK,RIME} from './serpent-bits.js';
const MIST=7,SMOKE=8,FLAME=9,R=Math.random;
export class Wear{
 constructor(hero){
  this.hero=hero;this.ice=uniform(0);this.char=uniform(0);this.p=new Vector3();
  for(const mesh of hero.root.children){
   const m=mesh.material;
   if(!mesh.isMesh||!mesh.userData.own||!m?.again||mesh.name==='hero_sword')continue;
   const paint=m.userData.o.paint;
   const wool=mesh.name==='hero_cape'||mesh.name==='hero_weave';
   m.again({paint:q=>{paint?.(q);this.stains(q,wool)}})
  }
 }
 // wool: his red cloth, chosen while the shader is built. There the frost keeps
 // to the folds even at full chill, so that the red never goes under.
 stains({al,ro,me,PN,N,n3},wool){
  const grain=n3(PN.mul(5.4)).r.toVar(),fold=n3(PN.mul(.89)).g.toVar();
  const soot=smoothstep(.32,.68,fold.add(grain.sub(.5).mul(.5))).mul(this.char).toVar();
  al.mulAssign(soot.mul(-.84).add(1));ro.assign(mix(ro,float(.94),soot));
  const ridge=grain.mul(wool?.25:.44).add(fold.mul(wool?.75:.56)).add(N.y.mul(.11)).toVar();
  const rime=(wool?smoothstep(.86,.96,ridge.add(this.ice.mul(.18))):smoothstep(.84,1.09,ridge.add(this.ice.mul(.55)))).mul(smoothstep(0,.35,this.ice)).toVar();
  al.assign(mix(al,vec3(.30,.51,.67).mul(grain.mul(.65).add(.49)),rime.mul(.88)));
  ro.assign(mix(ro,float(.73),rime));me.mulAssign(rime.oneMinus())
 }
 step(fx,dt,t){
  const H=this.hero,a=fx.s.affliction,B=fx.bits;
  this.ice.value=a?.ice||0;this.char.value=a?.scorch||0;
  // The hero's existing unshadowed belt source follows his hips. Broaden
  // it to the burning cloak and restore its exact settings on dousing.
  const lamp=this.lamp??=fx.w.lamps.find(l=>l.kind==='belt');
  if(lamp){
   if(a?.fire){
    this.base??={on:lamp.on,range:lamp.range,up:lamp.up,radius:lamp.radius,color:lamp.colU.value.clone()};
    lamp.on=H.b.Hips;lamp.range=4.2;lamp.up=a.fire*(1+.13*Math.sin(t*23)+.56*a.flare);lamp.radius=.56;
    lamp.colU.value.set(10,2.42,.39)
   }else if(this.base){
    lamp.on=this.base.on;lamp.range=this.base.range;lamp.up=this.base.up;lamp.radius=this.base.radius;lamp.colU.value.copy(this.base.color);this.base=null
   }
  }
  if(!a||!(dt>0)||!H.b?.Head||!H.root.visible)return;
  const sn=Math.sin(H.shown??H.yaw),cs=Math.cos(H.shown??H.yaw),at=bone=>this.p.setFromMatrixPosition(bone.matrixWorld).sub(H.p).multiplyScalar(H.modelScale||1).add(H.p);
  if(a.ice>.06){
   const p=at(H.b.Head),beat=(t%1.36)/1.36;
   // A thin stream out of the beak, strongest at first. It leaves low, so that
   // it clears the mask when he looks into the camera, and opens as it slows.
   for(let i=fx.rate('exhale',beat<.39?(16+26*a.ice)*(1.25-1.9*beat):0,dt);i--;){
    const v=.7+R()*2.1-.9*beat;
    B.throw(MIST,p.x+.24*sn,p.y+.01,p.z+.24*cs,H.v.x*.38+sn*v+R()*.6-.3,-.42+R()*.42,H.v.z*.38+cs*v+R()*.6-.3,.72+.50*R(),.17+.10*R())
   }
  }
  if(a.fire>0){
   for(let i=fx.rate('coatFire',(193+105*a.flare)*a.fire,dt);i--;){
    const high=R()<.55,p=at(high?H.b.Spine2:H.b.Hips),x=(R()<.5?-1:1)*(.12+.22*R()),z=R()*.28-(high?.32:.45);
    const r=R(),kind=r<.29?SMOKE:r<.32?SPARK:FLAME;
    B.throw(kind,p.x+cs*x+sn*z,p.y+(high?.16:-.18)+R()*.16,p.z-sn*x+cs*z,H.v.x*.66,.48+R()*.72,H.v.z*.66,kind===FLAME?.26+R()*.10:.65+R()*.32,kind===FLAME?(.26+.16*R())*a.fire*(1+.35*a.flare):kind===SMOKE?.45:.005)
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
