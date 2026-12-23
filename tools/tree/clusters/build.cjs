// Produce a deterministic set of authored constellations with common skill IDs and roads.
const fs=require('fs'),data=require('../../../game/tree/tree.json');
const {buildTrees}=require('../../../game/js/tree-worlds.js'),trees=buildTrees(data);
const clusters=data.p.map((cl,i)=>{
const ids=trees.dark.nodes.filter(n=>n.p===i).map(n=>n.id);
const gates=data.e.filter(([a,b])=>ids.includes(a)!==ids.includes(b)).map(([a,b])=>ids.includes(a)?[a,b]:[b,a]);
const bands=[...new Set(ids.map(j=>trees.dark.nodes[j].band))];
return {...cl,p:i,ids,gates,bands};
});

const {designs,shapes}=require('./shapes.cjs');
const worlds=['retro','dark','ink'];
const N=trees.dark.nodes,extent=trees.dark.extent;
const xy=n=>[n.x,n.y],len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),norm=a=>Math.hypot(...a),round=x=>Math.round(x*10)/10;
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const hit=(a,b,c,d)=>cross(a,b,c)*cross(a,b,d)<-.001&&cross(c,d,a)*cross(c,d,b)<-.001;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
function near(x,a,b){
 const v=sub(b,a),f=Math.min(1,Math.max(0,dot(sub(x,a),v)/(dot(v,v)||1)));
 return len(x,mix(a,b,f));
}
const radius=i=>N[i].local?36:[11,14,25,46,205][N[i].t];
function arc(points){
 const steps=[0];for(let i=0;i<points.length;i++)steps.push(steps[i]+len(points[i],points[(i+1)%points.length]));
 const L=steps.pop(),mod=t=>((t%L)+L)%L;
 function point(v){
  const s=mod(v);let i=steps.length-1;
  while(steps[i]>s&&i)i--;
  return mix(points[i],points[(i+1)%points.length],(s-steps[i])/((steps[i+1]??L)-steps[i]));
 }
 function turns(a,b){
  const inside=steps.map((s,i)=>[mod(s-a),points[i]]).filter(([d])=>d>1&&d<mod(b-a)-1);
  return inside.sort((a,b)=>a[0]-b[0]).map(t=>t[1]);
 }
 return {L,steps,point,turns};
}
const roadNetwork=data.e.filter(([a,b])=>N[a].p<0&&N[b].p<0);
const routes=roadNetwork.flatMap(([a,b,k])=>{
 const u=xy(N[a]),v=xy(N[b]),[x,y]=sub(v,u);
 const n=k?10:1,pts=[u];
 for(let i=1;i<=n;i++){const t=i/n,q=2*t*(1-t)*k;pts.push([u[0]+x*t+y*q,u[1]+y*t-x*q])}
 return pts.slice(1).map((pt,i)=>[pts[i],pt,a,b]);
});
const roads=N.filter(n=>n.t===0);
const forward=(i,c)=>norm(xy(N[i]))<=norm(xy(c))-18;
// These angular cells have two plausible roads. Prefer the inner tip and preserve both Oven Door links.
const overrides={94:[28],145:[211,497]};
function ingress(c){
 if(overrides[c.p])return overrides[c.p];
 const old=c.gates.map(g=>g[1]);
 if(old.every(i=>forward(i,c)))return old;
 const goal=xy(c),r=norm(goal);
 function score(n){return len(xy(n),goal)+.58*(norm(xy(n))-r)}
 return roads.filter(n=>len(xy(n),goal)<265&&forward(n.id,c)).sort((a,b)=>score(a)-score(b)).slice(0,old.length).map(n=>n.id);
}
// For ordinary clusters with a backwards entrance keep the pattern and reconnect one minor.
function simple(c,ids){
 const pt=xy(c),ns=c.ids.map(i=>N[i]);
 if(c.gates.every((g,i)=>g[1]===ids[i]))return;
 const choices=[];
 const roadList=roads.filter(n=>len(xy(n),pt)<275&&forward(n.id,c));
 const own=data.e.filter(([a,b])=>N[a].p===c.p&&N[b].p===c.p);
 for(const r of roadList)for(const n of ns.filter(n=>n.t===1)){
  const a=xy(n),b=xy(r),l=len(a,b);
  if(l>184||norm(a)<norm(b)-4)continue;
  if(routes.some(([x,y])=>hit(a,b,x,y))||own.some(([x,y])=>hit(a,b,xy(N[x]),xy(N[y]))))continue;
  if(N.some(v=>v.id!==n.id&&v.id!==r.id&&len(xy(v),pt)<340&&near(xy(v),a,b)<radius(v.id)+6))continue;
  const hops=new Map([[n.id,0]]);for(const [i,k] of hops)for(const [u,v] of own)if(u===i||v===i){const j=i===u?v:u;if(!hops.has(j))hops.set(j,k+1)}
  const depth=Math.min(...ns.filter(q=>q.t===2).map(q=>hops.get(q.id)));
  const score=l+.44*(norm(b)-norm(pt))+28*Math.max(0,3-depth);
  choices.push({score,link:[n.id,r.id]});
 }
 if(!choices.length)throw Error('no forward road '+c.p);
 return choices.sort((a,b)=>a.score-b.score)[0].link;
}
// Pick an ordering of existing skills. The same IDs lead to the same branches in every world.
function plan(c,core,bridge,altern=0){
 const major=c.ids.filter(i=>N[i].t===2).sort((a,b)=>Number(N[b].local)-Number(N[a].local));
 const focus=major[0],minor=c.ids.filter(i=>N[i].t===1);
 const count=c.ids.length-Number(core),ring=Array(count);
 const half=Math.floor(count/2);
 const branch=Math.min(half,Math.max(2,Math.round(.36*count)+altern));
 if(core)major.shift();
 for(const [i,m] of major.entries()){
  const slot=(major.length===1?half:major.length===2?half-1+2*i:half-3+i*3);
  ring[slot]=m;
 }
 for(let j=0;j<count;j++)if(ring[j]==null)ring[j]=minor.shift();
 const feeds=[0]; if(c.gates.length===2)feeds.push(2);
 const spokes=core?(bridge?[branch,count-branch]:[branch]):[];
 return {ring,feeds,spokes,focus};
}
const heroShapes=new Set(['gun','sword','katana','round','hammer','star','shuriken','target','scope','battery','med','die','eye','gate','shield','armor','arcadeBoot','bolt','heartchip','lotus']);
const scales={94:1,115:1,96:.95,122:.94,145:.9};
const transform=(c,extra=1)=>{
 const k=c.k,p=c.p,m=norm(xy(c)),size=(scales[p]??(c.o===2?1.63:k===0?.79:k===4?.82:.96))*extra;
 const shift=k===4?-18:k===1?-9:0;
 return ([x,y])=>[round(c.x+x*size+c.x*shift/m),round(c.y+y*size+c.y*shift/m)];
};
const cache=new Map();
function constraints(c){
 if(cache.has(c.p))return cache.get(c.p);
 const loc=xy(c),rad=c.o===2?550:298;
 const fixed=N.filter(n=>n.p!==c.p&&!designs[n.p]&&Math.abs(n.x-c.x)<rad&&Math.abs(n.y-c.y)<rad);
 const road=routes.filter(([a,b])=>near(loc,a,b)<rad);
 const obj={fixed,road};cache.set(c.p,obj);return obj;
}
// Try both directions along the silhouette and several spacings. Reject crossings,
// encroachment on another ring or road, and overlapping interaction targets.
function generate(c,shape,plan,gates,shrink){
 const map=transform(c,shrink);
 const points=shape.outline.map(map),core=map(shape.core);
 const {L,point,steps,turns}=arc(points);
 const {ring,feeds,spokes,focus}=plan;
 const count=ring.length,unit=L/count,symbol=shape.id;
 const {fixed,road}=constraints(c),entry=xy(N[gates[0]]);
 const band=c.bands[0];
 // At Fast Hands the blade point must connect to the inner junction, not the hilt.
 const katana=c.p===94&&symbol==='katana';
 const choices=katana?[steps[8]]:[...steps, ...Array.from({length:72},(_,i)=>i*L/72)];
 const starts=choices.map(s=>[s,len(point(s),entry)]).sort((a,b)=>a[1]-b[1]).slice(0,24);
 let best,penalty=Infinity;

 for(const [start,dist] of starts)for(const dir of [1,-1]){
  if(dist>starts[0][1]+44)continue;
  for(const snap of [0,.18,-.17,.31]){
   const s=ring.map((_,i)=>{
    const v=start+unit*i*dir;
    if(!i||!snap)return v;
    if(snap<0)return v+dir*unit*.135*Math.sin(2*Math.PI*i/count);
    const corner=steps.find(step=>Math.abs(step-v-Math.round((step-v)/L)*L)<unit*snap);
    return corner??v;
   });
   const pts=s.map(t=>point(t).map(round));
   const edges=ring.map((id,i)=>{
    const j=(i+1)%count,a=s[i],b=s[j],via=dir===1?turns(a,b):turns(b,a).reverse();
    return [i,j,via];
   });
   if(spokes.length){pts.push(core);for(const i of spokes)edges.push([i,count,[]])}
   for(let i=0;i<feeds.length;i++){edges.push([feeds[i],pts.length,[]]);pts.push(xy(N[gates[i]]))}
   const ids=[...ring,...(spokes.length?[focus]:[]),...gates];
   const lines=[];
   for(const [i,j,via] of edges){
    const seq=[pts[i],...via,pts[j]];
    for(let k=1;k<seq.length;k++)lines.push([seq[k-1],seq[k],i,j]);
   }
   let bad=0,score=dist;
   const flag=(v,w=1)=>{if(v>0)bad+=w*v};
   for(let j=0;j<feeds.length;j++){
    const e=feeds[j],a=pts[e],b=pts[pts.length-feeds.length+j];
    if(j)score+=len(a,b);
    const v=sub(b,a);
    score+=18*(1-dot(v,sub(a,xy(c)))/(norm(v)*len(a,xy(c))));
    score+=Math.max(0,65-len(a,b))*.4;
   }
   for(let i=0;i<pts.length-gates.length;i++){
    const a=pts[i],r=radius(ids[i]);
    if(Math.min(2,Math.floor(norm(a)*3/extent))!==band)bad+=2000;
    for(let j=i+1;j<pts.length;j++){
     const gap=len(a,pts[j])-r-radius(ids[j]);
     flag(3-gap,4);score+=Math.max(0,14-gap)*1.55;
    }
    for(const [u,v,k,j] of lines)if(k!==i&&j!==i){
     const gap=near(a,u,v)-r;
     flag(2-gap,5);score+=Math.max(0,8-gap)*.62;
    }
   }
   for(let i=0;i<lines.length;i++){
    const [u,v]=lines[i];
    for(let j=i+1;j<lines.length;j++)if(hit(u,v,lines[j][0],lines[j][1]))bad+=1500;
   }
   if(bad*100+score>=penalty)continue;
   for(const n of fixed){
    const pt=xy(n),r=radius(n.id);
    for(let i=0;i<pts.length-gates.length;i++)flag(r+radius(ids[i])+4-len(pt,pts[i]),4);
    for(const [u,v,k,j] of lines)if(ids[j]!==n.id)flag(r+2-near(pt,u,v),4);
   }
   for(const [u,v] of road){
    for(const [a,b] of lines)if(hit(u,v,a,b))bad+=1500;
    for(let j=0;j<pts.length-gates.length;j++)flag(radius(ids[j])+1-near(pts[j],u,v),4);
   }
   const quality=bad*100+score;
   if(quality>=penalty)continue;
   penalty=quality;
   best={bad,quality,ids,pts:pts.slice(0,-gates.length),via:edges.map(e=>e[2]),name:shape.name};
  }
 }
 return best;
}
function compile(c){
 const gates=ingress(c);
 if(!designs[c.p]){
  const connection=simple(c,gates);return connection?{connection}:null;
 }
 const designsHere=designs[c.p].split(' ').map(id=>shapes[id]);
 const prefer=c.ids.length>=11||designsHere.some(shape=>heroShapes.has(shape.id));
 const preferences=prefer?[[true,true],[true,false],[false,false]]:[[false,false]];
 let record,lowest=Infinity;
 for(const [core,bridge] of preferences){

  for(const alt of core?[0,-1,1]:[0]){
   const logical=plan(c,core,bridge,alt);
   if(bridge&&logical.spokes[0]===logical.spokes[1])continue;
   const variants=designsHere.map(shape=>{
    let best=generate(c,shape,logical,gates,1);
    if(best.bad)for(const factor of [.925,1.05,.84]){
     const next=generate(c,shape,logical,gates,factor);
     if(next.quality<best.quality)best=next;
     if(!best.bad)break;
    }
    return best;
   });
   const bad=variants.reduce((a,b)=>a+b.bad,0),score=variants.reduce((a,b)=>a+b.quality,0);
   if(score<lowest){
    lowest=score;
    record={...logical,gates,variants,bad};
   }
   if(!bad)return {...logical,gates,variants,bad};
  }
 }
 return record;
}
const out={};
for(const c of clusters){

 const rec=compile(c);if(!rec)continue;
 if(rec.connection){out[c.p]=rec;continue}
 const {ring,gates,feeds,spokes,focus,variants,bad}=rec;
 if(bad)throw Error('Cluster clearance failed at '+c.p);
 const edges=ring.map((id,j)=>[id,ring[(j+1)%ring.length]]);
 for(const j of spokes)edges.push([ring[j],focus]);
 for(let j=0;j<feeds.length;j++)edges.push([ring[feeds[j]],gates[j]]);
 const forms=Object.fromEntries(variants.map(({name,pts,via},i)=>[worlds[i],{name,pts,via}]));
 out[c.p]={ids:variants[0].ids.slice(0,-gates.length),focus,count:ring.length,edges,forms};
}
const path=require('node:path');
fs.writeFileSync(path.resolve(__dirname,'../../../game/tree/cluster-layouts.json'),'{\n'+Object.entries(out).map(([p,plan])=>'  "'+p+'":'+JSON.stringify(plan)).join(',\n')+'\n}\n');
