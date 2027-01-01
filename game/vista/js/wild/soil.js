/* THE GROUND OF THE OPEN COUNTRY: the sum of js/grey/ground.js, with places built by hand set into it. The workers and the page use the same one, so what is seen and what he stands on cannot differ. No three in here.
   A place set in (gpu/wild/patch.js) is {id, box:[x0,z0,x1,z1], cell, n:[nx,nz], H}: a net of heights of its own, finer than the land's. Its box lies on the land's net (2.5 m), and along its rim its heights are those of the land: so the two meet without a step or a gap */
import {Ground,LAY} from '../grey/ground.js';
export class Soil extends Ground{
 constructor(...a){super(...a);this.sets=[];this.holes=[]}
 setIn(s){this.sets=this.sets.filter(o=>o.id!==s.id);this.sets.push(s);this.holes=this.sets.map(o=>o.box);this.kept.clear()}
 set(x,z){for(const s of this.sets){const b=s.box;if(x>b[0]&&z>b[1]&&x<b[2]&&z<b[3])return s}return null}
 // the height of its own triangles, each field cut the same way as the land's
 on(s,x,z){const u=(x-s.box[0])/s.cell,v=(z-s.box[1])/s.cell,i=Math.min(s.n[0]-2,Math.floor(u)),j=Math.min(s.n[1]-2,Math.floor(v)),f=u-i,g=v-j,o=j*s.n[0]+i,H=s.H,b=H[o+1],c=H[o+s.n[0]];if(f+g<=1){const a=H[o];return a+(b-a)*f+(c-a)*g}const d=H[o+s.n[0]+1];return d+(c-d)*(1-f)+(b-d)*(1-g)}
 height(x,z){const s=this.sets.length&&this.set(x,z);return s?this.on(s,x,z):super.height(x,z)}
 ground(x,z){const s=this.sets.length&&this.set(x,z);return s?this.on(s,x,z):super.ground(x,z)}
 /* the country's own ground there, whatever is set in */
 lay(x,z){return super.height(x,z)}
 /* water of a lake or a river there, or null; not the sea. Needs no height of the ground */
 running(x,z){const g=this.ground;this.ground=NONE;const w=this.water(x,z);this.ground=g;return w}
}
const NONE=()=>1;
// metres on the plan's net nearest to v
export const net=v=>Math.round(v/LAY.cell)*LAY.cell;
