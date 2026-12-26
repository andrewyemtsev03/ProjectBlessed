// The meshes. Body, headstock and straps come from the painted game and get rounder where a corner would show; bell cup, clapper, axle and mallet are turned anew
// on the measured profile, because the painted ones were cut for a picture 60 pixels high. Units: the painted game's, times BIG at the very end.
import {part,J,BIG} from './source.mjs';
const mix=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},nz=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};
export const AX=J.axle,CX=AX[0],CZ=-.013;// the bell's own middle line
const curve=(T,y)=>{let i=0;while(i<T.length-2&&T[i+1][0]<y)i++;const P=k=>T[Math.max(0,Math.min(T.length-1,k))],[y0,a]=P(i),[y1,b]=P(i+1),k=Math.min(1,Math.max(0,(y-y0)/(y1-y0))),m0=(b-P(i-1)[1])/((y1-P(i-1)[0])||1)*(y1-y0)*(i?1:.5),m1=(P(i+2)[1]-a)/((P(i+2)[0]-y0)||1)*(y1-y0),k2=k*k,k3=k2*k;return(2*k3-3*k2+1)*a+(k3-2*k2+k)*m0+(-2*k3+3*k2)*b+(k3-k2)*m1};
const OUTER=[[1.502,.1668],[1.52,.1607],[1.54,.1490],[1.56,.1375],[1.58,.1272],[1.60,.1178],[1.62,.1115],[1.64,.1066],[1.66,.1032],[1.68,.1002],[1.70,.0972]],INNER=[[1.503,.151],[1.52,.1325],[1.54,.1195],[1.56,.1110],[1.60,.1015],[1.64,.0945],[1.68,.0885]];
export const RINGS=[[1.5375,.0036,.0030],[1.5500,.0030,.0024],[1.5880,.0016,.0010],[1.6905,.0036,.0024],[1.7010,.0022,.0016]];// height, half width, how far it stands out
export const radius=y=>curve(OUTER,y)+RINGS.reduce((s,[c,w,h])=>s+h*ss(w*1.45,w*.55,Math.abs(y-c)),0);
// one line from the crown down the outside, round the lip and up the inside: [r, y]. v runs along it by length
export const CUP=(()=>{const o=[];for(const [r,y] of [[0,1.7275],[.030,1.7272],[.055,1.7262],[.070,1.7243],[.080,1.7210],[.0875,1.7165],[.0922,1.7110],[.0950,1.7055]])o.push([r,y]);
 for(let y=1.7035;y>1.507;){o.push([radius(y),y]);let d=.0075;for(const [c,w] of RINGS)if(Math.abs(y-d*.5-c)<w*1.45+.003)d=.00125;y-=d;}
 o.push([.1672,1.5055],[.1664,1.5030],[.1640,1.5012],[.1600,1.5005],[.1555,1.5010],[.1522,1.5025]);for(const y of [1.506,1.512,1.52,1.53,1.545,1.56,1.58,1.60,1.625,1.65,1.675])o.push([curve(INNER,y),y]);o.push([.084,1.690],[.074,1.699],[.055,1.7035],[.028,1.705],[0,1.7055]);return o})();
export const inner=y=>curve(INNER,y);
const S=[0];for(let i=1;i<CUP.length;i++)S.push(S[i-1]+Math.hypot(CUP[i][0]-CUP[i-1][0],CUP[i][1]-CUP[i-1][1]));export const CUPV=S.map(s=>s/S.at(-1)),CUPLEN=S.at(-1);
export const LIPV=CUPV[CUP.findIndex(p=>p[1]===1.5005)];
// where on the line a height of the outside lies
export const vOf=y=>{for(let i=1;i<CUP.length;i++)if(CUP[i][1]<=y)return mix(CUPV[i-1],CUPV[i],(CUP[i-1][1]-y)/((CUP[i-1][1]-CUP[i][1])||1));return LIPV};
export const yAt=v=>{let i=1;while(i<CUP.length-1&&CUPV[i]<v)i++;const k=(v-CUPV[i-1])/(CUPV[i]-CUPV[i-1]);return[mix(CUP[i-1][0],CUP[i][0],k),mix(CUP[i-1][1],CUP[i][1],k)]};
// where the mallet lands: on the thick lower lip, ahead and to his right
export const STRIKE=(()=>{const y=1.5195,a=.75,r=radius(y),s=(radius(y+.002)-radius(y-.002))/.004,h=nz([-Math.sin(a),-s,Math.cos(a)]);return{a,y,p:[CX-Math.sin(a)*r,y,CZ+Math.cos(a)*r],n:h}})();
const empty=()=>({P:[],N:[],U:[],I:[]});
// profile [r,y,v,sharp?] turned round (cx,cz). side: +1 the outside is to the left of the line going down
const lathe=(o,pr,n,{cx=0,cz=0,f=(r)=>r,flip=1}={})=>{const seg=[];let run=[pr[0]];for(let i=1;i<pr.length;i++){run.push(pr[i]);if(pr[i][3]&&i<pr.length-1){seg.push(run);run=[pr[i]];}}seg.push(run);
 for(const R of seg){const s0=o.P.length/3,m=R.length;for(let k=0;k<m;k++){const a=R[Math.max(0,k-1)],b=R[Math.min(m-1,k+1)];let dr=b[0]-a[0],dy=b[1]-a[1];const l=Math.hypot(dr,dy)||1;dr/=l;dy/=l;for(let i=0;i<=n;i++){const t=i/n*2*Math.PI,q=f(R[k][0],t,R[k][1]),e=.01,qt=(f(R[k][0],t+e,R[k][1])-f(R[k][0],t-e,R[k][1]))/(2*e)/(q||1);let nr=-dy*flip,ny=dr*flip;let nx=Math.sin(t)*nr-Math.cos(t)*qt*nr,z=Math.cos(t)*nr+Math.sin(t)*qt*nr;const N=nz([nx,ny,z]);o.P.push(cx+Math.sin(t)*q,R[k][1],cz+Math.cos(t)*q);o.N.push(...N);o.U.push(i/n,R[k][2]);}}
  for(let k=0;k<m-1;k++)for(let i=0;i<n;i++){const a=s0+k*(n+1)+i,b=a+1,c=a+n+1,d=c+1;const T=[];if(R[k][0]>1e-6)T.push([a,b,d]);if(R[k+1][0]>1e-6)T.push([a,d,c]);for(const q of T)flip>0?o.I.push(q[0],q[2],q[1]):o.I.push(...q);}}return o};
const wob=(t,y)=>Math.sin(t*3+y*31)*.35+Math.sin(t*5+1.7-y*47)*.30+Math.sin(t*2+4+y*19)*.35;
export const cup=(n=112)=>lathe(empty(),CUP.map(([r,y],i)=>[r,y,CUPV[i]]),n,{cx:CX,cz:CZ,f:(r,t,y)=>r*(1+.0045*wob(t,y)*ss(0,.05,r))});
// the iron sheet: how v is shared out between the parts made of iron, and of the haft
export const IRON={rod:[.02,.10],ball:[.10,.20],axle:[.20,.27],link:[.27,.31],haft:[.32,.56],band:[.57,.64],head:[.65,.99]};
const span=(k,pr)=>{let s=[0];for(let i=1;i<pr.length;i++)s.push(s[i-1]+Math.hypot(pr[i][0]-pr[i-1][0],pr[i][1]-pr[i-1][1]));const [a,b]=IRON[k];return pr.map((p,i)=>[p[0],p[1],a+(b-a)*s[i]/s.at(-1),p[2]])};
export const BALL=[[.0105,1.524],[.013,1.518],[.023,1.511],[.0365,1.502],[.0450,1.4915],[.0475,1.481],[.0452,1.4695],[.0375,1.459],[.0260,1.4505],[.0145,1.4425],[.0095,1.4385],[0,1.4365]];
export const clapper=()=>{const o=empty(),c={cx:CX,cz:CZ};lathe(o,span('rod',[[0,1.7],[.0125,1.7,1],[.0125,1.655],[.0095,1.648],[.0105,1.524]]),14,c);lathe(o,span('ball',BALL),28,c);return o};
export const axle=r=>{const o=empty();lathe(o,span('axle',[[0,.2],[r*.9,.2,1],[r,.198],[r,-.198],[r*.9,-.2,1],[0,-.2]]),24);for(let i=0;i<o.P.length;i+=3){const [x,y,z]=o.P.slice(i,i+3),[a,b,c]=o.N.slice(i,i+3);o.P[i]=AX[0]+y;o.P[i+1]=AX[1]-x;o.P[i+2]=AX[2]+z;o.N[i]=b;o.N[i+1]=-a;o.N[i+2]=c;}return o};
export const HEAD=[[.016,.1625],[.072,.1640],[.0790,.1660],[.0850,.1705],[.0868,.1765],[.0850,.1835],[.0815,.1870],[.0828,.1905],[.0815,.2010],[.0785,.2160],[.0745,.2340],[.0690,.2520],[.0610,.2690],[.0500,.2835],[.0370,.2950],[.0220,.3020],[.0100,.3044],[0,.3050]];
export const mallet=()=>{const o=empty(),rev=p=>p;const up=(k,pr,n,q)=>lathe(o,span(k,pr).map(p=>rev(p)).reverse(),n,q);
 up('haft',[[0,-.181],[.0105,-.180],[.0142,-.176],[.0150,-.168],[.0138,-.120],[.0128,-.060],[.0132,.0],[.0128,.060],[.0126,.100],[.0135,.140]],20,{f:(r,t,y)=>r*(1+.035*Math.sin(t*2+y*22)+.02*Math.sin(t*3-y*60))});
 for(const [y,r,h] of [[-.166,.0195,.0095],[.090,.0195,.0100],[.1475,.0245,.0135]])up('band',[[r*.62,y-h,1],[r-.0018,y-h],[r,y-h+.0018],[r,y+h-.0018],[r-.0018,y+h,1],[r*.62,y+h]],28,{f:(r,t)=>r*(1+.012*Math.sin(t*4+y*90))});
 const facet=(r,t,y)=>{const n=10,w=Math.PI*2/n,a=((t%w)+w)%w-w/2,flat=Math.cos(w/2)/Math.cos(a);return r*mix(1,mix(1,flat,.38),ss(.300,.262,y)*ss(.012,.04,r))*(1+.006*wob(t,y*3))};up('head',HEAD,80,{f:facet});
 // two links of chain below the haft
 const torus=(R,r,C,ax)=>{const n=26,m=10,s=o.P.length/3,[v0,v1]=IRON.link;for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const a=i/n*2*Math.PI,b=j/m*2*Math.PI,ca=Math.cos(a),sa=Math.sin(a),u=ax?[0,ca*1.18,sa]:[ca,sa*1.18,0],w=ax?[1,0,0]:[0,0,1],nn=nz(u.map((v,k)=>v*Math.cos(b)+w[k]*Math.sin(b)));o.P.push(...C.map((v,k)=>v+u[k]*R+nn[k]*r));o.N.push(...nn);o.U.push(i/n,v0+(v1-v0)*j/m)}for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=s+i*(m+1)+j,b=a+m+1;ax?o.I.push(a,b,a+1,b,b+1,a+1):o.I.push(a,b,a+1,b,b+1,a+1)}};torus(.0165,.0046,[0,-.196,0],1);torus(.0215,.0052,[0,-.233,0],0);
 for(let i=0;i<o.P.length;i++)o.P[i]*=1.22;return o};
export const FACE=.305*1.22;
// headstock and straps out of the painted bell; the cup and the splintered ends of the axle fall away. What was cut off the yoke's bosses with them goes back to the yoke
export const stock=()=>{const g=part('bell'),I=[],Y=[],rs=[];const top=y=>{let m=0;for(const [r,h] of CUP)if(h<=y+.004)m=Math.max(m,r);return m};for(let t=0;t<g.I.length;t+=3){const T=[g.I[t],g.I[t+1],g.I[t+2]],c=[0,1,2].map(a=>(g.P[T[0]*3+a]+g.P[T[1]*3+a]+g.P[T[2]*3+a])/3),x=Math.abs(c[0]-CX),r=Math.hypot(c[1]-AX[1],c[2]-AX[2]);if(c[1]<1.704)continue;
  if(x>.150&&r<.0275){rs.push(r);continue;}if(x>.172){Y.push(...T);continue;}const rr=Math.hypot(c[0]-CX,c[2]-CZ),ny=(g.N[T[0]*3+1]+g.N[T[1]*3+1]+g.N[T[2]*3+1])/3;if(c[1]<1.7275&&rr<Math.max(.0945,top(c[1]))+.0015)continue;if(c[1]<1.733&&rr<.062&&ny>.55)continue;I.push(...T)}
 rs.sort((a,b)=>a-b);return{g:{...g,I:Uint32Array.from(I)},yoke:{...g,I:Uint32Array.from(Y)},r:rs[rs.length*.8|0]||.018}};

// Rounder where a corner would show: an edge between two leaning normals is cut in half and its middle pushed out to where the curve would pass (Phong tessellation).
// Points that share a place share the verdict, so nothing tears.
export const round=(g,{ang=14,min=.010,k=.7}={})=>{const n0=g.n??g.P.length/3,P=[...g.P],N=[...g.N],U=[...g.U],L=g.L?[...g.L]:null,Jn=g.J?[...g.J]:null,W=g.W?[...g.W]:null,key=i=>`${Math.round(P[i*3]*2e4)},${Math.round(P[i*3+1]*2e4)},${Math.round(P[i*3+2]*2e4)}`;
 const id=[],m=new Map();for(let i=0;i<n0;i++){const q=key(i);if(!m.has(q))m.set(q,m.size);id.push(m.get(q));}const A=new Float64Array(m.size*3);// one normal per place, by the faces round it
 for(let t=0;t<g.I.length;t+=3){const [a,b,c]=[g.I[t],g.I[t+1],g.I[t+2]],e=(i,j)=>[0,1,2].map(q=>P[j*3+q]-P[i*3+q]),u=e(a,b),v=e(a,c),f=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];for(const i of [a,b,c])for(let q=0;q<3;q++)A[id[i]*3+q]+=f[q];}
 const cut=new Map(),cosA=Math.cos(ang/57.3),edge=(a,b)=>{const x=Math.min(id[a],id[b]),y=Math.max(id[a],id[b]);return x*1e6+y};const use=new Map();for(let t=0;t<g.I.length;t+=3)for(let k=0;k<3;k++){const e=edge(g.I[t+k],g.I[t+(k+1)%3]);use.set(e,(use.get(e)||0)+1);}
 const want=(a,b)=>{const e=edge(a,b);if(cut.has(e))return cut.get(e);const pa=P.slice(a*3,a*3+3),pb=P.slice(b*3,b*3+3),na=nz([...A.slice(id[a]*3,id[a]*3+3)]),nb=nz([...A.slice(id[b]*3,id[b]*3+3)]),d=na.reduce((s,v,i)=>s+v*nb[i],0),len=Math.hypot(...pa.map((v,i)=>v-pb[i]));let r=null;if(use.get(e)===2&&len>min&&d<cosA&&d>.25){const M=pa.map((v,i)=>(v+pb[i])/2),off=(p,q)=>{const s=q.reduce((s,v,i)=>s+v*(M[i]-p[i]),0);return q.map(v=>-v*s)},oa=off(pa,na),ob=off(pb,nb);let o=oa.map((v,i)=>(v+ob[i])/2*k);const l=Math.hypot(...o),mx=len*.16;if(l>mx)o=o.map(v=>v*mx/l);r=M.map((v,i)=>v+o[i]);}cut.set(e,r);return r};
 const mid=new Map(),half=(a,b,p)=>{const q=a<b?a*1e6+b:b*1e6+a;if(mid.has(q))return mid.get(q);const i=P.length/3;P.push(...p);N.push(...nz([0,1,2].map(c=>N[a*3+c]+N[b*3+c])));U.push((U[a*2]+U[b*2])/2,(U[a*2+1]+U[b*2+1])/2);if(L)L.push((L[a]+L[b])/2);if(Jn){const w=new Map();for(const v of [a,b])for(let c=0;c<4;c++)if(W[v*4+c])w.set(Jn[v*4+c],(w.get(Jn[v*4+c])||0)+W[v*4+c]);const l=[...w].sort((x,y)=>y[1]-x[1]).slice(0,4),s=l.reduce((t,x)=>t+x[1],0);while(l.length<4)l.push([0,0]);const q4=l.map(x=>Math.round(x[1]/s*255));q4[0]+=255-q4.reduce((x,y)=>x+y);Jn.push(...l.map(x=>x[0]));W.push(...q4);}mid.set(q,i);return i};
 const I=[];for(let t=0;t<g.I.length;t+=3){const v=[g.I[t],g.I[t+1],g.I[t+2]],m=[0,1,2].map(i=>{const p=want(v[i],v[(i+1)%3]);return p?half(v[i],v[(i+1)%3],p):-1}),c=m.filter(x=>x>=0).length;if(!c)I.push(...v);else if(c===3)I.push(v[0],m[0],m[2],m[0],v[1],m[1],m[2],m[1],v[2],m[0],m[1],m[2]);else if(c===1){const i=m.findIndex(x=>x>=0),a=v[i],b=v[(i+1)%3],d=v[(i+2)%3];I.push(a,m[i],d,m[i],b,d);}else{const i=m.findIndex(x=>x<0),a=v[i],b=v[(i+1)%3],d=v[(i+2)%3],e=m[(i+1)%3],f=m[(i+2)%3];I.push(d,f,e,a,b,e,a,e,f);}}
 return{n:P.length/3,P,N,U,L,J:Jn,W,I}};
