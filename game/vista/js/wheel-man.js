// The man on the Broken Wheel, the big one's and the small ones': what his limbs, his breath and his eyes do on top of his two recorded moves (brokenwheel.js: pose). He is tied, so none of it is large; but nothing of him moves together, and nothing stops at once.
// Only for the eye. The rules ask nothing of it, and it throws no dice.
//   m.hit(x,z,k)          a blow, in the measures of the wheel (x out of its face, z along the way it rolls): he cramps away from it, arms and knee drawn in, and comes back late and too far
//   m.flop(k)             the wheel strikes the ground with him: every limb goes on for a moment, one after the other
//   m.step(h,body,o)      one moment, after the pose has set his joints. h seconds; o: {H the swing of his trunk, pull how hard he heaves, slack 0..1 dead, lies 0..1, see: where the hero is from his head in the space of the wheel or null, t seconds dead or -1}
// The joints lag behind the trunk in the order of their weight: shoulders, elbows, knee; the head last
const cl=(x,a,b)=>x<a?a:x>b?b:x,ease=x=>{x=cl(x,0,1);return x*x*(3-2*x)};
//        how quick, how soon quiet, how much of the trunk's swing it takes up, how far it goes at most
const L={sr:[15,.34,.42,.24],sl:[13.5,.32,.38,.24],er:[11.5,.27,-.60,.34],el:[10.2,.25,-.52,.34],kn:[9.2,.24,.48,.36],rz:[12.5,.36,0,.30],ry:[11,.32,0,.24],nz:[9.5,.26,.30,.46],ny:[8.6,.26,.22,.50]},N=Object.keys(L);
export class Man{
 constructor(){this.reset()}
 reset(){this.s={};for(const n of N)this.s[n]={a:0,v:0};this.ly=this.lz=this.lyv=this.lzv=0;this.on=0;this.c=0;this.hold=0;this.ty=this.tz=0;this.b=0;this.tired=0;this.ache=0;this.vy=0}
 kick(o){for(const n in o)this.s[n].v=cl(this.s[n].v+o[n],-9,9)}
 hit(x,z,k){k=Math.min(1.6,k);const s=z<0?-1:1;this.kick({rz:3.1*k,ry:-2.6*s*k,nz:-4.6*k,ny:3.4*s*k,sr:(s>0?3.6:2.0)*k,sl:(s>0?2.0:3.6)*k,er:(s>0?-5.2:-3.4)*k,el:(s>0?-3.4:-5.2)*k,kn:5.4*k});this.ache=Math.min(1.5,this.ache+.8*k);this.hold=.22}
 flop(k){k=Math.min(1.5,k);this.kick({rz:-2.4*k,nz:-4.4*k,sr:-2.8*k,sl:-3.3*k,er:4.6*k,el:5.0*k,kn:-5.0*k})}
 step(h,B,{H,pull,slack:q,lies,see,dead}){if(h<=0)return;h=Math.min(h,.1);this.c+=h;const c=this.c,S=this.s,live=1-q,strain=Math.max(0,pull)*live;
  this.tired=cl(this.tired+(strain*1.6-this.tired*.45)*h,0,1);this.ache*=Math.exp(-h*1.5);
  // dying he rears up against the ropes once more, and it goes out of him from the hands inward
  const last=dead>=0?ease((dead-.10)/.22)*(1-ease((dead-.52)/.42)):0,shake=(strain+last+this.ache*.55*live)*(.5+.5*Math.sin(c*5.1));
  const T={sr:-.10*last,sl:-.10*last,er:-.20*last-.05*strain,el:-.18*last-.05*strain,kn:.20*last+.05*strain,rz:-.20*last+.05*this.ache*live,ry:0,nz:-.24*last+.10*this.ache*live,ny:0};
  const n=Math.ceil(h/.006),e=h/n;for(const k of N){const [w,z,f,m]=L[k],o=S[k],to=T[k]+f*(k==='ny'?H.y:H.z);for(let i=0;i<n;i++){o.v+=(-w*w*(o.a-to)-2*(z+.16*q)*w*o.v)*e;o.a+=o.v*e}if(o.a>m){o.a=m;o.v=Math.min(0,o.v)*.4}else if(o.a<-m){o.a=-m;o.v=Math.max(0,o.v)*.4}}
  // breath: deep and quick when he has just heaved or was struck, and never twice the same
  this.b+=h*(2.1+3.2*this.tired+2.4*this.ache)*(1+.16*Math.sin(c*.73));const br=Math.sin(this.b)*(.020+.034*this.tired+.022*this.ache)*live,tr=k=>.016*shake*Math.sin(c*(61+k*7)+k);
  B.Ribs.rotateZ(S.rz.a+br);B.Ribs.rotateY(S.ry.a);B.Shoulder_R.rotateZ(S.sr.a-br*.7);B.Shoulder_L.rotateZ(S.sl.a-br*.6);B.Elbow_R.rotateZ(S.er.a+tr(1));B.Elbow_L.rotateZ(S.el.a+tr(2));B.Knee_L.rotateZ(S.kn.a+tr(3));
  // his eyes: the head goes to where the hero is with a start, holds there, and is set anew. Struck, it is thrown about first; dead or at speed it looks at nothing
  this.on+=((see?lies*live*(1-.8*last):0)-this.on)*(1-Math.exp(-h*5));if(see&&(this.hold-=h)<=0){const r=Math.hypot(see.x,see.z);this.ty=cl(Math.atan2(-see.z,Math.max(.12,see.x)),-.80,.80);this.tz=cl(Math.atan2(see.y,r)*.5,-.22,.34);this.hold=.16+.20*(1+Math.sin(c*3.7+this.ty*5))}
  for(let i=0;i<n;i++){this.lyv+=(210*(this.ty-this.ly)-20*this.lyv)*e;this.ly+=this.lyv*e;this.lzv+=(170*(this.tz-this.lz)-19*this.lzv)*e;this.lz+=this.lzv*e}
  B.Neck.rotateY(S.ny.a+this.ly*this.on);B.Neck.rotateZ(S.nz.a+this.lz*this.on-br*.9+tr(4));/* his mouth is open while he heaves and when it hurts */B.Mandible.rotateZ(-.16*cl(strain*.7+this.ache*.8+last+this.tired*.3,0,1)*live)}
}
