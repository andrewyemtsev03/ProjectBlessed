// What flies over the burning field, in the place of the storm (snow.js): sparks, ash, straw, and what his boots kick up. How it flies stands in wgsl/embers.wgsl.
import {frame} from './frame.js';
export const FILES=['embers'];
export class Embers{
 constructor(w){this.w=w;const g=this.g=w.g;let q=19;const S=new Float32Array(4*9000);for(let i=0;i<S.length;i++){q=(q*1664525+1013904223)>>>0;S[i]=q/2**32}this.D=g.storage('embers',S);this.f=new Float32Array(96*4).fill(-99);this.K=g.storage('steps',this.f);this.at=0;this.live=-9;this.on=true;this.t=1;this.drops=[];const mk=(l,vs)=>g.draw(l,['embers'],{vs,fs:'fs',targets:['rgba16float'],blend:'add'});this.k=[mk('sparks of the ring','vSpark'),mk('ash','vAsh'),mk('straw in the wind','vStraw'),mk('kicked up','vKick')]}
 tier(t){this.t=t.snow}
 // a boot comes down: earth, and where the fire has been ash and embers with it
 kick(x,y,z){const o=this.w.own,h=this.w.place.fire.warm(x,z),v=Math.hypot(o.vx,o.vz);this.throw(x,y,z,o.vx,o.vz,Math.min(.6,h*2.2),.45+Math.min(1,v*.14),h>.012)}
 // hot: how many of them glow, 0..1. hard: how high they fly. ash: grey flakes instead of earth
 throw(x,y,z,vx,vz,hot,hard,ash){const i=this.at++%48;this.f.set([x,y,z,frame.uTime.value,vx,vz,Math.min(.999,hot)+(ash?2:0),hard],i*8);this.g.d.queue.writeBuffer(this.K,i*32,this.f,i*8,8);this.live=frame.uTime.value}
 draw(p,tD){const b=this.w.own.blaze,[a,h,s,c]=this.k,n=this.t,r={tD,bz:b.b,S:b.S,D:this.D,K:this.K};a.use(p,r);p.draw(6,Math.round(2600*n));h.use(p,r);p.draw(6,Math.round(1500*n));s.use(p,r);p.draw(6,Math.round(700*n));if(frame.uTime.value-this.live<1.8){c.use(p,r);p.draw(6,48*32)}}
}
