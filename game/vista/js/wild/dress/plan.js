/* A DRESSED STRETCH AS WRITTEN (carved-road.js) TURNED INTO PLACES. No three in here; the workers ask it. How such a file is written: js/wild/README.md.
   Where something lies is said in one of two ways:
     m, off    metres along the stretch's road from its beginning, and metres beside its middle: + to the right of who walks it that way, - to the left
     x, z      metres of the plan, after the word 'at'
   An area is a ring of plan points, {band:[m0,m1,off0,off1]} along the road, or {spot:[m,off,r]} a round one */
import road from './carved-road.js';
export const STRETCHES=[road];
/* metres, the squares the dressing comes and goes in: those of the ground (js/wild/squares.js) */export const TILE=160;
const mix=(a,b,t)=>a+(b-a)*t;
export class Stretch{
 constructor(def,J){this.def=def;const w=this.way=J.ways.find(w=>w.name===def.way);if(!w)throw Error(def.id+': no way is called '+def.way);const D=this.D=[0];for(let i=1;i<w.line.length;i++)D.push(D[i-1]+Math.hypot(w.line[i][0]-w.line[i-1][0],w.line[i][1]-w.line[i-1][1]));this.long=Math.min(def.long,D[D.length-1])}
 // the spot m metres along and off metres to the right, and which way the road goes there (yaw as three has it: 0 is +z)
 at(m,off=0){const L=this.way.line,D=this.D,at=v=>{let a=0,b=D.length-1;while(b-a>1){const c=a+b>>1;D[c]<=v?a=c:b=c}const t=(v-D[a])/(D[b]-D[a]||1);return[mix(L[a][0],L[b][0],t),mix(L[a][1],L[b][1],t)]},p=at(m),q=at(m-5),r=at(m+5),tx=r[0]-q[0],tz=r[1]-q[1],l=Math.hypot(tx,tz)||1;return[p[0]-tz/l*off,p[1]+tx/l*off,Math.atan2(tx,tz)]}
 ring(a){if(Array.isArray(a))return a;if(a.ring)return a.ring;if(a.spot){const [m,o,r]=a.spot,[x,z]=this.at(m,o);return Array.from({length:14},(_,i)=>{const t=i/14*Math.PI*2,k=r*(1+.13*Math.sin(t*3+m)+.09*Math.sin(t*5+o));return[x+Math.cos(t)*k,z+Math.sin(t)*k]})}
  const [m0,m1,a0,a1]=a.band,A=[],B=[],n=Math.max(1,Math.round((m1-m0)/8));for(let i=0;i<=n;i++){const m=mix(m0,m1,i/n);A.push(this.at(m,a0).slice(0,2));B.push(this.at(m,a1).slice(0,2))}return[...A,...B.reverse()]}
 // [kind, m, off, {}] or [kind, 'at', x, z, {}] => {kind, x, z, road: which way the road goes there, o}
 thing(t){if(t[1]==='at')return{kind:t[0],x:t[2],z:t[3],road:0,o:t[4]||{}};const [x,z,y]=this.at(t[1],t[2]);return{kind:t[0],x,z,road:y,o:t[3]||{}}}
 // how whole the paving is, m metres along
 whole(m){const W=this.def.paving;if(!W||m<W[0][0]||m>this.long)return 0;for(let i=1;i<W.length;i++)if(m<=W[i][0])return mix(W[i-1][1],W[i][1],(m-W[i-1][0])/(W[i][0]-W[i-1][0]));return W[W.length-1][1]}
 // the paved line in pieces some four metres long: [[x,z],[x,z],how whole]
 paved(){const o=[];if(this.def.paving)for(let m=this.def.paving[0][0];m<this.long;m+=4)o.push([this.at(m).slice(0,2),this.at(Math.min(m+4,this.long)).slice(0,2),this.whole(m+2)]);return o}
 // the box round everything it has, in whole metres
 get box(){if(this.box_)return this.box_;const b=[1e9,1e9,-1e9,-1e9];for(const g of this.def.grass||[])for(const [x,z] of this.ring(g)){b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],z);b[2]=Math.max(b[2],x);b[3]=Math.max(b[3],z)}return this.box_=b.map((v,i)=>i<2?Math.floor(v)-4:Math.ceil(v)+4)}
}
