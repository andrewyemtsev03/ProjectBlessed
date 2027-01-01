// What a survey's joints say, per thing he does: how much he moves within himself (still: a frozen pose), how hard the change from one thing to the next jolts him (jump), and how far his feet slip while they stand (slide).
//   node numbers.mjs <dir>/<name> [--feet LeftFoot,RightFoot] [--low .05]
import fs from 'node:fs';const [src,...A]=process.argv.slice(2),o={low:.05,feet:''};for(let i=0;i<A.length;i+=2)o[A[i].slice(2)]=A[i+1];
const D=JSON.parse(fs.readFileSync(src+'.json')),N=D.joints.length,J=D.J,ok=J.map(a=>a.length===N*3&&N>0);if(!N||!ok.some(Boolean)){console.log(D.foe,'no joints');process.exit()}
const v=(i,j)=>{if(!ok[i]||!ok[i-1])return null;const a=J[i],b=J[i-1];return[(a[j*3]-b[j*3]),(a[j*3+1]-b[j*3+1]),(a[j*3+2]-b[j*3+2])].map(x=>x*60/1000)},mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0,S={},big=[];
const feet=o.feet?o.feet.split(',').map(n=>D.joints.indexOf(n)).filter(i=>i>=0):[],floor=feet.map(j=>{const h=J.filter((_,i)=>ok[i]).map(a=>a[j*3+1]/1000-D.at[D.J.indexOf(a)][1]).sort((a,b)=>a-b);return h[Math.floor(h.length*.05)]});let was=null;
for(let i=2;i<J.length;i++){const s=D.t[i],q=S[s]??={n:0,own:[],still:0,acc:[],slide:[]};q.n++;const V=[];for(let j=0;j<N;j++)V.push(v(i,j));if(V.some(x=>!x)||D.P[i][4]!==D.P[i-1][4]/* another one is watched now */){was=null;continue}
 // within himself: speed of every joint less the mean of them all
 const m=[0,1,2].map(k=>mean(V.map(x=>x[k]))),own=mean(V.map(x=>Math.hypot(x[0]-m[0],x[1]-m[1],x[2]-m[2])));q.own.push(own);if(own<.004)q.still++;
 if(was){let a=0,w=0;for(let j=0;j<N;j++){const d=Math.hypot(V[j][0]-was[j][0],V[j][1]-was[j][1],V[j][2]-was[j][2])*60;if(d>a){a=d;w=j}}q.acc.push(a);big.push([a,i,D.joints[w],D.t[i-1]===s?s:D.t[i-1]+' > '+s])}
 feet.forEach((j,k)=>{if(J[i][j*3+1]/1000-D.at[i][1]<floor[k]+ +o.low&&Math.abs(V[j][1])<.25)q.slide.push(Math.hypot(V[j][0],V[j][2]))});was=V}
const p=(a,f)=>{const b=[...a].sort((x,y)=>x-y);return b[Math.floor((b.length-1)*f)]??0};console.log(`== ${D.foe}: ${N} joints`);for(const [s,q] of Object.entries(S))console.log(s.padEnd(18),`${(q.n/60).toFixed(1)} s  moves ${mean(q.own).toFixed(3)} m/s  still ${Math.round(q.still/q.n*100)} %  jolt middle ${p(q.acc,.5).toFixed(0)} top ${p(q.acc,1).toFixed(0)} m/s2${feet.length?`  standing foot slips ${mean(q.slide).toFixed(2)} m/s, worst ${p(q.slide,.95).toFixed(2)}`:''}`);
console.log('hardest jolts:',big.sort((a,b)=>b[0]-a[0]).filter((x,i,a)=>!a.slice(0,i).some(y=>Math.abs(y[1]-x[1])<8)).slice(0,10).map(([a,i,j,s])=>`${(i/60).toFixed(2)}s ${s} ${j} ${a.toFixed(0)}`).join(' | '));
