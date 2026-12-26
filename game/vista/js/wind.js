// One wind for the whole place. It has a direction, a base strength, and gusts that roll over the ground as fronts: they reach one end first and the
// other end seconds later. The shaders read the same field (gust() in glsl.js), so chains, snow, fog, fire, cloth and light all answer to the same gust.
import {frame} from './pipeline.js';
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
export class Wind{
 constructor(o={}){const d=o.dir||[1,0],l=Math.hypot(d[0],d[1])||1;this.x=d[0]/l;this.z=d[1]/l;this.base=o.base??2.2;this.more=o.gust??5;this.roll=o.roll??9;this.air=0;this.front=o.start??0;this.d=frame.tNoise.value.image.data;this.g=0;this.t=0;this.set(0);}
 // the red channel of the shared noise, read the way the graphics card reads it
 n(u,v){const N=256,d=this.d,x=(u-Math.floor(u))*N-.5,y=(v-Math.floor(v))*N-.5,X=Math.floor(x),Y=Math.floor(y),f=x-X,g=y-Y,at=(i,j)=>d[((j&255)*N+(i&255))*4]/255;return(at(X,Y)*(1-f)+at(X+1,Y)*f)*(1-g)+(at(X,Y+1)*(1-f)+at(X+1,Y+1)*f)*g}
 // 0 calm .. 1 the middle of a gust
 gust(x,z){const s=x*this.x+z*this.z,c=z*this.x-x*this.z;return ss(.40,.80,this.n((s-this.front)*.0125,c*.0085+this.front*.0011))}
 speed(x,z){return this.base+this.more*this.gust(x,z)}
 set(dt){const a=this.air,f=this.front;this.g=this.gust(0,0);this.air+=(this.base+this.more*this.g)*dt;this.front+=this.roll*dt;frame.uWd.value.set(this.x,this.z,this.base,this.more);frame.uWo.value.set(this.air,this.front,a,f);}
 step(dt){this.t+=dt;this.set(dt);}
}
