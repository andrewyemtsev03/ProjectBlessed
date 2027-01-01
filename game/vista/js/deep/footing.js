/* Where one may stand, as the fight asks for it, on ground that moves: js/wild/footing.js with its own answers. Every height is asked for anew, none is kept, for the sinking floor has another one in every picture. What is more than a knee higher or deeper than where he stands is a wall: so the gap round the disc closes the moment it sets off, and opens when it lands */
import {Footing} from '../wild/footing.js';import {ground} from './ground.js';
const STEP=.42,CLIMB=1.25,WAYS=[.35,-.35,.75,-.75,1.15,-1.15,1.45,-1.45],CELL=.5;
export class Live extends Footing{
 constructor(world){super(world,{ground:(x,z)=>ground(x,z)??-99,water:()=>null,barred:()=>null},()=>null)}
 y(x,z){return ground(x,z)}
 top(x,z){return ground(x,z)??-99}
 on(x,z,pad=0){if(x!==x||z!==z)return false;const y=ground(x,z);if(y===null)return false;if(pad>.05)for(let i=0;i<4;i++){const a=i*1.5708+.4,q=ground(x+Math.cos(a)*pad,z+Math.sin(a)*pad);if(q===null||Math.abs(q-y)>STEP)return false}return true}
 cell(i,j){const x=(i+.5)*CELL,z=(j+.5)*CELL;return this.on(x,z,.3)?ground(x,z):NaN}
 into(){return-1}deep(){return false}
 ok(ax,az,x,z){const y=ground(x,z);if(y===null)return false;const a=ground(ax,az);if(a===null)return true;const d=y-a;return Math.abs(d)<=STEP&&!(d>.02&&d>CLIMB*Math.hypot(x-ax,z-az))}
 keep(p,r,was){if(!was)return this.clear(p,r);const dx=p.x-was.x,dz=p.z-was.z,l=Math.hypot(dx,dz),n=Math.max(1,Math.ceil(l/.12));let x=was.x,z=was.z;one:for(let i=0;i<n;i++){const a=dx/n,b=dz/n;if(this.ok(x,z,x+a,z+b)){x+=a;z+=b;continue}for(const w of WAYS){const c=Math.cos(w),s=Math.sin(w),e=(a*c-b*s)*c,f=(a*s+b*c)*c;if(this.ok(x,z,x+e,z+f)){x+=e;z+=f;continue one}}break}p.x=x;p.z=z}
}
