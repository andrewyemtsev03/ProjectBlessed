// node tools/vista/world/grey.mjs      turns the plan (design/world/world.json, by the sums of design/world/reckon.js) into what the grey world loads: game/vista/assets/world/grey.json and grey.bin.
// Run it again after every change of the plan; nothing else has to be done. game/ never reads from design/.
// grey.bin   the heights on the plan's own net of 10 m, 16 bits each (min and step in grey.json: net)
// grey.json  everything that is a line, an area or a name, in metres of the plan, 0,0 the middle of the town, +x east, +z south
// What is added to the plan here: beds under the lakes (the plan has them flat), and the height of every road and track, point by point, evened out so that it can be walked and carried dry over every river it crosses.
import fs from 'node:fs';import vm from 'node:vm';
const root=new URL('../../../',import.meta.url),plan=new URL('design/world/',root),out=new URL('game/vista/assets/world/',root),t0=Date.now();
vm.runInThisContext(fs.readFileSync(new URL('reckon.js',plan),'utf8'));const {lay,relief,choose,gap,inside,fill,clamp,mix,country,regionOf,at}=globalThis.WorldMath;
const W=JSON.parse(fs.readFileSync(new URL('world.json',plan),'utf8')),copy=JSON.parse(JSON.stringify(W)),M=lay(W.sets?.length?choose(copy,W.sets[0].id):copy)/* a plan without sets to pick from is taken as it stands */,R=relief(M),{n,cell,edge}=R,H=Float32Array.from(R.H);
const r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100,ring=P=>P.map(p=>[r1(p[0]),r1(p[1])]);
/* ---- beds of the lakes: the farther from the shore, the deeper, to 3 m. A frozen one is ground to walk on ---- */
for(const l of M.lakes){if(l.l.frozen)continue;const m=new Uint8Array(n*n);fill(l.ring,1,m);const shore=[...l.ring,l.ring[0]];for(let q=0;q<n*n;q++)if(m[q]){const d=WorldMath.toLine([edge+(q%n+.5)*cell,edge+(Math.floor(q/n)+.5)*cell],shore);H[q]=l.l.height-Math.min(3,.25+d*.09)}}
/* ---- the ways. One point every 4 m, [x, z, height] ---- */
const STEP=4,even=L=>{const P=[];for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],k=Math.max(1,Math.round(gap(a,b)/STEP));for(let j=0;j<k;j++)P.push([mix(a[0],b[0],j/k),mix(a[1],b[1],j/k)])}P.push(L.at(-1).slice(0,2));return P};
const near=(p,L)=>{let d=Infinity,y=0;for(let i=1;i<L.length;i++){const [e,t]=WorldMath.beside?.(p,L[i-1],L[i])??beside(p,L[i-1],L[i]);if(e<d){d=e;y=mix(L[i-1][2],L[i][2],t)}}return[d,y]};
function beside(p,a,b){const x=b[0]-a[0],z=b[1]-a[1],t=clamp(((p[0]-a[0])*x+(p[1]-a[1])*z)/(x*x+z*z||1),0,1);return[gap(p,[a[0]+x*t,a[1]+z*t]),t]}
const ice=v=>v.kind==='ice',wet=M.rivers.filter(v=>v.kind!=='dry'&&!v.salt&&!ice(v)&&v.width>9)/* brooks are waded (js/grey/ground.js: LAY.wide), no way is lifted over them */,said=[];
/* a river lies in its bed, never over it: down from its spring, and no higher than the ground */const hung=[];for(const v of M.rivers){if(v.kind==='dry'||v.salt||ice(v))continue;let y=Infinity,most=0;for(const p of v.line){const was=p[2];y=p[2]=Math.min(y,was,R.height(p[0],p[1])-.3);most=Math.max(most,was-y)}if(most>3)hung.push(`${v.name}: the plan has its water up to ${most.toFixed(0)} m over the ground, it is laid down`)}
const laid=[],way=(w,kind)=>{const P=even(w.line),grade=W.grades[kind],least=P.map(p=>{let y=.8;for(const v of wet){const [d,l]=near(p,v.line);if(d<v.width/2+8)y=Math.max(y,l+.9)}for(const l of M.lakes)if(!l.l.frozen&&(inside(l.ring,...p)||WorldMath.toLine(p,[...l.ring,l.ring[0]])<10))y=Math.max(y,l.l.height+1);return y});
 let Y=P.map((p,i)=>Math.max(least[i],R.height(...p)));const was=Y.slice();
 /* soft over 50 m, then no steeper than the plan allows, cut and filled half and half, then soft again */const soft=r=>{Y=Y.map((_,i)=>{let s=0,k=0;for(let j=-r;j<=r;j++){const q=Y[clamp(i+j,0,Y.length-1)],u=1-Math.abs(j)/(r+1);s+=q*u;k+=u}return s/k})};soft(6);
 const A=Y.slice(),B=Y.slice(),g=(i,j)=>grade*gap(P[i],P[j]);for(let i=1;i<P.length;i++){A[i]=Math.min(A[i],A[i-1]+g(i,i-1));B[i]=Math.max(B[i],B[i-1]-g(i,i-1))}for(let i=P.length-2;i>=0;i--){A[i]=Math.min(A[i],A[i+1]+g(i,i+1));B[i]=Math.max(B[i],B[i+1]-g(i,i+1))}Y=Y.map((_,i)=>Math.max(least[i],(A[i]+B[i])/2));soft(3);/* it begins and ends at the height of the way it leaves */for(const e of [0,P.length-1]){let b=[14,0];for(const o of laid){const q=near(P[e],o);if(q[0]<b[0])b=q}if(b[0]<14){let d=0;for(let i=e;i>=0&&i<P.length;i+=e?-1:1){if(i!==e)d+=gap(P[i],P[i+(e?1:-1)]);const u=Math.max(0,d-8)*grade*.9;Y[i]=clamp(Y[i],b[1]-u,b[1]+u)}}}Y=Y.map((y,i)=>Math.max(y,least[i]));
 let cut=0,at_=0,steep=0;Y.forEach((y,i)=>{if(Math.abs(y-was[i])>Math.abs(cut)){cut=y-was[i];at_=i}if(i)steep=Math.max(steep,Math.abs(y-Y[i-1])/(gap(P[i],P[i-1])||1))});said.push(`${(w.name||w.id).padEnd(20)} ${kind}  steepest ${steep.toFixed(2)}, farthest from the plan's ground ${cut>0?'+':''}${cut.toFixed(1)} m at ${P[at_].map(Math.round)}`);
 laid.push(P.map((p,i)=>[p[0],p[1],Y[i]]));return{id:w.id,name:w.name||'',kind,w:w.width||(kind==='road'?7:3.5),line:P.map((p,i)=>[r2(p[0]),r2(p[1]),r2(Y[i])])}};
const ways=[...M.roads.map(w=>way(w,'road')),...M.tracks.map(w=>way(w,'track'))];
/* ---- the places ---- */
country(M);const gates=new Map(),spare=[];for(const c of W.crossings||[]){const q=M.zones.filter(q=>q.z.role==='way'&&q.z.status!=='built'&&!q.under).sort((a,b)=>gap(a.c,c.at)-gap(b.c,c.at))[0];if(q&&gap(q.c,c.at)<60&&!gates.has(q.z.id))gates.set(q.z.id,c);else spare.push(c)}
const kind=q=>{const z=q.z;if(z.status==='built')return'built';if(gates.has(z.id))return'gate';if(z.role==='dungeon')return'dungeon';if(z.role==='pinnacle')return'lair';return z.role};
const zones=M.zones.map(q=>{const z=q.z,L=q.line,o={id:z.id,name:z.name,kind:kind(q),built:z.status==='built'||undefined,at:q.c.map(r1),region:regionOf(M,q)?.id,danger:z.danger,look:z.look,ring:q.under?undefined:ring(q.ring)};
 /* under the ground: one sees its mouth; if it leads through (to another shore), the far mouth as well, and how long the way below is */if(q.under){if(L){o.at=L[0].slice(0,2).map(r1);if(z.passage.meets||z.passage.leaves_by){o.far=L.at(-1).slice(0,2).map(r1);o.metres=Math.round(q.length)}}else o.hidden=true}return o});
for(const c of spare)zones.push({id:'gate_'+c.id,name:c.name,kind:'gate',at:c.at,small:true});
/* ---- the borders of the sections, where there is land, and the ring round the home ones: as design/world/viewer.js draws them ---- */
const borders=[];{const home=M.lands.find(l=>l.l.region==='home')?.ring,go=(P,close)=>{const L=WorldMath.soft(P,close,6);let run=[];const end=()=>{if(run.length>1)borders.push({line:ring(run)});run=[]};for(const p of close?[...L,L[0]]:L)if(M.dry(p[0],p[1])&&(close||!home||!inside(home,p[0],p[1])))run.push(p);else end();end()};for(const b of W.borders||[])go(b.line,false);if(home)go(home,true)}
/* ---- and the rest as it stands in the plan ---- */
const J={about:'Made by tools/vista/world/grey.mjs from design/world/world.json. Do not edit: change the plan and run the tool again.',net:{n,cell,edge},town:{radius:W.town.radius,gates:W.town.gates.map(g=>({name:g.name,bearing:g.bearing}))},
 zones,ways,ices:M.rivers.filter(ice).map(v=>({name:v.name||'',w:v.width,line:ring(v.line)})),rivers:M.rivers.filter(v=>!ice(v)).map(v=>({name:v.name||'',kind:v.salt?'salt':v.kind,w:v.width,line:v.line.map(p=>[r1(p[0]),r1(p[1]),r2(p[2]??0)])})),
 lakes:M.lakes.map(l=>({name:l.l.name||'',y:l.l.height,frozen:!!l.l.frozen,ring:ring(l.ring)})),seas:W.seas.map(s=>({name:s.name,at:s.label})),
 borders,lands:M.lands.map(l=>({id:l.l.id,name:l.l.name,region:l.l.region,ring:ring(l.ring)})),covers:M.covers.map(c=>({kind:c.c.kind,name:c.c.name,ring:ring(c.ring)})),countries:W.subareas.map(s=>({name:s.name,land:s.land,region:s.region,at:s.at})),
 barriers:M.barriers.map(b=>({name:b.name,kind:b.kind||'crest',half:b.half,line:ring(b.line)})),landmarks:(W.landmarks||[]).map(l=>({id:l.id,name:l.name,at:l.at,high:l.high,sign:l.sign})),plumes:(W.plumes||[]).map(p=>({name:p.name,at:p.at,wind:p.wind,length:p.length,size:p.size,dark:p.dark})),
 regions:W.regions.map(r=>({id:r.id,name:r.name,color:r.color,label:r.label}))};
J.regions.forEach(r=>{r.zones=zones.filter(z=>z.region===r.id).length});
let lo=1e9,hi=-1e9;for(const h of H){lo=Math.min(lo,h);hi=Math.max(hi,h)}J.net.min=Math.floor(lo)-1;J.net.step=(Math.ceil(hi)+1-J.net.min)/65535;const B=Uint16Array.from(H,h=>Math.round((h-J.net.min)/J.net.step));
fs.mkdirSync(out,{recursive:true});fs.writeFileSync(new URL('grey.bin',out),Buffer.from(B.buffer));const text=JSON.stringify(J);fs.writeFileSync(new URL('grey.json',out),text);
if(process.argv.includes('-v'))console.log([...said,...hung].join('\n'));
console.log(`grey.bin ${(B.byteLength/1024).toFixed(0)} KB, heights ${lo.toFixed(0)} to ${hi.toFixed(0)} m; grey.json ${(text.length/1024).toFixed(0)} KB: ${zones.length} places (${Object.entries(Object.groupBy(zones,z=>z.kind)).map(([k,l])=>k+' '+l.length).join(', ')}), ${ways.length} ways. ${((Date.now()-t0)/1000).toFixed(1)} s`);
