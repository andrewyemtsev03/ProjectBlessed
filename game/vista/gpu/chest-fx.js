// The gold dust in the air and the line of light under the lid of the shrine's chest, drawn (wgsl/chest.wgsl). What happens when is js/shrine-chest-show.js. A ring of fixed size: thrown once, the card knows the rest.
// At rest nothing is written and nothing is drawn.
const MANY=5600,EACH=16,H='rgba16float';
export class ChestFx{
 constructor(w){this.w=w;this.g=w.g;this.f=new Float32Array(MANY*EACH);this.a=new Float32Array(32);this.at=this.fresh=0;this.top=0;this.now=0;this.till=-1;this.line=0}
 async load(){const g=this.g;await g.load(['chest']);this.S=g.storage('gold dust',this.f);this.A=g.buf('chest light',this.a.byteLength,GPUBufferUsage.UNIFORM);this.dust=g.draw('gold dust',['chest'],{targets:[H],blend:'over'});this.seam=g.draw('lid seam',['chest'],{vs:'vL',fs:'fL',targets:[H],blend:'add'});this.w.shine.push((p,tD)=>this.draw(p,tD));return this}
 // how much of what only decorates: High all of it
 get q(){return{High:1,Medium:.72,Low:.42}[this.w.tier?.name]??1}
 // what: 0 a flake, 1 a breath of dust. strand: [at which turn, how wide, how fast]
 throw(what,p,v,T,size,bright,strand,wind=1,gy=-99){const f=this.f,i=this.at*EACH;f[i]=p[0];f[i+1]=p[1];f[i+2]=p[2];f[i+3]=this.now;f[i+4]=v[0];f[i+5]=v[1];f[i+6]=v[2];f[i+7]=T;f[i+8]=what+Math.random()*.99;f[i+9]=size;f[i+10]=bright;f[i+11]=gy;f[i+12]=strand[0];f[i+13]=strand[1];f[i+14]=strand[2];f[i+15]=wind;this.at=(this.at+1)%MANY;this.top=Math.min(MANY,this.top+1);this.fresh=Math.min(MANY,this.fresh+1);this.till=Math.max(this.till,this.now+T)}
 // lamp [x,y,z], how strong; line 0..1; seam: four points
 set(lamp,k,color,line,seam){const a=this.a;a[1]=this.line=line;a.set(lamp,4);a[7]=k;a.set(color,8);for(let i=0;i<4;i++)a.set(seam[i],12+i*4)}
 // where the gift is, and how much of the dust before it is left out: 0 none .. 1
 keep(p,k){this.a[28]=p.x;this.a[29]=p.y;this.a[30]=p.z;this.a[31]=k}
 step(dt){this.now+=dt;if(this.now>600&&this.now>this.till){/* small numbers stay exact */this.now=0;this.till=-1;this.f.fill(0);this.top=this.at=this.fresh=0}}
 get live(){return this.now<this.till}
 draw(p,tD){const live=this.live,line=this.line>.003;if(!live&&!line||!this.dust?.p||!this.seam?.p)return;const Q=this.g.d.queue;this.a[0]=this.now;Q.writeBuffer(this.A,0,this.a);const B={S:this.S,A:this.A,tD};
  if(live){const n=this.fresh,a=(this.at-n+MANY)%MANY,W=(i,c)=>c>0&&Q.writeBuffer(this.S,i*EACH*4,this.f,i*EACH,c*EACH);if(n){if(a+n<=MANY)W(a,n);else{W(a,MANY-a);W(0,a+n-MANY)}this.fresh=0}this.dust.use(p,B);p.draw(6,this.top)}
  if(line){this.seam.use(p,B);p.draw(6,3)}}
}
