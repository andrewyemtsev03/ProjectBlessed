// The glass of the glassworks. Which vessel is whole, broken or gone, its corners and its ruins are Vera's (ossuary-glass.js); new is how it looks (wgsl/glassworks-glass.wgsl): clear blown glass in two layers, and a plainer shape for whatever is far away.
import * as THREE from 'three';import {Glass} from './ossuary-glass.js';import {frame} from './frame.js';
const NEAR=11;// metres: closer than that a vessel shows its finest shape
export class Vessels extends Glass{
 constructor(w,place){super(w,place,null,'glassworks-glass',{vs:'vs',fs:'fsShine'});this.kt=w.g.draw('glass, its colour',['glassworks-glass'],{vs:'vs',fs:'fsTint',targets:['rgba16float'],blend:'mul'});for(const p of this.list){const j=place.jars[p.jar];if(p.far)p.c.y=p.M.elements[13]+j.height*.4}}
 draw(pass){const w=this.w,cam=frame.uCam.value,view=w.view,L=this.list,o=this.o??=[];let n=0;for(let i=0;i<L.length;i++){const p=L[i];if(!p.on||view&&!this.near(view,p.c))continue;p.i=i;p.d=p.c.distanceToSquared(cam);p.at=this.at[p.d<NEAR*NEAR||!p.far?p.name:p.far];if(p.at)o[n++]=p}o.length=n;if(!n)return;o.sort((a,b)=>b.d-a.d);
  const r={tD:w.pipe.gD,J:this.J,S:this.S,tB:w.own.back};for(const k of [this.kt,this.kg]){k.use(pass,r);for(const p of o)pass.draw(p.at[1],1,p.at[0],p.i)}}
 near(view,c){for(const q of view.planes)if(q.distanceToPoint(c)<-1.7)return false;return true}
}
void THREE;
