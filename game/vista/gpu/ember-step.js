// The Ember step as one sees it. The rules are js/weapons.json's, js/relics.js's and js/weapons-skills.js's; nothing here changes them: it listens, and what is seen of it is over in a second and a half, however long they burn.
//   he goes      a hard glare and a burst of fire where he stood; his own body stays behind in the air three times, burning (wgsl/ember-body.wgsl); behind him a torn stream of fire; the air swims
//   he is there  the same glare and burst, and what lies on the ground flies
//   the way      real gas, simulated in a box of cells along it (wgsl/ember-move.wgsl and the pressure of pair-fx.js), seen by wgsl/ember-fire.wgsl, parted by whoever stands in it; embers (ember-bits.wgsl); its light and what it does to snow, sand, water and stone (ember-ground.wgsl)
//   it is over   BURN seconds after he is there (or when the rules' fire is, if that is sooner): all of it together, flames first, a little smoke and the soot last; also what clings to whoever it caught (wanes, read by pair-fx.js)
// At rest nothing is written and nothing is drawn.
import * as THREE from 'three';import {frame} from './frame.js';import {wet,level,hiss,sprays} from '../js/fire-wet.js';
export const FILES=['ember-at','ember-move','ember-fire','ember-body','ember-ground','ember-bits'];
const H='rgba16float',N=[100,40,36],CELL=.07,M=.62,SMALL=.5,ROUNDS=6,GHOSTS=3,STAY=.27,BURN=.55,OUT=.80,BITS=56,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},R=Math.random,pn=()=>R()*2-1,V=new THREE.Vector3();
// what lies there: snow, sand, water; how much of it boils
const LIES={shrine:[1,0,0,.75],court:[0,1,0,0],sundial:[0,1,0,0],choir:[0,0,1,1],glassworks:[0,0,0,.30],/* pale sand, which takes soot more softly than the red; what of the way lies in water: G.wet */shore:[0,.30,0,0]};
export class EmberStep{
 constructor(w){this.w=w;this.g=w.g;this.f=new Float32Array(52);this.h=new Float32Array(48);this.go=null;this.mine=new Map();this.air=[0,1].map(()=>({pos:[0,0,0],height:1}))}
 async load(){const g=this.g,w=this.w,U=GPUBufferUsage.UNIFORM;await g.load(FILES.filter(f=>!g.files[f]));const two=n=>[0,1].map(i=>g.tex('ember '+n+i,N[0],N[1],n==='press'?'r32float':H,{dim:'3d',d:N[2]}));
  this.A=g.buf('ember step',208,U);this.B=g.buf('ember body',192,U);this.V=two('goes');this.G=two('gas');this.P=two('press');this.D=g.tex('ember crowd',N[0],N[1],'r32float',{dim:'3d',d:N[2]});
  this.kM=g.kernel('ember move',['ember-move']);this.dF=g.draw('ember fire',['ember-fire'],{targets:[H],cull:'front',blend:'over'});this.dB=g.draw('ember body',['ember-body'],{targets:[H],blend:'over',depth:'depth32float'});this.dM=g.draw('ember soot',['ember-ground'],{fs:'fMul',targets:[H],blend:'mul',cull:'front'});this.dA=g.draw('ember light',['ember-ground'],{fs:'fAdd',targets:[H],blend:'add',cull:'front'});this.dE=g.draw('embers of the step',['ember-bits'],{targets:[H],blend:'add'});
  w.shine.push((p,tD)=>this.shine(p,tD));w.lays.push(p=>this.earth(p))}
 // show: gpu/fight-fx.js. A: js/weapons-fight.js
 listen(A,show){this.F=A.F;this.S=A;this.x=show;A.on((k,d)=>{if(k==='does'&&d.e.do==='step')this.begin(d);else if(k==='does'&&d.e.do==='fire'&&d.fire&&this.go)this.go.fire=d.fire;else if(k==='arrives'&&this.go&&!this.go.there)this.arrive();else if(k==='hit'&&d.burn&&d.event?.do!=='fire')this.mine.delete(d.target);else if(k==='hit'&&d.burn&&d.target)this.catches(d)})}
 // whoever goes up in it goes up with a rush
 catches(d){const G=this.go,m=this.S.targets().find(m=>m.id===d.target);/* the rules catch one or the other when nothing is to be seen any more: then he only flares up */this.mine.set(d.target,this.now-(!G||G.out?.30:0));if(!G||!m||(G.up??=new Set()).has(m.id))return;G.up.add(m.id);const y=m.y??G.a.y;this.x.pair.tear([m.x,y+m.h*.45,m.z],[0,1,0],{n:26,hot:.8,speed:5,wide:1.2,thick:1.6,life:.5,shut:.03});this.says('flare',{g:.7,r:1.05,w:.1});const b=this.x.pair.bodies.find(b=>b?.id===m.id);if(b)b.beat=1}

 clear(){this.go=null;this.mine.clear();this.lit=null;this.breathe()}
 get ready(){return!!(this.kM.p&&this.dF.p&&this.dB.p&&this.dM.p&&this.dA.p&&this.dE.p)}

 begin({at,to}){const x=to.x-at.x,z=to.z-at.z,L=Math.hypot(x,z);if(L<.3)return;const s=x/L,c=z/L,y=this.F.arena.y(to.x,to.z)??at.y,k=(y-at.y)/L;this.go={a:{...at},b:{x:to.x,y,z:to.z},L,s,c,k,t:0,new:true,u:0,was:0,there:0,arrives:.15,out:0,seed:R()*9,wet:this.floods(at,s,c,L),left:Array(GHOSTS).fill(-1),fire:null};this.kick(at,-s,-c);this.F.fx.jolt(s,c,7);this.says('swing',{g:1.1,r:.82,w:.05});this.says('flare',{g:.9,r:1.25,w:.05});
  this.flash=[this.go.a,0]}
 // where along it there is water: [how high it stands, from, to], or nothing
 floods(at,s,c,L){let a=null,b=0;if(this.w.place.depth)for(let i=0;i<=12;i++){const u=L*i/12;if(wet(this.w,at.x+s*u,at.z+c*u)){a??=u;b=u}}return a===null?null:[level(this.w,at.x+s*(a+b)/2,at.z+c*(a+b)/2),a-.2,b+.2]}
 arrive(){const G=this.go;G.there=1;G.u=G.L;G.arrives=Math.max(.02,G.t);this.kick(G.b,G.s,G.c);const fx=this.F.fx;fx.jolt(G.s,G.c,11);fx.cam.shake=Math.max(fx.cam.shake,.28);this.flash=[G.b,0];this.says('flare',{g:1.15,r:.58,w:.05});this.says('flare',{g:.6,r:.9,wait:.04})}
 // how much is still to be seen of the flames on somebody it has set alight: they go out with the rest, however long the rules burn him
 wanes(id){const t=this.mine.get(id);return t===undefined?1:1-ss(.50,1.0,this.now-t)}
 // recordings the fight has already (js/weapons-plain.js plays one more of them)
 says(n,o){this.F.snd?.play(n,o)}
 // what lies on the ground flies from under him
 kick(p,s,c){const g=this.x.g,o=this.w.own,L=LIES[this.w.place.id]||[0,0,0,0],y=p.y,w=wet(this.w,p.x,p.z);if(w){for(let i=0;i<4;i++)hiss(this.x,p.x-s*.4+pn()*.6,p.z-c*.4+pn()*.6,{r:.5,k:1,n:3});for(let i=0;i<6;i++)sprays(this.w,p.x+pn()*.4,p.z+pn()*.4,16,1.7,s*1.5+pn(),c*1.5+pn())}if(L[2]){o.pool?.drop(p.x,p.z,.40,.009);for(let i=0;i<4;i++)this.w.weather.splash?.({x:p.x+pn()*.3,z:p.z+pn()*.3,dx:s*1.6+pn()*1.6,dz:c*1.6+pn()*1.6,n:14,v:1.4,up:2.2+R()*1.6,k:1.6})}
  for(let i=0;i<22;i++){const a=R()*6.283,v=1.2+R()*3.4,x=Math.sin(a),z=Math.cos(a);if(!L[2]&&!w)g.puff(p.x+x*.25,y+.06+R()*.1,p.z+z*.25,x*v+s*1.4,.3+R()*.9,z*v+c*1.4,.40+R()*.45,.12+R()*.20,L[0]||L[1]?.42:.24,0)}
  if(!L[2]&&!w)for(let i=0;i<60;i++){const a=R()*6.283,v=1.5+R()*R()*6,x=Math.sin(a),z=Math.cos(a);g.bit(p.x+x*.2,y+.04,p.z+z*.2,x*v+s*1.5,.8+R()*3.2,z*v+c*1.5,.3+R()*.45,.0034+R()*.004,L[0]?0:2,1.05)}
  this.x.pair.tear([p.x,y+.8,p.z],[s*.7,.75,c*.7],{n:34,hot:.85,speed:7,wide:1.1,thick:1.5,life:.42,shut:.022})}

 // raw: real seconds
 step(raw){this.now=(this.now||0)+raw;const G=this.go;if(this.flash&&(this.flash[1]+=raw)>.30)this.flash=null;if(!G)return;G.t+=raw;const p=this.F.pos;if(!G.there){G.u=Math.max(G.u,cl((p.x-G.a.x)*G.s+(p.z-G.a.z)*G.c,0,G.L));G.arrives=Math.max(.15,G.t+.03);if(G.t>.6)G.there=1}
  for(let j=0;j<GHOSTS;j++){if(G.left[j]>=0)G.left[j]+=raw/STAY;else if(G.u>=this.stands(G,j)+.05)G.left[j]=0}
  /* struck in the middle of it, or begun anew: then there is no fire of the rules, and none here *//* and it is of the moment: the rules' fire goes on, what is seen of it does not (the owner: nothing lingers) */const burns=(G.fire?G.fire.left>0:G.t<.45)&&G.t<G.arrives+BURN;if(!burns)G.out+=raw;this.dt=(this.dt||0)+raw;this.breathe();if(G.out>OUT){this.go=null;this.breathe()}
  if(G.wet&&!G.out&&G.u>G.wet[1]&&R()<raw*22){const u=G.wet[1]+R()*(Math.min(G.u,G.wet[2])-G.wet[1]);hiss(this.x,G.a.x+G.s*u+pn()*.35,G.a.z+G.c*u+pn()*.35,{r:.35,k:.6,n:4})}
  const P=this.w.own?.pool;if(P&&G.there&&!G.out&&R()<raw*16){const u=R()*G.L;P.drop(G.a.x+G.s*u+pn()*.3,G.a.z+G.c*u+pn()*.3,.10,.0025)}}
 stands(G,j){return G.L*(j+.04)/GHOSTS}
 // the air over it swims (the renderer's own, world.haze)
 breathe(){const Z=this.w.haze,G=this.go;this.air.forEach((a,i)=>{const at=Z.indexOf(a);if(!G||G.out>.25){if(at>=0)Z.splice(at,1);return}const u=G.L*(i?.78:.22),q=G.there?1:cl(G.u/G.L*1.3-(i?.5:0));a.pos=[G.a.x+G.s*u,G.a.y+G.k*u+.25,G.a.z+G.c*u];a.height=.25+1.25*q*(1-G.out*3);if(at<0)Z.unshift(a)})}
 // the lamp the fight keeps for its own fires (pair-fx.js, lamps): where, what colour, how strong, how wide, how far
 lamp(){const G=this.go;let b=null;if(this.flash){const [p,t]=this.flash,k=150*Math.exp(-t*15);b={p:[p.x,p.y+1.0,p.z],c:[1,.47,.14],k,r:.10,far:9}}if(!G)return b;const T=G.t,u=G.there?G.L*(.5+.16*Math.sin(T*2.3+G.seed)):G.u,k=(G.there?46+30*Math.exp(-(T-G.arrives)*3):60)*(.80+.20*Math.sin(T*19+Math.sin(T*7.3)*2)*Math.sin(T*12.1+G.seed))*(1-ss(0,.42,G.out));if(b&&b.k>k)return b;return k>.05?{p:[G.a.x+G.s*u,G.a.y+G.k*u+.95+.12*Math.sin(T*5.1),G.a.z+G.c*u],c:[1,.35,.075],k,r:.42,far:8}:b}
 get sudden(){return this.flash&&this.flash[1]<.1?1:0}

 fill(dt){const G=this.go,f=this.f,W=this.w.wind,L=LIES[this.w.place.id]||[0,0,0,0];let w=W?.gust?W.gust(G.a.x,G.a.z):0;w=((W?.base??.3)+.8*w);const wx=(W?.x||0)*w,wz=(W?.z||0)*w,on=G.there||G.u<=0?0:1,fl=t=>t<0?0:Math.exp(-t/.05)*ss(.30,.18,t);
  f.set([...N,CELL,G.a.x-G.s*M,G.a.y-G.k*M,G.a.z-G.c*M,dt,G.s,G.c,G.t,G.new?1:0,G.L,G.k,.40,G.seed,G.u,on,G.out?1-ss(0,.30,G.out):1,G.out,wx*G.s+wz*G.c,0,wx*G.c-wz*G.s,G.wet?.85:L[3],L[0],L[1],G.wet?1:L[2],cl((frame.uMoonCol.value.x-3.5)/8),G.arrives,fl(G.t),G.there?fl(G.t-G.arrives):0,G.was]);let i=32;
  const put=(x,z,r,h)=>{const e=x-G.a.x,q=z-G.a.z,u=e*G.s+q*G.c+M,v=e*G.c-q*G.s;if(i<48&&u>-.6&&u<G.L+2*M+.6&&Math.abs(v)<1.8){f.set([u,v,r,h],i);i+=4}};const p=this.F.pos;if(G.there&&G.t>G.arrives+.25)put(p.x,p.z,.34,1.9);for(const m of this.S.targets())put(m.x,m.z,Math.min(m.r,1),m.h*.92);f.fill(0,i);/* all of a flooded floor lies under water, of a beach what is lower than it */f.set(G.wet||[1e3,-99,999],48);this.g.d.queue.writeBuffer(this.A,0,f)}
 // into the encoder, before the scene is drawn
 move(e){const G=this.go;if(!G||!this.ready||!(this.dt>0)&&!G.new)return;const q=this.w.fight.pair,dt=Math.min(this.dt||0,1/30);this.fill(dt);this.dt=0;const n=N.map(v=>v/4),{A,V:v,G:T,P,D}=this;this.kM.run(e,{A,tV:v[0],tG:T[0],oV:v[1],oG:T[1]},...n);q.div.run(e,{tV:v[1],oD:D},...n);q.jac.many(e,Array.from({length:ROUNDS},(_,k)=>[{tP:P[k&1],tD:D,oP:P[1-(k&1)]},...n]));q.push.run(e,{tP:P[0],tV:v[1],oV:v[0]},...n);T.reverse();G.was=G.u;G.new=false;G.ran=true;
  if(!G.there||!G.him)this.take(e)}
 // his body as it is now, off the card (js/hero.js bends it there: skin.js)
 take(e){const G=this.go,root=this.F.hero.root,L=[];let P=null,No=null,count=1;root.traverse(o=>{if(!o.isMesh||!/^hero_/.test(o.name)||!o.geometry.index)return;for(let q=o;q;q=q.parent)if(!q.visible)return;const p=this.g.b.get(o.geometry.attributes.position).buffer,n=this.g.b.get(o.geometry.attributes.normal).buffer,i=this.g.b.get(o.geometry.index).buffer;if(!p||!n||!i||P&&p!==P)return;P=p;No=n;count=o.geometry.attributes.position.count;L.push({i,n:o.geometry.index.count,f:i.size/o.geometry.index.count>=3.9?'uint32':'uint16'})});if(!P)return;
  if(!this.oP||this.oP.size<P.size){this.oP=this.g.storage('ember him',P.size);this.oN=this.g.storage('ember him looks',No.size)}e.copyBufferToBuffer(P,0,this.oP,0,P.size);e.copyBufferToBuffer(No,0,this.oN,0,No.size);G.him=L;G.each=Math.round(P.size/4/count);G.m=root.matrixWorld.elements.slice()}
 // once it is known how far everything is
 look(e){this.lit=null;const G=this.go;if(!G?.ran)return;const {w,h,gD}=this.w.pipe,a=Math.ceil(w*SMALL),b=Math.ceil(h*SMALL),U=GPUTextureUsage;if(this.fw!==a||this.fh!==b){this.T?.destroy();this.Z?.destroy();this.T=this.g.tex('ember fire',a,b,H,{usage:U.TEXTURE_BINDING|U.RENDER_ATTACHMENT});this.Z=this.g.tex('ember near',a,b,'depth32float',{usage:U.RENDER_ATTACHMENT});this.fw=a;this.fh=b}const r=this.rect(a,b);if(!r)return;
  {const p=this.g.pass(e,'ember fire',[this.T],{clear:true});p.setScissorRect(...r);this.dF.use(p,{A:this.A,tG:this.G[0],tV:this.V[0],tD:gD});p.draw(36);p.end()}
  /* his bodies over it, so that they are seen */if(G.him&&G.left.some(t=>t>=0&&t<1)){const f=this.h,m=G.m;f.set([m[0],m[4],m[8],G.each,m[1],m[5],m[9],cl((frame.uMoonCol.value.x-3.5)/8),m[2],m[6],m[10],0,G.s,G.k,G.c,G.t]);G.left.forEach((t,j)=>{const u=this.stands(G,j);f.set([G.a.x+G.s*u,G.a.y+G.k*u,G.a.z+G.c*u,t],16+j*4)});this.g.d.queue.writeBuffer(this.B,0,f);const p=this.g.pass(e,'ember body',[this.T],{clear:false,depth:this.g.view(this.Z)});p.setScissorRect(...r);this.dB.use(p,{A:this.B,P:this.oP,N:this.oN,tD:gD});for(const l of G.him){p.setIndexBuffer(l.i,l.f);p.drawIndexed(l.n,GHOSTS)}p.end()}
  this.lit=r}
 // the piece of the picture it can be seen in
 rect(a,b){const G=this.go,M4=frame.uVPn.value;let x0=1,x1=-1,y0=1,y1=-1;for(let i=0;i<8;i++){const u=i&1?G.L+M+.3:-M-.9,y=i&2?N[1]*CELL:-.1,z=(i&4?.5:-.5)*N[2]*CELL*1.1;V.set(G.a.x+u*G.s+z*G.c,G.a.y+G.k*u+y,G.a.z+u*G.c-z*G.s).applyMatrix4(M4);if(!(V.z>0&&V.z<1))return[0,0,a,b];x0=Math.min(x0,V.x);x1=Math.max(x1,V.x);y0=Math.min(y0,V.y);y1=Math.max(y1,V.y)}const L=Math.floor(cl(x0*.5+.5)*a),W=Math.ceil(cl(x1*.5+.5)*a)-L,T=Math.floor(cl(.5-y1*.5)*b),K=Math.ceil(cl(.5-y0*.5)*b)-T;return W>0&&K>0?[L,T,W,K]:null}
 earth(p){if(!this.go?.ran||!this.ready)return;const P=this.w.pipe,B={A:this.A,tD:P.gD,g0:P.g0,g1:P.g1,tG:this.G[0]};this.dM.use(p,B);p.draw(36);this.dA.use(p,B);p.draw(36)}
 shine(p,tD){const q=this.lit;if(!q||!this.go)return;const P=this.w.pipe,O=this.w.fight.pair.over,x=Math.max(0,q[0]*2-2),y=Math.max(0,q[1]*2-2);O.use(p,{tF:this.T,tD});p.setScissorRect(x,y,Math.min(P.w,(q[0]+q[2])*2+2)-x,Math.min(P.h,(q[1]+q[3])*2+2)-y);p.draw(3);p.setScissorRect(0,0,P.w,P.h);this.dE.use(p,{A:this.A,tD});p.draw(6,BITS)}
}
