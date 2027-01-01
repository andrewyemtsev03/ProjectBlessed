// What one sees beyond the Lost Shore: the sky of a bright clear day with its clouds, the open sea to the horizon, and the wooded hills behind the jungle. Drawn in the sea's pass (gpu/shore-sea.js) by wgsl/shore-sky.wgsl.
// The clouds are worked out into one picture of the whole horizon (wgsl/shore-cloud.wgsl), a tile in each frame, and only when the sun has gone on a little: what it costs while one plays is a look into that picture.
// Every place's light still comes from gpu/shore.js (HOURS: z, s). Here stands only how the sky LOOKS, and what water and wet sand mirror of it
export const FILES=['shore-sky','shore-cloud','shore-billow','shore-wood','shore-less'];
/* THE CLOUDS, by hand: way (degrees from the back, -z, to the right, +x; the camera looks to 30), how far off, half as wide, half as deep, foot, height (kilometres), how whole it is (1: one firm body, .6: torn). Low banks far out over the sea and behind the headland, a few nearer ones, and the sky overhead left free */
const CLOUDS=[
 /* before him, over the hills and the headland */[46,17,3.6,2.0,1.05,1.9,1],[63,24,5.6,2.6,1.15,2.3,1],[81,20,3.0,1.6,1.05,1.25,.9],[28,27,4.6,2.2,1.3,1.8,.92],[8,22,3.3,1.8,1.25,1.7,.95],[-13,26,5.0,2.4,1.25,2.1,1],[-34,19,2.6,1.5,1.15,1.2,.85],[54,9.5,.95,.7,1.35,.42,.72],[19,10.5,1.2,.8,1.55,.5,.72],
 /* out at sea */[101,28,6.4,2.6,1.0,2.2,1],[123,24,3.6,2.0,1.05,1.5,.92],[142,30,6.8,3.0,1.05,2.6,1],[166,25,3.6,1.8,1.05,1.3,.9],[188,29,6.0,2.6,1.1,2.0,1],[212,24,3.2,1.7,1.1,1.2,.88],[111,12,1.1,.8,1.5,.45,.7],[154,11,1.3,.8,1.6,.5,.7],[201,13,1.5,.9,1.5,.55,.74],
 /* toward the cove */[236,27,5.4,2.4,1.1,1.9,.98],[262,22,3.1,1.7,1.1,1.3,.9],[285,28,6.0,2.6,1.2,2.2,1],[309,21,2.8,1.6,1.15,1.2,.86]];
/* HOW THE SKY LOOKS at an hour: overhead, at the horizon, sunlight on a cloud (times the sun's own colour), what its shade takes from the sky, how bright the far wood is, the haze before it */
const HOURS=[
 {h:.5, top:[.010,.022,.062],low:[.034,.056,.098],sun:.30,shade:.9,wood:1,haze:[.020,.032,.055]},
 {h:5.4,top:[.060,.120,.300],low:[.42,.33,.34],sun:.10,shade:.8,wood:.66,haze:[.16,.15,.18]},
 {h:7.5,top:[.060,.230,.740],low:[.62,.70,.82],sun:.125,shade:.8,wood:.66,haze:[.30,.38,.48]},
 {h:10, top:[.030,.180,.740],low:[.48,.75,1.10],sun:.115,shade:.8,wood:.66,haze:[.25,.42,.58]},
 {h:14.6,top:[.030,.180,.740],low:[.48,.75,1.10],sun:.115,shade:.8,wood:.66,haze:[.25,.42,.58]},
 {h:16.6,top:[.060,.210,.700],low:[.66,.72,.84],sun:.125,shade:.8,wood:.66,haze:[.32,.38,.46]},
 {h:18.2,top:[.060,.130,.400],low:[.86,.50,.32],sun:.13,shade:.7,wood:1,haze:[.34,.25,.22]},
 {h:19.2,top:[.040,.075,.210],low:[.40,.25,.22],sun:.10,shade:.7,wood:1,haze:[.14,.11,.12]},
 {h:20.6,top:[.014,.030,.080],low:[.050,.070,.110],sun:.30,shade:.9,wood:1,haze:[.028,.040,.062]}];
const at=(h,f)=>{const n=HOURS.length;let i=0;while(i<n&&HOURS[i].h<=h)i++;const a=HOURS[(i+n-1)%n],b=HOURS[i%n],s=(b.h-a.h+24)%24||24,u=((h-a.h+24)%24)/s,t=u*u*(3-2*u),x=f(a),y=f(b);return Array.isArray(x)?x.map((v,k)=>v+(y[k]-v)*t):x+(y-x)*t};
const W=4096,H=512,TILE=256,TILES=W/TILE*(H/TILE),DRIFT=.022/360;/* turns in a second: a kilometre a minute, twenty kilometres off */
export class Sky{
 constructor(w){this.w=w;const g=this.g=w.g,U=GPUBufferUsage.UNIFORM;this.f=new Float32Array(20);this.Y=g.buf('shore sky',this.f,U);this.t=0;this.turn=0;
  this.cloud=g.tex('clouds',W,H,'rgba8unorm');this.billow=g.tex('billow',96,96,'rgba8unorm',{dim:'3d',d:96});this.N=1024;this.M=8;this.wood=g.tex('wood',this.N,this.N,'rgba8unorm',{mips:this.M});
  this.k={cloud:g.kernel('clouds',['shore-cloud']),billow:g.kernel('billow',['shore-billow']),wood:g.kernel('wood',['shore-wood']),less:g.kernel('wood smaller',['shore-less'])};
  /* near ones first: each hides what is behind it */this.L=[...CLOUDS].sort((a,b)=>a[1]-b[1]);this.tiles=Array.from({length:TILES},()=>g.buf('cloud tile',(8+64*4)*4,U));this.next=0;this.left=0;this.sun=[9,9,9];this.res={Y:this.Y,tCloud:this.cloud,tWood:this.wood}}
 hour(h){const o=this.now={};for(const k of ['top','low','sun','shade','wood','haze'])o[k]=at(h,q=>q[k])}
 step(dt){this.turn+=dt*DRIFT;this.t+=dt}
 // what the clouds of a tile need to know
 tile(i){const f=new Float32Array(8+256),s=this.sun;f.set([i%(W/TILE)*TILE,Math.floor(i/(W/TILE))*TILE,this.L.length,0,...s,0]);this.L.forEach((c,k)=>f.set([(c[0]+360)%360*Math.PI/180,c[1],c[2],c[3],c[4],c[5],c[6],k*1.618+.3],8+k*8));this.g.d.queue.writeBuffer(this.tiles[i],0,f);this.k.cloud.run(this.e,{C:this.tiles[i],tB:this.billow,oC:this.cloud},TILE/8,TILE/8)}
 before(e,dir,col){const g=this.g,o=this.now;if(!o)return;this.e=e;
  if(!this.made){this.made=true;this.k.billow.run(e,{oB:this.billow},24,24,24);const v=[...Array(this.M).keys()].map(m=>this.wood.createView({baseMipLevel:m,mipLevelCount:1}));this.k.wood.run(e,{oT:v[0]},this.N/8,this.N/8);for(let m=1;m<this.M;m++)this.k.less.run(e,{tT:v[m-1],oT:v[m]},Math.ceil((this.N>>m)/8),Math.ceil((this.N>>m)/8));this.first=true}
  /* the picture of the clouds is turned by what they have drifted: seen from it the sun stands that much farther back */const a=-this.turn*2*Math.PI,x=dir.x*Math.cos(a)-dir.z*Math.sin(a),z=dir.x*Math.sin(a)+dir.z*Math.cos(a),s=this.sun;
  if(!this.left&&x*s[0]+dir.y*s[1]+z*s[2]<.9996||this.first&&!this.next){this.sun=[x,dir.y,z];this.left=TILES;this.next=0}
  for(let n=this.first?2:1;n>0&&this.left;n--){this.tile(this.next++);this.left--}if(!this.left)this.first=false;
  this.f.set([...o.top,0,...o.low,0,col.x*o.sun,col.y*o.sun,col.z*o.sun,0,-this.turn%1,o.shade,o.wood,this.t,...o.haze,.0030]);g.d.queue.writeBuffer(this.Y,0,this.f)}
}
