// The Last Door's light on this renderer. What happens, when and how strongly is worked out by js/lastdoor-light.js as it is (it is given a place where nobody looks at what it draws); here it is drawn, by wgsl/door.wgsl:
//  on the stones  the blade that comes through the seam, with the shadow of whoever stands in it; the line the beam has burned; and the beam itself as a lamp six metres long: snow, stone, wet ground and the hero take its light along its whole length
//  in the air     the beam and the fog, snow dust and flakes it lights; the sheet of light before the seam; the seam; the ring of a stamp; sparks
// The flood when he opens is his lamp (lamps[0]) behind real leaves: light and shadows of the renderer, nothing is drawn for it here.
import {DoorLight as Plain} from '../../js/lastdoor-light.js';import {frame} from '../frame.js';
const none={add(){}},fake=w=>Object.create(w,{pipe:{value:{G:{}}},weather:{value:{u:{uOut:{value:null}}}},flame:{value:none}}),N=57*13;
export class DoorLight extends Plain{
 constructor(w,d){super(fake(w),d);const g=w.g,T='rgba16float',D=(n,vs,fs)=>g.draw('door '+n,['door'],{vs,fs,targets:[T],blend:'add'});this.w=w;this.g=g;this.f=new Float32Array(48);this.U=g.buf('door now',192,GPUBufferUsage.UNIFORM);this.high=g.storage('door ring',N*4);this.spots=g.storage('door sparks',this.n*32);this.sf=new Float32Array(this.n*8);
  this.k={on:D('on stone','vOn','fOn'),beam:D('beam','vBeam','fBeam'),sheet:D('sheet','vSheet','fSheet'),seam:D('seam','vSeam','fSeam'),ring:D('ring','vRing','fRing'),dust:D('dust','vDust','fDust')};
  const all=()=>{const P=w.pipe;return{M:this.U,tM:P.med,H:this.high,Q:this.spots,tD:P.gD,g0:P.g0,g1:P.g1,g4:P.g4}};this.lay=p=>{if(!this.stones)return;this.k.on.use(p,all());p.draw(3)};this.shine=p=>{const v=this.see,o=all(),go=(k,n,m=1)=>{this.k[k].use(p,o);p.draw(n,m)};if(v.beam)go('beam',6);if(v.spill){go('sheet',6);go('seam',6)}if(v.ring)go('ring',56*12*6);if(v.dust)go('dust',6,this.n)};
  w.lays.push(this.lay);w.shine.push(this.shine);this.see={}}
 step(dt){super.step(dt);if(!this.k)return;/* on his face he lies on his own seam: no sheet of light stands over his back */if((this.d.down||0)>.12||this.d.tipA>.4)this.spill.visible=false;/* in his own fight the burned line and the dust of a stamp are made by foes/door-fx.js, along the shapes of the rules */if(this.w.doorFx?.ok)this.scar.visible=this.puff.visible=false;const u=this.u,v=x=>x.value,b=this.d.beam,f=this.f,l=this.d.live?.[1]?.i??-1,q=this.g.d.queue,A=v(u.A),B=v(u.B),P=v(u.uPuff),S=v(u.uSo),D=v(u.uSd),a=v(u.uSa),z=v(u.uSb),O=v(u.uAt);
  const beam=this.ray.visible,spill=this.spill.visible,ring=this.puff.visible;this.see={beam,spill,ring,dust:this.dust.visible};this.stones=beam||spill||this.scar.visible;
  f.set([A.x,A.y,A.z,beam?v(u.k):0, B.x,B.y,B.z,l, O.x,O.y,O.z,O.w, this.scar.visible?v(u.uT):-1,v(u.uBack),v(u.uAng),this.d.live?.[0]?.i??-1, S.x,S.y,S.z,S.w, D.x,D.y,D.z,v(u.uSl), a.x,a.y,a.z,spill?v(u.uSk):0, z.x,z.y,z.z,v(u.uPT), P.x,P.y,P.z,P.w]);q.writeBuffer(this.U,0,f);
  // the flakes and grains that drift past are lit by it too (rayAir in wgsl/toll.wgsl)
  frame.uRayA.value.set(A.x,A.y,A.z,beam?v(u.k):0);frame.uRayB.value.set(B.x,B.y,B.z,.12);frame.uRayC.value.set(1,.52,.18);
  const y=this.puff.geometry.attributes.aY;if(ring&&this.rv!==y.version){this.rv=y.version;q.writeBuffer(this.high,0,y.array)}
  if(this.see.dust){const s=this.sf,p=this.at.iP.array,w=this.at.iV.array;for(let i=0;i<this.n;i++){s.set(p.subarray(i*4,i*4+4),i*8);s.set(w.subarray(i*4,i*4+4),i*8+4)}q.writeBuffer(this.spots,0,s)}}
}
