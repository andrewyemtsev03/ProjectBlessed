/* THICKETS: where the jungle beside a road is so dense that nobody goes through. They end a dressed stretch to its sides, as the cliffs and the sea do elsewhere: so he never comes out of it into wood nobody has laid out. No three in here; the workers and soil.js ask it.
   In a stretch: thicket:[{line:[[metres along, beside] or ['at', x, z], ...], in, low}]. Along that line he is stopped (soil.js: barred) two steps before the stems, and along it stands, by the letters of ROWS:
     in     on which side of the line he walks: 1 to the right of who goes along it from its first point to its last, -1 to the left
     low    true: it lies between him and the eye. Then nothing of it is higher than a man, or he would be hidden behind it
     bare   true: it only stops him, and what stands along it is written in the stretch's own things: rocks, where the sea would stand in the leaves
   over: [[x, z, metres], ...]: round these none of it grows: where another road comes out of the hill, and a fallen trunk lies over it until that road's own stretch is laid out
   Its ends have to lie in what stops him as well: water, a cliff, a built place, another thicket */
export const HALF=1.1;
/* [metres from the line, + away from him; metres from one letter to the next; the letters]. Capital: large. What they are: PLANTS */
const ROWS=[
 [-1.5,1.35,'fFsf.fFufF.sfFf.FfufsF.fFf.sFfFuf.F'],
 [-.3,1.5,'bFBbBuBbBFbBbuBBbFBbBbBuFBbB'],
 [1.1,1.7,'BBbBTBBbBBLBbBBTBbBBbBKBB'],
 [3.6,2.9,'TBFBLBBFTBBRBFBTB'],
 [6.8,5.2,'gBFgBTgFBgLB']];
const PLANTS={f:['fern',.95],F:['fern',1.35],s:['sago',1.05],u:['umbrella',1.1],b:['broad',1,{h:1.45,r:1.15}],B:['broad',1,{h:2.05,r:1.35}],T:['treefern-8',1],L:['treefern-12',.95],K:['cycad-3',1],R:['rockfall',.6],g:['jungle',1.1]},
 /* between him and the eye */LOW={T:['broad',1,{h:1.5,r:1.3}],L:['cycad-2',.9],K:['cycad-2',.95],B:['broad',1,{h:1.55,r:1.3}],R:['rockfall',.42]};
/* the line in metres of the plan */
export const run=(t,S)=>t.line.map(p=>p[0]==='at'?[p[1],p[2]]:S.at(p[0],p[1]).slice(0,2));
/* what stands there, in the sheet's own form */
export function thicket(t,S){if(t.bare)return[];const P=run(t,S),o=[],side=-(t.in??-1);let n=0;for(const [off,step,row] of ROWS){let s=step*.5,len=0;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],X=b[0]-a[0],Z=b[1]-a[1],l=Math.hypot(X,Z);for(;s<len+l;s+=step){const c=row[n%row.length],k=n++,q=t.low&&LOW[c]||PLANTS[c];if(!q)continue;const d=off+[.25,-.3,0,.35,-.15,.1,-.35][k%7]*(off>3?2.4:1),u=(s-len+[.2,-.25,.1,0,-.15][k%5]*step)/l,x=a[0]+X*u-Z/l*d*side,z=a[1]+Z*u+X/l*d*side;if(t.over?.some(w=>Math.hypot(x-w[0],z-w[1])<w[2]))continue;o.push([q[0],'at',x,z,{...q[2],s:q[1]*[1,.9,1.12,.95,1.06][k*3%5]}])}len+=l}n+=3}return o}
