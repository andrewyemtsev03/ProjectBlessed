// Footprints: the map from above that js/trail.js draws, on this device (wgsl/trail.wgsl). Same calls: foot, press, step.
import * as THREE from 'three';import {WET} from './frame.js';
const MAX=64;
export class Trail{constructor(g,place,N=2048){this.g=g;const b=place.bounds,t=place.trail||{},U=GPUTextureUsage;this.rect=t.rect||[b.min[0],b.min[2],b.max[0]-b.min[0],b.max[2]-b.min[2]];this.t=g.tex('footprints',N,N,'rg8unorm',{usage:U.TEXTURE_BINDING|U.RENDER_ATTACHMENT|U.COPY_SRC});const x=new THREE.ExternalTexture(this.t);x.format=THREE.RGFormat;x.minFilter=x.magFilter=THREE.LinearFilter;x.generateMipmaps=false;
  WET.tTrail.value=x;WET.uTrailR.value.set(...this.rect);WET.uTrailD.value=t.depth??.11;this.fill=t.fill??240;this.q=[];this.age=0;this.o=t;this.stamp=g.draw('footprints',['trail'],{targets:['rg8unorm'],blend:'max'});this.fade=g.draw('footprints fade',['trail'],{vs:'vAll',fs:'fAll',targets:['rg8unorm'],blend:'sub'});this.A=g.buf('trail A',new Float32Array(this.rect),GPUBufferUsage.UNIFORM);}
 // tracks that were there before, walked along the lines of the place
 start(){const t=this.o;for(const l of t.paths||[]){let k=0;for(let i=0;i<l.length-1;i++){const [x0,z0]=l[i],[x1,z1]=l[i+1],L=Math.hypot(x1-x0,z1-z0),a=Math.atan2(x1-x0,z1-z0);for(let d=0;d<L;d+=.46){const f=d/L,s=k++&1?1:-1;this.foot(x0+(x1-x0)*f+Math.cos(a)*.12*s+Math.sin(k*7.3)*.03,z0+(z1-z0)*f-Math.sin(a)*.12*s+Math.cos(k*5.1)*.03,a+s*.12+Math.sin(k*3.7)*.1,(t.old??.7)*(.8+.2*Math.sin(k*2.3)),s);}}}while(this.q.length)this.flush();}
 foot(x,z,a,depth=1,side=1){this.q.push([x,z,a,.155,depth,side<0?-1:0]);this.q.push([x,z,a,.24,depth*.13,1]);}
 press(x,z,r,depth){this.q.push([x,z,0,r,depth,1]);}
 flush(){const g=this.g,n=Math.min(MAX,this.q.length);if(!n)return;const f=new Float32Array(MAX*8);this.q.splice(0,n).forEach((s,i)=>f.set([s[0],s[1],s[2],s[3],s[4],s[5],(((s[0]*7.3+s[1]*3.1)%1)+1)%1,0],i*8));const S=g.storage('stamps',f),e=g.d.createCommandEncoder(),p=g.pass(e,'footprints',[this.t]);this.stamp.use(p,{A:this.A,S});p.draw(6,n);p.end();g.d.queue.submit([e.finish()]);S.destroy();}
 step(dt){this.flush();this.age+=dt;if(this.age>this.fill/255){this.age=0;const g=this.g,e=g.d.createCommandEncoder(),p=g.pass(e,'footprints',[this.t]);this.none??=g.storage('none',new Float32Array(8));this.fade.use(p,{A:this.A,S:this.none});p.draw(3);p.end();g.d.queue.submit([e.finish()]);}}
}
