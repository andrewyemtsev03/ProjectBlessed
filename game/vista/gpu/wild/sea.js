/* THE WATER OF THE OPEN COUNTRY, and the sky beyond it: the sea of the Lost Shore (gpu/shore-sea.js, wgsl/shore-sea.wgsl, shore-sky.wgsl, its small waves shore-wake.js), with the same waves, foam, clear shallows and wet sand. That one knows its beach from one picture of a place that ends. Here the picture goes along with him, and everything that was said of x and z is asked of it instead.
     near   N x N points, every CELL metres round him: how high the ground lies | how high still water stands (sea 0, river, lake) | metres inland from the sea's edge | how far along that edge. The waves come in across that line wherever it runs (assets/world/coast.bin)
     wide   the same number of points every WIDE metres: only how high rivers and lakes stand, so that from a hill they are water too
   Both are made aside (js/wild/worker.js) and go to the card when he has gone STEP metres. Foam and waves are drawn in `near` alone and run out toward its rim (136 m from him); beyond it the water has its colour, its sky and the streaks of the wind
   prepare: what of the shore's shaders is said another way. Whoever changes one of those lines there gets an error here that names it, and no wrong picture */
import * as THREE from 'three';import {Sea} from '../shore-sea.js';
export const N=384,CELL=.75,WIDE=6,STEP=24,FAR=192;
const LIST=[
 ['fn landAt(p:vec2f)->vec4f{return textureSampleLevel(tLand,sCla,(p-A.r.xy+.1)*A.r.zw,0.);}',`@bind var tWide:texture_2d<f32>;
fn rim(p:vec2f)->f32{let u=abs((p-A.r.xy+.1)*A.r.zw-.5);return max(u.x,u.y);}
fn levels(p:vec2f)->f32{let u=(p-A.c[0].xy)*A.c[0].z;if(any(u<vec2f(0.))||any(u>=vec2f(1.))){return 0.;}return max(textureSampleLevel(tWide,sCla,u,0.).r,0.);}
// beyond the near picture there is water wherever something lies under its level, and no wave comes
fn landAt(p:vec2f)->vec4f{if(rim(p)<.497){return textureSampleLevel(tLand,sCla,(p-A.r.xy+.1)*A.r.zw,0.);}return vec4f(-6.,levels(p),-40.,0.);}
fn landOf(P:vec3f)->vec4f{var g=landAt(P.xz);if(rim(P.xz)>=.497){g.x=P.y;g.z=select(40.,-40.,P.y<g.y);}return g;}`],
 ['var P=worldAt(uv,min(d,.99999));var G=landAt(P.xz);','var P=worldAt(uv,min(d,.9999999));var G=landOf(P);'],
 ['if(none||(P.z<-6.','if(none||(false&&P.z<-6.'],['if(!none){now=','if(false){now='],
 ['(up/max(V.y,.2))','(up/max(V.y,.003))'],
 ['let brook=select(fresh,0.,Q.x>60.);','let brook=fresh;'],['let a=Q.x;','let a=L.w;'],
 ['let open=smoothstep(.12,.05,L.y);','let open=smoothstep(.12,.05,L.y)*smoothstep(.485,.40,rim(Q.xz));'],
 ['run=course(Q.z);','run=vec2f(Q.x,6.);'],['if(Q.x>60.){s0=swell(Q.xz,2.2,vec2f(.05,-.04))*.38;}','if(true){s0=swell(Q.xz,2.6,vec2f(.26,-.22))*.62;}'],
 /* far water is smooth to the eye, whether its floor is seen or not */['if(off>0.){sl*=exp(-max(off-28.,0.)*.022);}','sl*=exp(-max(distance(Q,F.uCam)-28.,0.)*.022);'],
 ['if(off>0.){c=offing(c,look,Q,off);}','if(off>0.){c=offing(c,look,Q,off);}else if(hold>0.&&!him){c=mix(c,offshore(c,Q,distance(Q,F.uCam)),hold*smoothstep(.4,3.2,deep)*select(1.,.45,river));}'],
 /* what one sees there is the face of the water and not its floor, and it goes by as such */['return Out(ok4(vec4f(c,now.a)),went);','if(off<=0.&&!him&&deep>.5&&went.w<.5){went=vec4f(uvOf(F.uVPn*vec4f(Q,1.))-uvOf(F.uPVPn*vec4f(Q,1.)),0.,1.);}return Out(ok4(vec4f(c,now.a)),went);']],
SKY=[['->Beyond{var o=Beyond(vec3f(0.),-1.);if(r.y>.26){return o;}','->Beyond{var o=Beyond(vec3f(0.),-1.);if(r.y>-9.){return o;}'],
 ['fn offing(near:vec3f,r:vec3f,P:vec3f,t:f32)->vec3f{','fn offshore(near:vec3f,P:vec3f,t:f32)->vec3f{'],
 ['/* and where it meets the sky the haze of the sea takes it in */s=mix(s,mix(Y.low.rgb,blueAt(.02),.25),1.-exp(-t*.00052));return s;}','return s;}\nfn offing(near:vec3f,r:vec3f,P:vec3f,t:f32)->vec3f{return mix(offshore(near,P,t),mix(Y.low.rgb,blueAt(.02),.25),1.-exp(-t*F.uBank.y));}']],
WAKE=[['*streams(S,(f32(w.x)+.5)*A.k.x,F.uTime)','*streams(S,g.w,F.uTime)']];
export const prepare=instead=>{instead('shore-sea','shore-sea',LIST);instead('shore-sky','shore-sky',SKY);instead('shore-wake','shore-wake',WAKE)};
const empty=()=>{const t=new THREE.DataTexture(new Float32Array(N*N*4),N,N,THREE.RGBAFormat,THREE.FloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return t};
export class Water extends Sea{
 constructor(w){const m=w.place.maps;m.land=empty();/* where the picture begins. The shore counts from the middle of a point that is .2 m wide */m.rect=[0,0,N*CELL-.2,N*CELL-.2];super(w);const W=m.wide=new THREE.DataTexture(new Float32Array(N*N),N,N,THREE.RedFormat,THREE.FloatType);W.minFilter=W.magFilter=THREE.LinearFilter;W.generateMipmaps=false;W.needsUpdate=true;this.tex.tWide=w.g.of(W);this.ask=w.place.wild.water;this.O=w.place.wild.land.O;this.got={};this.at={near:null,wide:null};this.busy=false}
 level(x,z){return this.w.place.land.pick('L',x,z)}
 write(t,a,bytes){this.g.d.queue.writeTexture({texture:t},a,{bytesPerRow:N*bytes,rowsPerImage:N},[N,N])}
 // once in every picture: has he gone so far that new ones are needed, and are they here
 go(p){const g=this.got;if(g.near){const [x,z]=this.at.near=g.nearAt;this.write(this.tex.tLand,g.near,16);g.near=null;const c=[x-CELL/2+.1,z-CELL/2+.1];this.f.set(c,0);for(const I of this.wake.I)new Float32Array(I.buffer).set(c,8)}if(g.wide){const [x,z]=this.at.wide=g.wideAt;this.write(this.tex.tWide,g.wide,4);g.wide=null;this.f.set([x-WIDE/2,z-WIDE/2,1/(N*WIDE),0],16)}
  if(this.busy)return null;const r=(v,s,c)=>Math.round(v/s)*s-N/2*c,off=(k,s,c)=>!this.at[k]||Math.hypot(this.at[k][0]+N/2*c-p.x,this.at[k][1]+N/2*c-p.z)>s*.8,k=off('near',STEP,CELL)?'near':off('wide',FAR,WIDE)?'wide':null;if(!k)return null;this.busy=true;const c=k==='near'?CELL:WIDE,s=k==='near'?STEP:FAR,at=[r(p.x,s,c),r(p.z,s,c)];return this.ask({[k]:[at[0]+this.O[0],at[1]+this.O[1],N,c]}).then(d=>{g[k]=d[k];g[k+'At']=at;this.busy=false})}
 async ready(){const p=this.w.subject.p;for(let i=0;i<2;i++)await this.go(p);this.go(p)}
 step(dt,t){const p=this.w.subject?.p;if(p)this.go(p);super.step(dt,t)}
}
