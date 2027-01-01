// Do they lie across each other? From the data of watch.mjs (--data x.json): how long a head (skull and snout) is inside a neighbour's body, living ones only.
//   node over.mjs a.json b.json ..
import fs from 'node:fs';
const R={neck:.2,spine:.42,hips:.40,tail:.17,t4:.26},LINE=['neck','spine','hips','t4','tail'],mix=(a,b,k)=>a+(b-a)*k;
for(const f of process.argv.slice(2)){const D=JSON.parse(fs.readFileSync(f)).data;let n=0,flat=0,deep=0,worst=0,at='';const per={};
 for(const [t,L] of D)for(const a of L){if(!a.live||!a.head)continue;n++;let c=0,th=0;
  for(const b of L){if(a===b||!b.head)continue;for(const s of [0,.45,.9]){const d=[0,1,2].map(i=>a.head[i]-a.neck[i]),l=Math.hypot(...d)||1,p=a.head.map((v,i)=>v+d[i]/l*s*.9);
   for(let i=0;i<LINE.length-1;i++){const A=b[LINE[i]],B=b[LINE[i+1]],u=[0,1,2].map(j=>B[j]-A[j]),k=Math.max(0,Math.min(1,((p[0]-A[0])*u[0]+(p[2]-A[2])*u[2])/(u[0]*u[0]+u[2]*u[2]||1))),r=mix(R[LINE[i]],R[LINE[i+1]],k),h=Math.hypot(p[0]-A[0]-u[0]*k,p[2]-A[2]-u[2]*k),y=Math.abs(p[1]-A[1]-u[1]*k);if(h<r+.08)c=1;const in_=r+.10-Math.hypot(h,y);if(in_>.05){th=1;if(in_>worst){worst=in_;at=`${t.toFixed(2)} ${a.id}>${b.id} ${a.c}`}}}}}
  if(c)flat++;if(th){deep++;per[a.c]=(per[a.c]||0)+1}}
 console.log(f.split('/').pop().padEnd(14),`bodies x pictures ${n}  head over or in another ${(flat/n*100).toFixed(1)} %  inside it ${(deep/n*100).toFixed(1)} %  deepest ${worst.toFixed(2)} m ${at}`,JSON.stringify(per))}
