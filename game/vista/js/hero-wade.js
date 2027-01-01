// HE WADES. Looks only: how much the water holds him back is js/shore-wade.js, the waves that run out from him and the drops under his boots are gpu/shore-wake.js and shore-dust.js, its sound is js/sound.js. Here is what his body and his clothes make of it, by how deep he stands:
//   to the ankles next to nothing. From the shins on he lifts his boots out of it, takes longer and slower steps, leans against it, his hips go up and down more, his elbows come up. Under a blow (sword-footwork.js) his boots come up as well.
//   His cloak and tabard (js/cloth.js: water): what hangs in the water is held by it and trails behind him; what is wet is heavy, and the wind hardly moves it.
//   Wet: eight bands from his boots to his hood, for him and for his cloth, 0 dry .. 1 soaked. A band is wet when water was there, whether he waded so deep, rolled in it or fell; it climbs a hand's breadth further in the cloth and dries from the top down. gpu/hero-wet.js darkens him by it.
// Needs a place that knows its water, world.own.sea.level(x,z). Everywhere else nothing of this runs. ?wade=0 leaves it away
import * as THREE from 'three';import {sprays} from './fire-wet.js';
const V=()=>new THREE.Vector3(),Qn=()=>new THREE.Quaternion(),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},PI=Math.PI,A=V(),q=Qn(),R=Math.random,UP=new THREE.Vector3(0,1,0);
/* ---- the numbers to try ---- metres, radians, seconds */
export const WADES={
 /* so deep nothing is felt, and so deep all of it */from:.07,full:.46,
 /* how high a boot comes up, as a share of the depth, and at most */lift:.95,most:.36,
 /* his steps are so much longer, and so fewer: he goes as fast as the rules say */long:.10,
 /* hips: deeper, up and down in each step, over the boot that bears him */sink:.030,bob:.026,roll:.055,
 /* against the water, running; the twist of his shoulders */lean:.12,twist:.07,/* his elbows away from it */arms:.20,
 /* wet: so much higher than the water splashes as he runs; the cloth drinks so many bands a second upward; a band is dry after [at his boots, at his hood] */splash:.12,drinks:.10,dries:[17,9],
 /* drops a second off a soaked hem */drips:26};
export const BANDS=8,BAND=.25;// from the ground up, as he stands in his bind pose
// how high every point of him is when he simply stands: bend's buffers hold him as he moves
export const heights=(parts,n)=>{const H=new Float32Array(n);let at=0;for(const p of parts){const P=p.geometry.attributes.position;for(let i=0;i<P.count;i++)H[at+i]=P.getY(i);at+=P.count}return new THREE.BufferAttribute(H,1)};
const BODY=[['Head',1.72,.13],['Spine2',1.38,.17],['Hips',.98,.17],['LeftHand',null,.06],['RightHand',null,.06]];
export class Wade{
 constructor(h){this.h=h;this.N=WADES;this.d=0;this.k=0;this.y=-1e3;this.on=false;this.body=new Float32Array(BANDS);this.cloth=new Float32Array(BANDS);/* for the shader */this.v={body:[new THREE.Vector4(),new THREE.Vector4()],cloth:[new THREE.Vector4(),new THREE.Vector4()]};this.was=BODY.map(()=>null);this.sheets=new Map();this.drop=0;this.off=new URLSearchParams(globalThis.location?.search||'').get('wade')==='0'}
 get long(){return 1+this.N.long*this.k}
 // once a step, as soon as he stands where he stands
 step(dt,world,jump){const sea=world.own?.sea,h=this.h,N=this.N;if(this.off||!sea?.level){this.on=false;this.k=this.d=0;return}this.world=world;const S=h.modelScale||1,y=h.p.y,top=sea.level(h.p.x,h.p.z),d=Math.max(0,top-(h.y??y))/S;/* he is drawn a little greater than his bones are: in their measure the water stands lower */this.top=top;this.y=y+(top-y)/S;const wet=d>.015;if(jump){this.d=d;this.body.fill(0);this.cloth.fill(0);this.was.fill(null)}this.d+=(d-this.d)*(1-Math.exp(-dt*9));this.k=ss(N.from,N.full,this.d);this.dt=dt;
  /* what is wet, and what dries */const B=this.body,C=this.cloth,v=Math.hypot(h.v.x,h.v.z),up=wet?d+N.splash*cl(v/4.6)*ss(.02,.15,d):0;let some=0;for(let i=0;i<BANDS;i++){const dry=dt/(N.dries[0]+(N.dries[1]-N.dries[0])*i/(BANDS-1)),in_=cl((up-i*BAND)/BAND+.5);B[i]=Math.max(0,B[i]-dry);if(in_>B[i])B[i]+=(in_-B[i])*(1-Math.exp(-dt*14));C[i]=Math.max(0,C[i]-dry);some+=B[i]+C[i]}
  this.on=wet||some>.01;if(!this.on)return;/* the cloth drinks */for(let i=BANDS-1;i>0;i--)if(C[i-1]>C[i]+.35)C[i]+=Math.min(dt*N.drinks,(C[i-1]-.35-C[i]));
  for(const [b,v] of [[B,this.v.body],[C,this.v.cloth]]){v[0].fromArray(b,0);v[1].fromArray(b,4)}}
 // and what of him goes under besides his legs, when he rolls or falls in it: all of him is known by now
 dips(dt){const w=this.world,h=this.h;if(!this.on||!(dt>0)||!(this.d>.05))return this.was.fill(null);const sea=w.own.sea;BODY.forEach(([n,y,r],i)=>{const e=h.b[n].matrixWorld.elements,under=this.y-e[13]+r,o=this.was[i];this.was[i]=[under,e[12],e[14]];if(under<=0||o&&o[0]>0&&under<.03)return;if(y!==null){const top=y+Math.min(under,.3);for(let j=0;j<BANDS;j++){const k=cl((top-j*BAND)/BAND+.5);/* his back and his hood are wet down to where he lay */for(const B of [this.body,this.cloth])if(k>B[j])B[j]+=(k-B[j])*(1-Math.exp(-dt*12))}}
   if(!o)return;const vx=(e[12]-o[1])/dt,vz=(e[14]-o[2])/dt,v=(under-o[0])/dt,big=y===null?.3:1;if(o[0]<=0&&v>.5){const k=cl(v/3.5,.3,1)*big;sea.wake?.drop(e[12],e[14],r*2.2,.09*k,.9*k);sprays(w,e[12],e[14],30*k,.8+1.2*k,cl(vx,-5,5)*.35,cl(vz,-5,5)*.35)}})}
 // how high a boot is brought over where the stride has it. s: how far it is in the air, 0..1; high: how high the stride has it already
 lifts(s,high,go){if(!this.k||!(s>0))return 0;const N=this.N,h=Math.min(N.most,this.d*N.lift)*this.k**.5;return Math.max(0,h*Math.sin(PI*Math.min(1,s)**.85)-Math.max(0,high))*go}
 // his hips, his back, his elbows. calm: how much of him goes by himself
 lays(calm,go){const k=this.k*calm,h=this.h,N=this.N,b=h.b;if(k<.004)return;const v=Math.hypot(h.v.x,h.v.z),run=cl(v/4.6)*go,a=h.phase*2*PI,H=b.Hips,cs=Math.cos(h.yaw),sn=Math.sin(h.yaw),right=V().set(cs,0,-sn),fwd=V().set(sn,0,cs);/* the left boot comes down at 0, the right one at a half: between them he is highest */H.position.y+=k*(-N.sink-N.bob*Math.cos(2*a-.9)*run);H.position.x+=k*.018*Math.cos(a-.6)*run;H.updateWorldMatrix(false,true);
  const R_=(n,ax,an)=>{if(Math.abs(an)>1e-4)h.rot(b[n],q.setFromAxisAngle(ax,an).clone())},side=Math.cos(a-.6)*run,vx=v>.1?h.v.x/v:0,vz=v>.1?h.v.z/v:0,ax=A.set(vz,0,-vx).clone();/* against the water, whichever way he goes */R_('Hips',fwd,N.roll*k*side);for(const n of ['Spine','Spine1']){R_(n,ax,N.lean*.5*k*run);R_(n,fwd,-N.roll*.75*k*side);R_(n,UP,N.twist*.5*k*Math.sin(a)*run)}R_('Neck',ax,-N.lean*.6*k*run);
  if(!h.both&&!h.giant_){const e=N.arms*k*(.55+.45*run);R_('LeftArm',fwd,e);R_('RightArm',fwd,-e)}}
 // for a sheet of his cloth: where the water stands, and how wet each of its points is
 water(c){if(!this.on)return null;let S=this.sheets.get(c);if(!S){S={wet:new Float32Array(c.n),y:0};this.sheets.set(c,S)}const C=this.cloth,{rest,p,n}=c,dt=this.dt||0,y=this.y,near=this.d>.02,got=this.got_||=new Float32Array(BANDS),all=this.all_||=new Float32Array(BANDS);got.fill(0);all.fill(0);for(let i=0;i<n;i++){const x=cl(rest[i*3+1]/BAND,0,BANDS-1),j=Math.min(BANDS-2,x|0),f=x-j;S.wet[i]=C[j]*(1-f)+C[j+1]*f;if(near){const m=Math.round(x);all[m]++;if(p[i*3+1]<y+.015)got[m]++}}
  if(near)for(let j=0;j<BANDS;j++)if(got[j]){const to=cl(got[j]/all[j]*2.5);if(to>C[j])C[j]+=(to-C[j])*(1-Math.exp(-dt*7))}S.y=near?y:-1e3;
  /* it runs out of the hem */const hem=S.wet[n-1],W=this.world?.weather;if(hem>.35&&W?.grain&&dt>0){this.drop+=dt*this.N.drips*(hem-.3)**1.5*(c===this.h.cape?1:.4);while(this.drop>1){this.drop--;const i=(n-c.C+(R()*c.C|0))*3;if(p[i+1]>y+.05)W.grain(p[i],p[i+1],p[i+2],this.h.v.x*.25+(R()-.5)*.25,-.2-R()*.3,this.h.v.z*.25+(R()-.5)*.25,2.0035+.004*R())}}return S}
}
