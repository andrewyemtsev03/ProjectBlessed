// What flies when glass is smashed in the glassworks, and where it comes to lie: twenty vessels' worth of splinters, the oldest swept away by the next. The way of each stands in wgsl/glassworks-splinters.wgsl; here only which vessel broke, when, and which way the blow went.
import {frame} from './frame.js';
const MANY=20,EACH=56;
export class Splinters{
 constructor(w,place){this.p=place;const g=this.g=w.g;this.w=w;this.f=new Float32Array(MANY*12);this.b=g.storage('splinters',this.f);this.k=g.draw('splinters',['glassworks-splinters'],{targets:['rgba16float'],blend:'over'});this.n=0;this.tone={}}
 // the colour of a vessel lies in its corners (four bytes behind each place)
 color(kind){return this.tone[kind]??=(()=>{const f=this.p.corners.get(kind)||this.p.corners.get(kind+'_broken_glass');if(!f)return[.35,.62,.48];const u=new Uint8Array(f.buffer),s=[0,0,0],n=f.length/8;let m=0;for(let i=0;i<n;i+=1+(n>>6)){for(let k=0;k<3;k++)s[k]+=u[i*32+12+k]/255;m++}return s.map(v=>v/m)})()}
 burst(j,dir=[0,0],hard=0){const i=this.n++%MANY;this.f.set([j.at[0],j.at[1],j.at[2],frame.uTime.value,...this.color(j.kind),j.r,dir[0],dir[1],hard,j.height],i*12);this.g.d.queue.writeBuffer(this.b,0,this.f)}
 clear(){this.f.fill(0);this.n=0;this.g.d.queue.writeBuffer(this.b,0,this.f)}
 draw(p){const n=Math.min(this.n,MANY);if(!n)return;this.k.use(p,{B:this.b,tD:this.w.pipe.gD});p.draw(6,n*EACH)}
}
