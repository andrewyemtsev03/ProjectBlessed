// FALLING WATER AND SPRAY in the gorge (js/place-town.js): laid over the lit picture before the haze, so the mist lies over it as over the rock. wgsl/town-water.wgsl says how it looks. gpu/town.js starts it.
//  falls: [{rows:[[x,y,z] ..] from the lip down, seconds: how long it falls, half: half as wide at the lip, grow: how much wider at the foot, side:[x,z], out:[x,z], size: of its spray, metres}]
export const ROWS=33,MOST=13,HEAD=3;const SHEETS=3,CLUMPS=150,PUFFS=34,ACROSS=10,DOWN=40;
export class Water{
 constructor(w,falls){this.w=w;const g=w.g,f=new Float32Array((HEAD*MOST+ROWS*MOST)*4);this.n=Math.min(MOST,falls.length);falls.slice(0,MOST).forEach((q,i)=>{f.set([...q.side,...q.out,q.half,q.grow,q.seconds,q.size,...q.rows[ROWS-1],i*.37+.11],i*HEAD*4);q.rows.forEach((p,j)=>f.set([...p,0],(HEAD*MOST+i*ROWS+j)*4))});this.b=g.storage('town falls',f);
  const mk=(l,vs,fs)=>g.draw(l,['town-water'],{vs,fs,targets:['rgba16float'],blend:'over'});this.k=[[mk('falling sheets','vSheet','fSheet'),ACROSS*DOWN*6,this.n*SHEETS],[mk('falling water','vClump','fClump'),6,this.n*CLUMPS],[mk('spray','vPuff','fPuff'),6,this.n*PUFFS]];w.lays.push(p=>this.draw(p))}
 draw(p){const r={W:this.b,tD:this.w.pipe.gD};for(const [k,v,n] of this.k){k.use(p,r);p.draw(v,n)}}}
// SMOKE out of chimneys: [[x,y,z, how much] ..]. wgsl/town-smoke.wgsl
/* k below nought: steam over a vat or a pot, small and white. k from ten on: no smoke but chaff, which the wind takes up before the mill and off the bridge (k-10: how much) */
const WISPS=18,FLECKS=260;
export class Smoke{constructor(w,all){this.w=w;const g=w.g,list=all.filter(q=>q[3]<10),dust=all.filter(q=>q[3]>=10);if(dust.length){const b=g.storage('town chaff',new Float32Array(dust.flat())),k=g.draw('chaff',['town-smoke'],{vs:'vFleck',fs:'fFleck',targets:['rgba16float'],blend:'over'});this.also=p=>{k.use(p,{W:b,tD:w.pipe.gD});p.draw(6,dust.length*FLECKS)}}this.n=list.length*WISPS;this.b=g.storage('town smoke',new Float32Array(list.flat()));this.k=g.draw('chimney smoke',['town-smoke'],{vs:'vWisp',fs:'fWisp',targets:['rgba16float'],blend:'over'});w.lays.push(p=>{this.k.use(p,{W:this.b,tD:w.pipe.gD});p.draw(6,this.n);this.also?.(p)})}}
