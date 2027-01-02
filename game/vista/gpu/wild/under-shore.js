/* THE SEA OVER AN OPENING, SEEN FROM BELOW: a door that lies on a beach shows some of that beach from below too (js/deep/mouth.js), and there the sea has to go on doing what it does above. It is the place's own sea, drawn by the place's own pass (gpu/steps-sea.js) in the daylight he has left, and taken over only where the look meets that beach. Nothing of it is written anew here, so the picture below is the picture above.
   What a rock gives for it (sea): {set: the place, which stands and has .sea and .near    y: how high the beach lies    area: [[x,z] ..] its edge, metres of the page, 20 at most    hole: [x,z,r]: there it is water however deep the look goes}
   Only within NEAR metres of it, and only while he is no deeper than DEEP under it */
import {frame} from '../frame.js';
const NEAR=32,DEEP=9,MOST=20,HF='rgba16float',/* what of the frame is the country's: light, sky, haze, and where the sun stood when its map was drawn last */DAY=['uMoonCol','uMoonDir','uMoonSoft','uMoonVP','uMoonK','uMoonF','uMoonA0','uMoonA1','uMoonA2','uCl','uHour','uSkyA','uSkyZ','uSkyH','uSunA','uSunB','uSunF','uFog','uFogC','uFogF','uFogM'];
const WGSL=`//#use common world-at
struct Beach{n:vec4f,h:vec4f,p:array<vec4f,${MOST/2}>}
@bind var<uniform> A:Beach;
@bind var tNow:texture_2d<f32>;
@bind var tSea:texture_2d<f32>;
@bind var tD:texture_depth_2d;
@bind var oC:texture_storage_2d<rgba16float,write>;
fn corner(i:i32)->vec2f{let v=A.p[i/2];return select(v.zw,v.xy,(i&1)==0);}
fn within(q:vec2f)->bool{var c=false;let n=i32(A.n.x);var j=n-1;for(var i=0;i<n;i++){let a=corner(i);let b=corner(j);if((a.y>q.y)!=(b.y>q.y)&&q.x<(b.x-a.x)*(q.y-a.y)/(b.y-a.y)+a.x){c=!c;}j=i;}return c;}
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let px=vec2i(id.xy);if(any(vec2f(px)>=F.uRes)){return;}let now=textureLoad(tNow,px,0);let uv=(vec2f(px)+.5)/F.uRes;let d=textureLoad(tD,px,0);let r=normalize(worldAt(uv,.5)-F.uCam);var c=now;
 if(r.y<-.02){let S=F.uCam+r*((A.n.y-F.uCam.y)/r.y);/* what lies lower than the beach there is its broken edge, or the way down: no sea over that */let deep=distance(S.xz,A.h.xy)<A.h.z;if(F.uCam.y>A.n.y&&(deep||(d<1.&&worldAt(uv,min(d,.99999)).y>A.n.y-.50))&&within(S.xz)){c=vec4f(textureLoad(tSea,px,0).rgb,now.a);}}
 textureStore(oC,px,c);}
`;
export class Shore{
 constructor(g,U){this.g=g;this.U=U;g.files['under-shore']=WGSL;this.f=new Float32Array(8+MOST*2);this.A=g.buf('beach over the opening',this.f,GPUBufferUsage.UNIFORM);this.k=g.kernel('sea over the opening',['under-shore']);this.F=new Float32Array(g.F.f.length);this.B=g.buf('the daylight he has left',this.F,GPUBufferUsage.UNIFORM);this.day=null}
 /* he goes down: the last numbers of the country are kept */leaves(){this.day=this.g.F.f.slice()}
 /* the beach that is in the picture now, or null */get at(){const U=this.U,p=U.at_;if(!U.down||!p||!this.day)return null;for(const d of U.doors){const q=d.rocks?.sea;if(q&&q.set.sea?.k.p&&q.set.near&&p.y>d.y-DEEP&&Math.hypot(p.x-d.x,p.z-d.z)<NEAR&&U.here.has(U.made.get(d.to)))return q}return null}
 before(e){this.at?.set.sea.before(e)}
 draw(e,t,tD,prev,now){const q=this.at;if(!q||!this.k.p)return now;const g=this.g,w=t.lit.width,h=t.lit.height,p=this.U.V.pipe,O=g.F.o;if(this.w!==w||this.h!==h){for(const k of ['sea','moves','out'])this[k]?.destroy();this.w=w;this.h=h;for(const k of ['sea','moves','out'])this[k]=g.tex('over the opening, '+k,w,h,HF,{draw:true})}
  /* the same eye, the same moment, but the light of up there */this.F.set(g.F.f);for(const k of DAY){const [o,n]=O[k];this.F.set(this.day.subarray(o,o+n),o)}g.d.queue.writeBuffer(this.B,0,this.F);if(this.of!==g.shared){this.of=g.shared;const B=g.F,S=g.shared;g.F={buf:this.B};g.share({});this.light=g.shared;g.F=B;g.shared=S}
  g.pass(e,'sea, emptied',[this.sea,this.moves],{clear:true}).end();const S=g.shared;g.shared=this.light;try{q.set.sea.draw(e,now?{...t,lit:now}:t,tD,this.moves,t.aoZ[t.taa.indexOf(prev)],p.g3,this.sea)}finally{g.shared=S}
  const f=this.f;f.set([q.area.length,q.y,0,0,...q.hole,0]);q.area.forEach((a,i)=>f.set(a,8+i*2));g.d.queue.writeBuffer(this.A,0,f);this.k.run(e,{A:this.A,tNow:now||t.lit,tSea:this.sea,tD,oC:this.out},w/8,h/8);return this.out}
}
