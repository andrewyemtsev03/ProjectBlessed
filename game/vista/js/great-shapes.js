// A help for tests, never for players (?shapes=1): the ground every blow of the great ones covers and the parts a weapon can meet, drawn as lines over the picture. yellow: it warns   orange: the place is fixed   red: it hurts now   blue: parts, as wide as they are for a blade   white: a ring of sand
import {Vector3} from 'three';
const TAU=Math.PI*2;
export class Shapes{
 constructor(M){this.M=M;const c=this.c=document.createElement('canvas');c.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:5';document.body.append(c);this.v=new Vector3()}
 at(x,z,y){const v=this.v.set(x,y??(this.M.arena.y(x,z)??this.M.f.y)+.04,z).project(this.M.rig.cam);return[(v.x+1)/2*this.c.width,(1-v.y)/2*this.c.height]}
 line(P,col,w=2,fill){const g=this.c.getContext('2d');g.beginPath();P.forEach((p,i)=>g[i?'lineTo':'moveTo'](...this.at(...p)));g.closePath();if(fill){g.fillStyle=fill;g.fill('evenodd')}g.strokeStyle=col;g.lineWidth=w;g.stroke()}
 arc(x,z,r,a,b,n=40){return Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return[x+Math.sin(t)*r,z+Math.cos(t)*r]})}
 area(q){if(q.kind==='spot')return this.arc(q.x,q.z,q.R,0,TAU);if(q.kind==='lane'){const s=Math.sin(q.face),c=Math.cos(q.face),p=(u,v)=>[q.x+s*u+c*v,q.z+c*u-s*v];return[p(q.r,-q.half),p(q.r,q.half),p(q.R,q.half),p(q.R,-q.half)]}return[...this.arc(q.x,q.z,q.R,q.face+q.a,q.face+q.b),...this.arc(q.x,q.z,q.r,q.face+q.b,q.face+q.a)]}
 draw(){const c=this.c,m=this.M.m,S=m.f.state,q=m.hit;if(c.width!==innerWidth||c.height!==innerHeight){c.width=innerWidth;c.height=innerHeight}c.getContext('2d').clearRect(0,0,c.width,c.height);
  for(const z of m.zones())this.line(this.arc(z.x,z.z,z.r,0,TAU,20),z.open?'#7fd0ffcc':'#3f86c8aa',z.open?2:1);if(q&&(S==='wind'||S==='strike')){this.line(this.area(q),q.locked?'#ff9a2e':'#ffe14a',2);if(S==='strike'){const n=m.now();if(n&&m.A.shape!=='spot')for(const p of n.parts||[{}])this.line(this.area({...n,...p}),'#ff2a1a',3,'#ff2a1a55')}}for(const v of m.rings)this.line(this.arc(v.x,v.z,v.at,0,TAU),'#ffffff',3)}
}
