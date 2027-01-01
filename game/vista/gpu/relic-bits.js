// What the arms of the Hanged Man's Hand throw up: black water, clods, straw. Thrown once, the card does the rest (wgsl/relic-bits.wgsl). A ring of eight thousand, the oldest make room
import {frame} from './frame.js';
export const FILES=['relic-bits'],WATER=0,EARTH=1,STRAW=2;
const N=8192,R=Math.random;
export class Bits{
 constructor(w){this.w=w;const g=this.g=w.g;this.f=new Float32Array(N*12);this.b=g.storage('relic bits',this.f);this.k=g.draw('relic bits',FILES,{targets:['rgba16float'],blend:'over'});/* how light the earth of the place is, 0 .. .99 */this.pale={shore:.80,sundial:.62,court:.55,ossuary:.42,shrine:.3,choir:.3,glassworks:.12,ringers:.35}[w.place.id||'shrine']??0;this.i=this.new=0;this.end=-1;this.land=[]}
 // it flies until it is down: when that is follows from here, with the ground as it is where it was thrown
 throw(kind,x,y,z,vx,vy,vz,size,ground,stay=0){const t=frame.uTime.value,g=kind===STRAW?4.5:9.8,h=Math.max(0,y-ground),life=Math.min(6,(vy+Math.sqrt(vy*vy+2*g*h))/g);this.f.set([x,y,z,t,vx,vy,vz,life,kind===EARTH?kind+this.pale*(.7+.3*R()):kind,size,R(),stay],this.i*12);this.i=(this.i+1)%N;this.new=Math.min(N,this.new+1);this.end=Math.max(this.end,t+life+stay);return life}
 clear(){this.f.fill(0);this.new=0;this.end=-1;this.g.d.queue.writeBuffer(this.b,0,this.f)}
 flush(){if(!this.new)return;const Q=this.g.d.queue,n=this.new,a=(this.i-n+N)%N,w=(i,c)=>Q.writeBuffer(this.b,i*48,this.f,i*12,c*12);if(a+n<=N)w(a,n);else{w(a,N-a);w(0,a+n-N)}this.new=0}
 draw(p,tD){if(frame.uTime.value>this.end||!this.k.p)return;this.k.use(p,{B:this.b,tD});p.draw(6,N)}
}
