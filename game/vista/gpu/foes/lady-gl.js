// Our Lady of the Fallen Window on this renderer. js/lady.js asks for a file of this name and gets this one (import map of the page); the other version's is js/lady-gl.js. It reads only her plain data (gaze, window, lamps, tears).
//  her window     the skirt is shut to every lamp's shadow map; what goes through its panes is laid on top, in their colours: from the fire inside her and from lamps outside, on surfaces, in wet stone and in the haze (wgsl/window*.wgsl, lady.wgsl).
//                 The fire inside has a second shadow map that leaves her out, so that hero and pillars throw their shadows into the colours
//  her gaze       a fan of light with the shadows of its lamp, on everything and in the air; flakes that drift through it light up (rayAir in wgsl/toll.wgsl)
//  her glass      wgsl/skirt.wgsl; the panes that come loose: wgsl/panes.wgsl
//  what stands higher than the fires (she, her pillars) gets the moon there: wgsl/high.wgsl
import * as THREE from 'three';import {surface,fromGLTF} from '../material.js';import {frame,MAXL} from '../frame.js';import {vec3,vec2,mix,dot,pow,abs,smoothstep,sin} from 'three/tsl';
// tears and the gold that drips off her chin: molten, a white heart in the head of the drop, a skin that darkens and cracks toward the edge and the tail. uv.y: from the tail (0) to the head (1)
const molten=({em,al,ro,G,Vw,P,uv})=>{al.assign(vec3(.008));ro.assign(1);const n=abs(dot(G,Vw)).toVar(),h=smoothstep(.10,.85,uv.y),w=sin(P.x.mul(23).add(uv.y.mul(9))).mul(sin(P.z.mul(27).add(uv.x.mul(12)))).mul(sin(P.y.mul(19))).mul(.5).add(.5),k=smoothstep(.30,.92,n.mul(.66).add(w.mul(.34))).mul(h.mul(.85).add(.15)).toVar();em.addAssign(mix(vec3(.010,.0004,0),vec3(.42,.032,.001),k).add(vec3(5.5,2.2,.36).mul(pow(k,4)).mul(h)))};
export async function surfaces(ctx){const snow=ctx.snow??1,base={ground:false,dynamic:true,foliage:0,glaze:.15,emissiveMap:null,emissive:null};
 const by={armour:{tint:[1.45,1.42,1.45],snow:.18,porous:.1,film:.45,vary:.12,cut:.3,emissive:[.4,.4,.4],em:1},head:{tint:[1.4,1.38,1.36],snow:.12,porous:.25,film:.35,vary:.08,cut:.3,emissive:[.5,.5,.5],em:1},eyes:{snow:0,porous:0,film:0,vary:0,glaze:0,doubleSided:true,emissive:[1,1,1]},lead:{snow:.10,porous:.1,film:.35,vary:.10,cut:.3,doubleSided:true},glass:{snow:0,cut:.01},cracks:{snow:0,porous:0,film:0,vary:0,glaze:0,cut:1,doubleSided:true,emissive:[1,.5,.15]},iron:{snow:0,porous:.2,film:.3,vary:.2},cape:{tint:[2.4,2.1,2.2],snow:.14,porous:.45,film:.10,vary:.10,cut:.3,cloth:.55,doubleSided:true},
  /* the wet grey of the choir's own piers: they were made for a snowfield and stood in the crypt like plaster */stone:{saturation:.38,tint:[1.34,1.40,1.46],snow:.9,porous:.6,film:.6,vary:.35,glaze:.5},hot:{saturation:.4,tint:[1.62,1.64,1.66],bump:3.6,snow:0,porous:.3,film:0,vary:.3,emissive:[0,0,0],em:2},cracks_p:{snow:0,film:0,vary:0,glaze:0,porous:0,cut:1,emissive:[1,.42,.1],em:1}};
 return(m,own)=>{const n=/^pillar_cracks/.test(m.name)?'cracks_p':m.name.replace(/^(lady|pillar)_/,''),{em,...o}=by[n]||{},s=fromGLTF(m,{...base,...o,...(own?{own:true}:{}),...(em?{emissiveMap:em===2?m.map:m.emissiveMap}:{}),...(n==='eyes'&&own?{paint:molten}:{}),vertexColors:!!m.vertexColors});s.uniforms.uSnowK.value*=snow;s.name=m.name;if(n==='eyes'&&own){s.k.emit.value.set(0,0,0);s.uniforms.uEmit={value:new THREE.Vector3()}}s.perMesh=!/^pillar_/.test(m.name);/* where a mesh was a picture ago is its own here (prevM), so the 22 pieces of a pillar share what they are made of */s.map=m.map;s.normalMap=m.normalMap;return s}}

const T='rgba16float',lum=c=>c.x*.21+c.y*.72+c.z*.07,U=globalThis.GPUBufferUsage;let dark;
const none=()=>{if(!dark){dark=new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1);dark.needsUpdate=true}return dark};
// what she and her pillars share in one place
const shared=w=>w.window??={W:w.g.buf('her window',384,U.UNIFORM),R:none(),C:none(),high:w.g.draw('moon high up',['high'],{targets:[T],blend:'add'})};
// the skirt's outline over direction and height, for the shaders
const outline=l=>{const k=l.info.skirt,W=k.nu,H=k.nv+1,d=new Uint16Array(W*H*4),h=THREE.DataUtils.toHalfFloat;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const o=(j*W+i)*4;d[o]=h(k.r[j*W+i]);d[o+1]=h(k.hem[i])}const R=new THREE.DataTexture(d,W,H,THREE.RGBAFormat,THREE.HalfFloatType);R.minFilter=R.magFilter=THREE.LinearFilter;R.needsUpdate=true;return R};

// the moon on what stands high. root: whose meshes; moon: how much; her: the burning skirt lights it as well
class High{constructor(w,root,moon,her){Object.assign(this,{w,root,y:0,moon,her});this.s=shared(w);this.u=w.g.buf('moon high up now',16,U.UNIFORM);this.lay=p=>this.draw(p);w.lays.push(this.lay)}
 tick(y){this.y=y}
 draw(p){const w=this.w,P=w.pipe,C=w.shadows.cast;if(this.n!==C.length){this.n=C.length;this.l=C.filter(o=>{if(o.kind!=='own'&&o.kind!=='stiff'||o.src?.userData.glass_)return false;for(let m=o.m;m;m=m.parent)if(m===this.root)return true;return false})}w.g.d.queue.writeBuffer(this.u,0,new Float32Array([this.y,this.moon,this.her?1:0,0]));
  for(const o of this.l){let v=true;for(let m=o.m;m&&v;m=m.parent)v=m.visible;if(!v)continue;this.s.high.use(p,{O0:o.u,A:this.u,S:typeof o.pos==='function'?o.pos():o.pos,W:this.s.W,tR:this.s.R,tC:this.s.C,tD:P.gD,g0:P.g0,g1:P.g1,g4:P.g4});p.setIndexBuffer(o.ib,'uint32');p.drawIndexed(o.count)}}
 leave(){this.w.lays=this.w.lays.filter(f=>f!==this.lay)}}
// a pillar's: its pieces fall one by one, so each throws a shadow of its own
export function high(world,meshes){for(const m of meshes){m.parent.userData.shadowRoot=true;if(!m.castShadow)m.userData.noShadow=true}let r=meshes[0];while(r.parent&&r.parent!==world.solid)r=r.parent;return new High(world,r,.16,false)}

export function enter(world,l){const g=world.g,s=shared(world),[heart,face]=l.live,D=(n,f,o)=>g.draw(n,[f],{targets:[T],...o}),list=[];s.R=outline(l);s.C=l.window.tint;
 // three draws neither pane; her glass is shut to the shadow maps, sparks and eyes throw no shadow; head and halo turn on joints of their own
 for(const m of [l.glass,l.bitsG])m.layers.set(5);l.glass.userData.glass_=true;for(const m of [l.crack,l.eyes,l.bitsG,l.gold])m.userData.noShadow=true;for(const m of [l.face0,l.halo])m.userData.shadowRoot=true;
 // what carries the head must not black out its light. (The skirt may: that is below and behind it)
 if(face)for(const m of [l.armour,l.face0,l.eyes,l.halo,l.gold])m.userData.lamp=face.i;
 // the fire inside her sees hero, pillars and place without her
 const alone={toll:true,i:MAXL+2,on:true,wide:true,skip:[2,3],near:.12,range:11,p:heart?.p||new THREE.Vector3(),live:false,without:l.root};if(heart){world.aside=[alone];world.setTier(world.tier)}
 const map=g.tex('window map',1024,512,T),find=g.kernel('window map',['window-map']),light=D('her light','lady',{blend:'add'}),mul=[],add=[];for(const cull of ['front','back']){mul.push(D('skirt takes','skirt',{fs:'fMul',blend:'mul',cull}));add.push(D('skirt gives','skirt',{fs:'fAdd',blend:'add',cull}))}
 const flat=(m,keys)=>({m,ib:g.buf('glass i',Uint32Array.from(m.geometry.index.array),U.INDEX),n:m.geometry.index.count,u:g.buf('glass now',80,U.UNIFORM),v:{},b:Object.fromEntries(keys.map(k=>[k,g.storage('glass '+k,m.geometry.attributes[k].array.byteLength)]))}),skirt=flat(l.glass,['uv']),loose=flat(l.bitsG,['position','normal','uv','aEdge']),panes=D('loose panes','panes',{blend:'over'});
 const fresh=(o,keys)=>{for(const k of keys){const a=o.m.geometry.attributes[k];if(o.v[k]!==a.version){o.v[k]=a.version;g.d.queue.writeBuffer(o.b[k],0,a.array)}}},mat=(o,k)=>{const f=new Float32Array(20);f.set(l.frame.matrixWorld.elements);f.set(k,16);g.d.queue.writeBuffer(o.u,0,f)};
 const f=new Float32Array(96),n=new Int32Array(f.buffer),at=new THREE.Vector3(),fi=l.live[1]?.i??-1,hi=l.live[0]?.i??-1,shows=m=>{for(;m;m=m.parent)if(!m.visible)return false;return true};let lit=false,burns=false,glass=false;
 // after the lamps have moved, before their shadows are drawn
 const early=e=>{const O=l.window,G=l.gaze,o=O.origin,b=l.b.Root.position.y,ly=l.lean*.55,sy=Math.sin(O.yaw),here=shows(l.root);glass=here&&l.glass.visible;const strength=glass?O.strength:0;burns=strength>.004&&!!heart;alone.live=burns&&!!alone.tiles;/* crypt.js: how near the hero stands to it */{const q=world.herLight??={x:0,z:0,k:0};q.x=G.body.x;q.z=G.body.z;q.k=here?Math.max(strength,G.strength*.8):0}
  f.set([o.x,o.y+b,o.z,O.yaw, ...l.info.axis,O.open,O.gone*.98, l.sw[0],l.sw[1]-Math.sin(ly)*1.6,l.lag,strength],0);if(heart)f.set([heart.p.x,heart.p.y,heart.p.z],12);f[15]=hi;const from=face&&G.strength>.02?face.p:G.origin;/* where its shadows are taken from */
  const gc=world.own?.gaze||[1,1,1,1];f.set([from.x,from.y,from.z,G.yaw, G.half,here?G.strength*gc[3]:0,here?G.warn:0,G.near, G.body.x,G.body.z,fi,G.range, G.colour[0]*gc[0],G.colour[1]*gc[1],G.colour[2]*gc[2],0],16);
  at.set(o.x,o.y+1.7,o.z);const L=burns?world.lamps.filter(q=>q.i!==hi&&q.i!==fi&&q.live.value.w>.02).map(q=>{const d=q.p.distanceTo(at);return[d<q.range?lum(q.colU.value)*q.live.value.w/(d*d+.4)*(1-d/q.range):0,q.i]}).filter(x=>x[0]>4e-3).sort((x,y)=>y[0]-x[0]).slice(0,3).map(x=>x[1]):[];while(L.length<3)L.push(-1);n.set([...L,alone.i],32);let k=0;for(const t of l.tears)if(!t.down&&t.position&&k<14)f.set([t.position.x,t.position.y,t.position.z,Math.min(1,t.t*6)],40+4*k++);n[36]=k;g.d.queue.writeBuffer(s.W,0,f);
  lit=here&&(burns||k>0||G.strength+G.warn>.003);if(burns)find.run(e,{W:s.W,tR:s.R,tC:s.C,oM:map},128,64);
  if(alone.live){const F=g.lampF,q=alone.i*24,t=alone.tiles;F.set([alone.p.x,alone.p.y,alone.p.z,0,0,0,0,alone.range],q);g.lampU.set([t[0],t[1],t[2],1],q+16);F.set([alone.near,alone.range,t[3],0],q+20);g.d.queue.writeBuffer(g.lampB,q*4,F,q,24)}
  // the flakes that drift through her gaze
  const on=here&&G.strength>.01;s.ray=on||s.ray;if(s.ray){frame.uRayA.value.set(from.x,from.y,from.z,on?G.strength:0);frame.uRayB.value.set(G.yaw,G.half,fi,-1);frame.uRayC.value.set(...G.colour);s.ray=on}
  if(glass)mat(skirt,[l.mats.glass.uniforms.uAlpha.value,0,0,0]);if(here&&l.bitsG.visible){mat(loose,[hi,fi,0,0]);fresh(loose,['position','normal','uv','aEdge'])}};
 const room=()=>{const {pR,pG,pB,pD}=world.probes.res;return{nodes:world.shadows.nodes,tris:world.shadows.tris,pR,pG,pB,pD,tFlame:world.fires.look}};
 const lay=p=>{const P=world.pipe,W={W:s.W,tR:s.R,tC:s.C,tD:P.gD};if(lit){light.use(p,{...W,g0:P.g0,g1:P.g1,g4:P.g4,tW:map,tM:P.med});p.draw(3)}},
  /* her glass comes last: the moon on her far side lies behind it */over=p=>{if(!glass)return;if(!world.soft.length)for(const n of ['position','normal'])g.b.updateAttribute(l.glass.geometry.attributes[n]);/* ?bend=0: three does not draw her glass, so it does not send it either */const P=world.pipe,q=x=>g.b.get(l.glass.geometry.attributes[x]).buffer;fresh(skirt,['uv']);const r={W:s.W,tR:s.R,tC:s.C,tD:P.gD,tB:P.t.taa[P.frameNo&1],tN:l.mats.glass.normalMap,tHim:P.zh,A:skirt.u,S:q('position'),N0:q('normal'),U:skirt.b.uv,...room()};for(const w of [0,1])for(const k of [mul[w],add[w]]){k.use(p,r);p.setIndexBuffer(skirt.ib,'uint32');p.drawIndexed(skirt.n)}},
  clear={on:()=>l.bitsG.visible&&shows(l.root),draw(p,tD,tB){panes.use(p,{tD,tB,tC:s.C,A:loose.u,S:loose.b.position,N0:loose.b.normal,U:loose.b.uv,E0:loose.b.aEdge,...room()});p.setIndexBuffer(loose.ib,'uint32');p.drawIndexed(loose.n)}};
 /* the shaders read her glass as the card has it, whoever bends it */for(const n of ['position','normal']){const a=l.glass.geometry.attributes[n];if(!g.b.get(a).buffer)g.b.createStorageAttribute(a)}
 world.early.push(early);world.lays.push(lay);const up=new High(world,l.root,.71,true);world.lays.push(over);world.clear.push(clear);
 l.draw={up,leave(){up.leave();world.early=world.early.filter(x=>x!==early);world.lays=world.lays.filter(x=>x!==lay&&x!==over);world.clear=world.clear.filter(x=>x!==clear);world.aside=[];frame.uRayA.value.w=0}}}
export function tick(l){l.draw?.up.tick(l.root.position.y)}
export function leave(world,l){l.draw?.leave();l.draw=null}
