/* THE LAND AS THE PAGE COUNTS IT. The plan is seven kilometres wide, and so far from nought the card's numbers are coarse: shadows would crawl, and edges tremble. So the page has a nought of its own, O: here = plan - O. Everything in the scene, the hero, the camera and every shader count from there; only this file and the workers know the plan.
   It is also what lets a place built by hand be set in as it is: while he is in it O is the place's own middle, and every number in its files holds (gpu/wild/patch.js, and js/wild/README.md).
   Heights are never shifted: nought is the sea */
import {Soil,LOW} from './soil.js';import {Kinds} from './kinds.js';import {Tread} from './tread.js';
const EDGE=14,ROUND=[];for(let x=-EDGE;x<=EDGE;x++)for(let z=-EDGE;z<=EDGE;z++){const l=Math.hypot(x,z);if(l&&l<=EDGE)ROUND.push([x,z,l])}ROUND.sort((a,b)=>a[2]-b[2]);
export class Land{
 constructor(J,H,O=[0,0]){this.J=J;this.H=H;this.soil=new Soil(J,H,1);this.O=O;this.half=this.soil.half}
 know(p,noise){this.kinds=new Kinds(p.n,this.half,p.A,p.B);this.tread=new Tread(p,this.half,noise)}
 here(x,z){return[x-this.O[0],z-this.O[1]]}
 plan(x,z){return[x+this.O[0],z+this.O[1]]}
 // the same questions as js/grey/ground.js answers: js/grey/walker.js asks them
 /* me: where he stands (gpu/wild/main.js). On a bridge its deck is the ground, as long as he is up there; under it, what lies under it */
 /* town: the bridge and the rim round it (gpu/wild/town.js), on the plan's metres: how high he stands there, and whether he may */
 ground(x,z){const X=x+this.O[0],Z=z+this.O[1],t=this.town?.y(X,Z)??null;if(t!==null)return t;const y=this.soil.over(X,Z,this.me?.y);return y!==null&&(this.me?.y??1e9)>y-LOW?y:this.soil.ground(X,Z)}
 water(x,z){return this.soil.water(x+this.O[0],z+this.O[1])}
 barred(x,z){const t=this.town?.barred(x+this.O[0],z+this.O[1]);if(t!==undefined)return t;return this.soil.barred(x+this.O[0],z+this.O[1],this.me?.y)}
 way(x,z){const X=x+this.O[0],Z=z+this.O[1];return this.soil.way(X,Z,this.soil.ground(X,Z))}
 deep(x,z){const w=this.water(x,z);return w===null?0:Math.max(0,w-this.ground(x,z))}
 up(x,z){const e=.8,a=(this.ground(x+e,z)-this.ground(x-e,z))/(2*e),b=(this.ground(x,z+e)-this.ground(x,z-e))/(2*e);return 1/Math.hypot(a,1,b)}
 /* metres to the water's edge, sea, river or brook alike: above nought on dry land, below it in the water, never more than EDGE. For who lives by the water (js/roam.js). Worked out at the corners of a net of one metre, each once, when somebody first asks there */
 shore(x,z){const i=Math.floor(x),j=Math.floor(z),f=x-i,g=z-j,a=this.rim(i,j),b=this.rim(i+1,j),c=this.rim(i,j+1),d=this.rim(i+1,j+1);return(a+(b-a)*f)*(1-g)+(c+(d-c)*f)*g}
 rim(i,j){const M=this.rims??=new Map(),W=this.wets??=new Map(),key=(i,j)=>i*65536+j,wet=(i,j)=>{const k=key(i,j);let w=W.get(k);if(w===undefined)W.set(k,w=this.deep(i,j)>0);return w},k=key(i,j);let d=M.get(k);if(d!==undefined)return d;if(W.size>90000){W.clear();M.clear()}const a=wet(i,j);d=EDGE;for(const [x,z,l] of ROUND)if(wet(i+x,j+z)!==a){d=l-.5;break}M.set(k,d=a?-d:d);return d}
 // the mean colour of the ground there, as light
 hue(x,z,to){if(this.town?.deck(x+this.O[0],z+this.O[1])!=null)return this.town.hue;const w=this.way(x,z);return this.kinds.mean(x+this.O[0],z+this.O[1],this.ground(x,z),this.up(x,z),w?w.d-.6:undefined,to)}
 // what lies under a boot: water, rock (and every slab), wood (the deck of a raft), earth, sand, turf, leaves or mud. Mud: the middle of a wallow, the last step before running water, and earth that the sea wets
 under(x,z){if(this.deep(x,z)>.04)return'water';const X=x+this.O[0],Z=z+this.O[1],h=this.ground(x,z);if(this.town?.deck(X,Z)!=null)return'rock';if(this.soil.over(X,Z,this.me?.y)===h)return this.soil.wood(X,Z)?'wood':'rock';const s=this.tread.stone(X,Z);if(s)return'rock';const t=this.tread.torn(X,Z),w=this.way(x,z);if(s===false||w&&w.d<.8)return'earth';if(t>.95)return'mud';if(t>0)return'earth';const made=this.soil.made(X,Z);if(made==='dust')return'earth';if(made!=='turf'&&this.up(x,z)<.78)return'rock';
  const k=this.kinds.at(X,Z);if(h<1.8)return k[1]+k[4]>k[2]&&k[4]>.2?'mud':'sand';for(const [a,b] of [[1.3,0],[-1.3,0],[0,1.3],[0,-1.3]]){const y=this.water(x+a,z+b);if(y!==null&&y>this.ground(x+a,z+b)&&h-y<.4)return k[2]>.4?'sand':'mud'}let b=0;for(let i=1;i<5;i++)if(k[i]>k[b])b=i;return['turf','earth','sand','rock','leaves'][b]}
}
