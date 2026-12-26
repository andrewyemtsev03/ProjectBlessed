// Everything of the Last Door that is joinery and smithwork: jambs, sill, keystone, the lining of the furnace, the inner faces of the leaves with their inlays, straps, rivets and handles.
// The shapes are the painted game's; the plain grey pictures on them are not used. Each piece is laid out in metres, so that wood is wood and iron is iron at one scale everywhere.
import {part,nodes,id} from './source.mjs';import {pick,join,normals,weld,move,round,Rays,gate,limbs,leaf,LEAF} from './mesh.mjs';import {n3} from '../wheel/shape.mjs';
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
// where the two leaves meet the light has eaten the wood: the edge is burned away, here a finger wide, there two
export const eaten=(x,y,s)=>{const g=.011+.020*ss(.35,.85,n3(y*5.1+s*7,s,.5))+.012*(n3(y*23+s,3,s)-.5);return .60+(x-.60)*(1-g/.16)};
const burn=(g,s)=>{const P=g.P.slice();for(let i=0;i<P.length;i+=3){const a=Math.abs(P[i]);if(a>.60)P[i]=Math.sign(P[i])*eaten(a,P[i+1],s)}return{...g,P}};
export const front={W:burn(leaf.W,1),E:burn(leaf.E,2)};
// kind, tint, which way the grain runs (y, or x for what lies across)
const M={'Charred end grain':['oak',[.30,.25,.22],'x'],'Aged bronze':['gilt',[.42,.34,.27],'y'],'Blackened brass':['gilt',[.30,.27,.25],'y'],'Worn gilt':['gilt',[1,1,1],'y'],'Charred recess':['oak',[.30,.27,.26],'y'],'Smoked oak':['oak',[.36,.30,.27],'y'],'Wrought straps':['iron',[.80,.78,.76],'x'],'Copper leaf':['gilt',[1.05,.62,.42],'y'],'Forged iron':['iron',[1,.97,.94],'y'],'Carved bog oak':['oak',[.95,.86,.78],'x'],'Burnished iron':['iron',[.9,.88,.86],'x'],'Weathered jamb':['oak',[1.12,1.05,.98],'y'],Depth:['oak',[.34,.30,.28],'y']};
const SC={oak:1.1,iron:.7,gilt:.45};
const lay=(g,mat)=>{const [kind,tint,run]=M[mat],{W}=weld(g.P,2e4),n=W.length,par=Int32Array.from({length:n},(_,i)=>i),f=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i};for(let t=0;t<g.I.length;t+=3){par[f(W[g.I[t]])]=f(W[g.I[t+1]]);par[f(W[g.I[t]])]=f(W[g.I[t+2]])}
 const m=new Map(),o={P:[],N:[],U:[],C:[],I:[]},s=SC[kind];for(let t=0;t<g.I.length;t+=3){const v=[0,1,2].map(k=>g.I[t+k]),a=[0,0,0];for(const i of v)for(let k=0;k<3;k++)a[k]+=Math.abs(g.N[i*3+k]);const ax=a.indexOf(Math.max(...a));for(const i of v){const key=i*3+ax;let j=m.get(key);if(j===undefined){m.set(key,j=o.P.length/3);const [x,y,z]=[0,1,2].map(k=>g.P[i*3+k]),r=f(W[i]),ou=(r*.6180339)%1,ov=(r*.7548777)%1;let u=ax===0?z:x,w=ax===1?z:y;if(ax===1)[u,w]=[z,x];else if(run==='x')[u,w]=[w,u];const lum=g.C?cl((g.C[i*3]+g.C[i*3+1]+g.C[i*3+2])/3*1.15+.1,.25,1.1):1,t1=kind==='oak'?.82+.36*((r*.4142)%1):1;o.P.push(x,y,z);o.N.push(g.N[i*3],g.N[i*3+1],g.N[i*3+2]);o.U.push(ou+u/s,ov+w/s);o.C.push(tint[0]*lum*t1,tint[1]*lum*t1,tint[2]*lum*t1)}o.I.push(j)}}
 for(const k of ['P','N','U','C'])o[k]=Float32Array.from(o[k]);o.I=Uint32Array.from(o.I);o.kind=kind;return o};
const from=(node,list,o)=>list.map(m=>{let g=part(node,m);if(o)g=o(g);return lay(g,m)});
const at=n=>nodes[id(n)].translation||[0,0,0],lift=(n)=>g=>move(g,at(n)[0],at(n)[1],at(n)[2]);
// in the space of the casing: x, y from its middle at 1.14
const up=g=>move(g,0,-1.14,0);const lining=(()=>{const g=part('Oak_frame','Depth');delete g.C;delete g.J;delete g.W;return up(normals(g))})();
const cas=[...from('Casing',['Charred recess']),...from('Reliquary_sill',['Carved bog oak','Burnished iron'],lift('Reliquary_sill')),...from('Arch_keystone',['Carved bog oak'],lift('Arch_keystone')),...from('West_oak',['Weathered jamb'],lift('West_oak')),...from('East_oak',['Weathered jamb'],lift('East_oak')),lay(lining,'Depth')];
const INNER=['Charred end grain','Aged bronze','Blackened brass','Worn gilt','Charred recess','Smoked oak','Wrought straps','Copper leaf','Forged iron'],inner={W:from('West_leaf',INNER,g=>burn(g,1)),E:from('East_leaf',INNER,g=>burn(g,2))};
const by=(l,k)=>{const q=l.filter(g=>g.kind===k);return q.length?join(q):null};
// ---- what is hidden from the sky
const gateC=up(gate),limbC=up(limbs),shut=s=>g=>move(g,...LEAF[s]);const hard=g=>{g.hard=true;return g};
const R1=new Rays([gateC,limbC,...cas,shut('W')(front.W),shut('E')(front.E)]),R2=new Rays([gateC,...cas]),R3={W:new Rays([front.W,...inner.W]),E:new Rays([front.E,...inner.E])};
gate.A=R1.sky(gateC);limbs.A=R1.sky(limbC);for(const s of ['W','E']){front[s].A=R1.sky(shut(s)(front[s]));for(const g of inner[s])g.A=R3[s].sky(hard(g),32,.30)}for(const g of cas)g.A=R2.sky(hard(g),32,.55);
for(const g of [...cas,...inner.W,...inner.E])for(let i=0;i<g.A.length;i++){const k=.22+.78*Math.min(1,g.A[i]*1.15);for(let c=0;c<3;c++)g.C[i*3+c]*=k}
export {limbs};export const casing=gateC;casing.A=gate.A;casing.S=gate.S;casing.X=gate.X;
export const timber={casing:{oak:by(cas,'oak'),iron:by(cas,'iron'),gilt:by(cas,'gilt')},W:{oak:by(inner.W,'oak'),iron:by(inner.W,'iron'),gilt:by(inner.W,'gilt')},E:{oak:by(inner.E,'oak'),iron:by(inner.E,'iron'),gilt:by(inner.E,'gilt')}};
