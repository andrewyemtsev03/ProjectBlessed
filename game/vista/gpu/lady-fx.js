// What js/fight-lady.js tells of the Lady's fight (its first lines list every call), shown by this renderer in the crypt. js/fight-lady-fx.js finds these methods and keeps its own stand-ins to itself.
//  tell, mark                the circle she is about to sweep and the lane of a charge: here the stone breaks there under the light of her window, not the lines of the other fights (wgsl/blow.wgsl)
//  gaze, tears, panes, sun   written on the water in one pass (wgsl/lady-marks.wgsl). The light of her gaze itself, her glass and her tears in the air are foes/lady-gl.js; the sun also lights the vault from below (aglow, shaft)
//  ripple, wake, splash      go to the water (pool.js, motes.js)          stones   pillars push the water and shade the candles          steam, sparks, dust   grains like any other
import {frame} from './frame.js';
const R=Math.random,pn=()=>R()*2-1,cl=x=>x<0?0:x>1?1:x,TAU=Math.PI*2,NS=8,NT=20,NP=24,H0=44,OFF=[H0,H0+NS*8,H0+NS*8+NT*8],SIZE=OFF[2]+NP*8;
export const wet=Base=>class extends Base{
 constructor(f,stage){super(f,stage);const w=this.world,g=w.g,o=this.O=w.own;this.mf=new Float32Array(SIZE);this.mb=g.buf('marks',this.mf,GPUBufferUsage.UNIFORM);this.mk=w.fight.marks;this.up=new Map();o.more=this.stood=[];
  /* over the floor and her light on it, under her glass */w.lays.splice(1,0,p=>{if(!this.any)return;this.mk.use(p,{M:this.mb,A:o.pool.A,tD:w.pipe.gD,tPool:o.pool.S,g0:w.pipe.g0});p.draw(3)});}
 // he begins again: the candles swim back to where they were, and burn
 clear(first){super.clear(first);const o=this.O;if(first||!o)return;this.sw=this.ln=null;this.walls=null;o.floats.reset();o.pool.rings.length=0;this.up.clear();this.stood.length=0;this.mf.fill(0)}
 gaze(q){const f=this.mf;/* the window dies back before her look, and begins to while she raises her head */if(this.O)this.O.looks=q?Math.min(1,Math.max(q.strength,(q.warn||0)*.6)):0;if(!q){f.fill(0,0,16);f[16]=f[19]=0;return}/* her warning lies there whole from its first moment, faintly; what dies away again goes out as it dies */const w=q.warn||0,o=f[7];f[19]=w>=o-1e-4?Math.min(1,Math.max(f[19],.62)+(this.dt||0)*1.6):f[19]*Math.min(1,w/Math.max(o,.01));f.set([q.x,q.y,q.z,q.yaw, q.half,q.near||0,q.strength,q.warn||0, q.bx,q.bz,q.range,q.fan||0, ...q.colour.slice(0,3),q.detached?1:0],0);const L=q.shades.slice(0,NS);f[16]=L.length;L.forEach((s,i)=>f.set([s.x,s.z,s.a,s.w, s.open,s.far,s.used?1:0,s.wear||0],OFF[0]+i*8))}
 // told every moment, then nothing any more: what is over breaks up and goes out by itself (move)
 tell(q){super.tell(q);if(q)this.sw={...q,on:1,go:0};else if(this.sw)this.sw.on=0}
 mark(q){super.mark(q);if(q?.half===undefined)q=null;if(q){const o=this.ln;this.ln={...q,on:1,go:0,hot:o?.on?o.hot:0}}else if(this.ln)this.ln.on=0}
 maps(){super.maps();/* the lines of the other fights keep out of her water */frame.uTellP.value.y=0;if(frame.uMark.value.w<1.5)frame.uMarkB.value.z=0}
 tears(L){const f=this.mf;L=(L||[]).slice(0,NT);f[17]=L.length;L.forEach((q,i)=>f.set([q.x,q.z,q.r||1.35,q.pool||.95, q.p??1,q.down?1:0,q.left??1,(q.x*7.3+q.z*3.1)%5],OFF[1]+i*8))}
 panes(L){const f=this.mf;L=(L||[]).slice(0,NP);f[18]=L.length;L.forEach((q,i)=>f.set([q.x,q.z,q.dx,q.dz, q.p??1,q.fly?1:0,this.flies(q),q.tint?Math.round(q.tint[0]*63)+Math.round(q.tint[1]*63)*64+Math.round(q.tint[2]*63)*4096:0],OFF[2]+i*8))}
 // how far a pane gets: to its end or to the first pillar in its way
 flies(q){let L=q.left??0;for(const s of this.walls||[]){const u=s.x-q.x,w=s.z-q.z,t=u*q.dx+w*q.dz,o=Math.abs(u*q.dz-w*q.dx),r=s.r+.1;if(t>0&&o<r)L=Math.min(L,Math.max(0,t-Math.sqrt(r*r-o*o)))}return L}
 // her pillars: water runs off what rises, and closes over what sinks
 stones(L){const O=this.O,P=O.pool,S=this.stood;S.length=0;this.walls=(L||[]).filter(q=>q.up>0);const seen=new Set();for(const q of L||[]){const k=Math.round(q.x*10)+','+Math.round(q.z*10),u=this.up.get(k)??q.up,v=q.up-u;this.up.set(k,q.up);seen.add(k);if(q.up>.05)S.push({x:q.x,z:q.z,r:q.r*.72,top:3.3*q.up,vx:0,vz:0});if(Math.abs(v)>1e-4&&q.up<.995)for(let i=0;i<3;i++){const a=R()*TAU;P.push(q.x+Math.sin(a)*q.r,q.z+Math.cos(a)*q.r,.16,.0022*Math.sign(v)*(.4+R()))}}for(const k of this.up.keys())if(!seen.has(k))this.up.delete(k)}
 sun(q){const F=frame,on=q&&q.strength>.003;this.mf.set(on?[q.x,q.z,q.R,q.strength,q.spread,0,0,0]:[0,0,1,0,0,0,0,0],20);F.uSun.value.set(...(on?[q.x,q.z,q.R*Math.max(.05,q.spread),q.strength]:[0,0,1,0]));
  if(on&&this.dt>0)for(let i=this.dt*30*q.strength,n=(i|0)+(R()<i%1?1:0);n--;){const a=R()*TAU,r=q.R*q.spread*Math.sqrt(R());this.g.bit(q.x+Math.sin(a)*r,this.O.pool.level+.05,q.z+Math.cos(a)*r,pn()*.12,.5+R()*1.3,pn()*.12,2+R()*2.4,.0035,1,.30)}}
 ripple(q){this.O.pool.ring(q)}
 splash(q){if(this.O.pool.in(q.x,q.z))this.O.w.weather.splash({...q,n:(q.n||8)*2.4,k:(q.k||1)*1.5})}
 wake(q){this.O.wake(q);const v=Math.hypot(q.vx,q.vz);if(this.dt<=0||v<2.2)return;const x=q.vx/v,z=q.vz/v;let i=this.dt*v*(q.id==='lady'?9:3)*q.k;for(let n=(i|0)+(R()<i%1?1:0);n--;){const s=R()<.5?-1:1;this.O.w.weather.splash({x:q.x+z*s*q.w-x*R()*.7,z:q.z-x*s*q.w-z*R()*.7,dx:z*s*(1+R()*1.6)+q.vx*.12,dz:-x*s*(1+R()*1.6)+q.vz*.12,n:3,v:.5,up:1.2+R()*1.3,k:1.2})}}
 steam({x,z,n=6,r=.4,k=1}){const y=this.O.pool.level;for(let i=0;i<n;i++){const a=R()*TAU,l=r*Math.sqrt(R());this.g.puff(x+Math.sin(a)*l,y+.08,z+Math.cos(a)*l,pn()*.22,.7+R()*1.1,pn()*.22,1.1+R()*1.2,.12+R()*.20,.12*k)}}
 sparks({x,y,z,dx=0,dy=0,dz=0,n=6,v=2,up=2,T=.45,k=1}){for(let i=0;i<n;i++)this.g.bit(x+pn()*.06,y+pn()*.06,z+pn()*.06,dx+pn()*v,dy+R()*up,dz+pn()*v,T*(.6+R()*.8),.0035+R()*.003,1,k)}
 dust({x,y,z,n=5,r=.4,h=.2,v=.8,up=.5,dx=0,dz=0,k=1}){for(let i=0;i<n;i++)this.g.puff(x+pn()*r,y+R()*h,z+pn()*r,dx+pn()*v,up*(.4+R()),dz+pn()*v,.8+R()*1.1,.14+R()*.22,.20*k)}
 move(e){super.move(e);const f=this.mf,dt=this.dt||0,a=this.sw,b=this.ln;for(const q of [a,b])if(q&&!q.on)q.go+=dt/(q===a?.34:.42);if(b?.on&&b.p>.62)b.hot=Math.min(1,b.hot+dt*9);if(a?.go>=1)this.sw=null;if(b?.go>=1)this.ln=null;
  f.set(a&&a.go<1?[a.x,a.z,a.R,a.p, cl(1-a.go),cl(a.p/.09)]:[0,0,1,0,0,0],28);f.set(b&&b.go<1?[b.x,b.z,b.face,b.R, b.half,b.p,cl(1-b.go),b.hot]:[0,0,0,1,1,0,0,0],36);
  if(this.any=f[32]>0||f[42]>0||f[2+4]>.01||f[7]>.01||f[17]>0||f[18]>0||f[23]>.003)this.world.g.d.queue.writeBuffer(this.mb,0,f)}
};
