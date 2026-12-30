// What the Chaos Harvester throws into the air, on the WebGPU version: the sheet of fire behind the giant blade, the line of fire it leaves on the ground, the smoke Death comes out of and goes back into. No rules in here. Colours: CHAOS (js/maw-fx.js) alone.
//   const fx=await HarvestFx.load(world,ground)       null without WebGPU. ground: (x,z)=>height or null
//   fx.cut(inner,outer,k)     every frame while he strikes: where both ends of his blade are, [x,y,z]; k 0..1. fx.lift() ends that sheet
//   fx.burn(x,z,{wide,high,secs})   one tongue of the wake     fx.smoke(from,to,{T,size,edge,swing})   one cloud on its way
//   fx.lamp(p,k,out,stand)    the fight's lamp for flashes     fx.step(raw)   once a frame     fx.clear()
// Rings of fixed size. At rest nothing is written and nothing drawn.
import {CHAOS,chaosColours} from '../maw-fx.js';
const FILES=['harvest-trail','harvest-wake','harvest-smoke'],WAY=72,WAKES=220,CLOUDS=520,LIFE=.46,H='rgba16float',R=Math.random;
export class HarvestFx{
 static async load(world,ground){const g=world?.g;if(!g?.draw||!world.shine)return null;const f=new HarvestFx(world,ground);await g.load(FILES.filter(n=>!g.files[n]));f.make();await g.ready();world.shine.push((p,tD)=>f.draw(p,tD));return f}
 constructor(w,ground){this.w=w;this.g=w.g;this.ground=ground;this.now=0;this.h=[];this.fk=new Float32Array((WAY+1)*8);this.fw=new Float32Array(WAKES*8);this.fs=new Float32Array(CLOUDS*12);this.fa=new Float32Array(4);this.zero()}
 zero(){this.h.length=0;this.wi=this.wn=this.si=this.sn=0;this.tw=this.ts=-1;this.fw.fill(0);this.fs.fill(0);this.dw=this.ds=true}
 make(){const g=this.g,T={targets:[H],blend:'over'};this.K=g.storage('harvest way',this.fk);this.W=g.storage('harvest wake',this.fw);this.S=g.storage('harvest smoke',this.fs);this.A=g.buf('harvest now',16,GPUBufferUsage.UNIFORM);this.C=g.buf('harvest chaos',chaosColours(),GPUBufferUsage.UNIFORM);this.pK=g.draw('harvest way',[FILES[0]],T);this.pW=g.draw('harvest wake',[FILES[1]],T);this.pS=g.draw('harvest smoke',[FILES[2]],T)}
 cut(a,b,k=1){this.h.push({a:[...a],b:[...b],k,t:this.now});if(this.h.length>240)this.h.shift()}
 lift(){const l=this.h.at(-1);if(l)l.k=-1}
 burn(x,z,{wide=.6,high=1.3,secs=1.4}={}){const y=this.ground(x,z);if(y===null||y===undefined)return;this.fw.set([x,y,z,this.now+R()*.05,wide*(.8+R()*.5),high*(.65+R()*.7),secs*(.6+R()*.7),R()],this.wi*8);this.wi=(this.wi+1)%WAKES;this.wn=Math.min(WAKES,this.wn+1);this.tw=Math.max(this.tw,this.now+secs*1.35+.1);this.dw=true}
 smoke(p,q,{T=.6,size=.7,edge=1,swing=.4,late=0}={}){this.fs.set([...p,this.now+late,...q,T,size,R(),edge,swing],this.si*12);this.si=(this.si+1)%CLOUDS;this.sn=Math.min(CLOUDS,this.sn+1);this.ts=Math.max(this.ts,this.now+late+T);this.ds=true}
 lamp(p,k,out=.3,stand=.05){this.w.fx?.pair?.light?.(p,CHAOS.light,k,out,stand)}
 clear(){this.zero()}
 step(raw){this.now+=raw;while(this.h.length&&this.now-this.h[0].t>LIFE)this.h.shift()}
 draw(p,tD){const Q=this.g.d.queue,n=this.h.length,w=this.now<this.tw,s=this.now<this.ts;if(n<2&&!w&&!s)return;if(!this.pK.p||!this.pW.p||!this.pS.p)return;this.fa[0]=this.now;Q.writeBuffer(this.A,0,this.fa);
  if(s){if(this.ds){Q.writeBuffer(this.S,0,this.fs);this.ds=false}this.pS.use(p,{S:this.S,CH:this.C,A:this.A,tD});p.draw(6,this.sn)}
  if(w){if(this.dw){Q.writeBuffer(this.W,0,this.fw);this.dw=false}this.pW.use(p,{S:this.W,CH:this.C,A:this.A,tD});p.draw(6,this.wn)}
  if(n>1){const f=this.fk,m=Math.min(n,WAY);for(let i=0;i<m;i++){const h=this.h[n-1-i],age=Math.min(1,(this.now-h.t)/LIFE);f.set([...h.a,age,...h.b,h.k],i*8)}Q.writeBuffer(this.K,0,f,0,m*8);this.pK.use(p,{S:this.K,CH:this.C,tD});p.draw((m-1)*6)}}
}
