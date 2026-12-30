// Thins the sculpts and puts them where they belong, in metres, him standing shut with his feet on 0.   node 1_thin.mjs W   (W/raw/*.P .N .U .I from raw.mjs) -> W/m/<part>.{P,N,U,I}, W/m/fit.json
// x his east, y up, z forward. Arms and legs stay in their own straight pose, scaled, origin at shoulder and hip: the rig bends them. The sculpts of both limbs are his west ones (a right arm, a right leg); the east ones are their mirror
import {createRequire} from 'node:module';import fs from 'node:fs';import {pathToFileURL as U} from 'node:url';
const W=process.argv[2],rq=createRequire(W+'/x.js'),{MeshoptSimplifier:S,MeshoptEncoder:E}=await import(U(rq.resolve('meshoptimizer')).href);await S.ready;await E.ready;fs.mkdirSync(W+'/m',{recursive:true});
const rd=(n,k,T)=>{const b=fs.readFileSync(`${W}/raw/${n}.${k}`);return new T(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))},get=n=>({P:rd(n,'P',Float32Array),N:rd(n,'N',Float32Array),U:rd(n,'U',Float32Array),I:rd(n,'I',Uint32Array)});
const only=(m,f)=>{const I=[];for(let t=0;t<m.I.length;t+=3){const [a,b,c]=[m.I[t],m.I[t+1],m.I[t+2]],q=k=>(m.P[a*3+k]+m.P[b*3+k]+m.P[c*3+k])/3;if(f(q(0),q(1),q(2)))I.push(a,b,c)}return{...m,I:Uint32Array.from(I)}};
function thin(m,want,err,wn=.35,wu=.6){const n=m.P.length/3,A=new Float32Array(n*5);for(let i=0;i<n;i++){A.set(m.N.subarray(i*3,i*3+3),i*5);A.set(m.U.subarray(i*2,i*2+2),i*5+3)}const [I,e]=S.simplifyWithAttributes(m.I,m.P,3,A,5,[wn,wn,wn,wu,wu],null,want*3,err,[]);
 const [map,cnt]=E.reorderMesh(I,true,true),o={P:new Float32Array(cnt*3),N:new Float32Array(cnt*3),U:new Float32Array(cnt*2),I};for(let i=0;i<n;i++){const j=map[i];if(j===0xffffffff)continue;for(let k=0;k<3;k++){o.P[j*3+k]=m.P[i*3+k];o.N[j*3+k]=m.N[i*3+k]}o.U[j*2]=m.U[i*2];o.U[j*2+1]=m.U[i*2+1]}console.log(m.I.length/3,'->',I.length/3,'corners',cnt,'off',e.toFixed(5));return o}
// places every corner; normals follow the (local) stretch
function put(m,f){const n=m.P.length/3,h=1e-3;for(let i=0;i<n;i++){const p=[...m.P.subarray(i*3,i*3+3)],q=f(...p),J=[0,1,2].map(k=>{const a=[...p];a[k]+=h;return f(...a).map((v,e)=>(v-q[e])/h)});const c=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],C=[c(J[1],J[2]),c(J[2],J[0]),c(J[0],J[1])],N=m.N.subarray(i*3,i*3+3),r=[0,1,2].map(e=>N[0]*C[0][e]+N[1]*C[1][e]+N[2]*C[2][e]),l=Math.hypot(...r)||1;m.P.set(q,i*3);m.N.set(r.map(v=>v/l),i*3)}return m}
const flip=m=>{const o={P:m.P.slice(),N:m.N.slice(),U:m.U.slice(),I:m.I.slice()};for(let i=0;i<o.P.length;i+=3){o.P[i]*=-1;o.N[i]*=-1}for(let t=0;t<o.I.length;t+=3){const a=o.I[t];o.I[t]=o.I[t+1];o.I[t+1]=a}return o};
const save=(n,m)=>{for(const k in m)fs.writeFileSync(`${W}/m/${n}.${k}`,Buffer.from(m[k].buffer,m[k].byteOffset,m[k].byteLength));const lo=[9,9,9],hi=[-9,-9,-9];for(let i=0;i<m.P.length;i++){lo[i%3]=Math.min(lo[i%3],m.P[i]);hi[i%3]=Math.max(hi[i%3],m.P[i])}console.log(n.padEnd(7),m.I.length/3,lo.map(x=>x.toFixed(2)).join(' '),'|',hi.map(x=>x.toFixed(2)).join(' '))};
const fit={},FS=6.02,FOOT=.55,fy=y=>FOOT+(y+.49)*FS;
// the frame, and the doorway in it: how high its arch and its sill stand over every x
{const m=get('frame');const A=new Float32Array(64).fill(9),B=new Float32Array(64).fill(-9);for(let i=0;i<m.P.length;i+=3){const x=Math.abs(m.P[i])*FS,b=(x/1.4*64)|0;if(b<64){const y=m.P[i+1];if(y>.0)A[b]=Math.min(A[b],y);else if(y<-.1)B[b]=Math.max(B[b],y)}}
 fit.arch=[...A].map(y=>+fy(y).toFixed(3));fit.sill=[...B].map(y=>+fy(y).toFixed(3));fit.bin=1.4/64;save('frame',put(thin(m,72000,.004),(x,y,z)=>[x*FS,fy(y),z*FS]))}
let door=1.19;for(let i=0;i<64;i++)if(fit.arch[i]-fit.sill[i]<2.5){door=i*fit.bin;break}fit.door=+door.toFixed(3);
const look=(L,x)=>{const b=Math.min(Math.max(Math.abs(x)/fit.bin-.5,0),(door/fit.bin|0)-2),i=b|0;return L[i]+(L[i+1]-L[i])*(b-i)},soft=L=>{const n=door/fit.bin|0;for(let r=0;r<3;r++)L=L.map((v,i)=>i<1||i>n-3?v:(L[i-1]+v+L[i+1])/3);return L};fit.arch=soft(fit.arch);fit.sill=soft(fit.sill);
// the leaves. Hinge at the outer edge, gap in the middle, top bent to the arch, foot to the sill
{const m=get('leaf'),w=door+.015-.022,sx=w/.29,T=new Float32Array(40).fill(-9);for(let i=0;i<m.P.length;i+=3){const b=Math.min(39,((m.P[i]+.145)/.29*40)|0);T[b]=Math.max(T[b],m.P[i+1])}const top=u=>{const b=Math.min(Math.max(u*40-.5,0),38.99),i=b|0;return T[i]+(T[i+1]-T[i])*(b-i)};
 const mid0=2.9,ys=3.62;fit.leafW=w;const Y=(X,y,u)=>{const a=look(fit.arch,X)-.035,s=look(fit.sill,X)+.045,c0=s+.0;const y1=.30,y2=-.44,my=v=>2.62+v*ys*.94;if(y>y1)return my(y1)+(y-y1)/(top(u)-y1)*(a-my(y1));if(y<y2)return my(y2)+(y-y2)/(-.49-y2)*(c0-my(y2));return my(y)};
 const zc=.101,sz=5.4,lay=.12;fit.leafZ=lay;fit.boss={x:0,y:+(2.62+.034*ys*.94).toFixed(3)};fit.straps=[.28,-.125,-.32].map(y=>+(2.62+y*ys*.94).toFixed(3));
 const f=thin(only(m,(x,y,z)=>z>0),24000,.004),b=thin(only(m,(x,y,z)=>z<0),24000,.004);
 save('leaf_W',put(f,(x,y,z)=>{const u=(x+.145)/.29,X=-door-.015+u*w;return[X,Y(X,y,u),lay+(z-zc)*sz]}));
 // the rear slab, turned about: what was its back looks forward
 save('leaf_E',put(b,(x,y,z)=>{const u=(x+.145)/.29,X=door+.015-u*w;return[X,Y(X,y,u),lay-(z+zc)*sz]}))}
// torn wall on his back: only its outer half
save('back',put(thin(only(get('back'),(x,y,z)=>z>-.03),24000,.006),(x,y,z)=>[-x*5.75,.80+(y+.49)*5.45,-.20-Math.max(z+.02,-.02)*4.3]));
{const s=3.6,o=[-.42,.02,-.005],m=put(thin(get('arm'),22000,.004),(x,y,z)=>[(x-o[0])*s,(y-o[1])*s,(z-o[2])*s]);save('arm_W',m);save('arm_E',flip(m))}
{const s=2.2,o=[.01,.48,-.107],m=put(thin(get('leg'),15000,.004),(x,y,z)=>[(x-o[0])*s,(y-o[1])*s,(z-o[2])*s]);save('leg_W',m);save('leg_E',flip(m))}
fs.writeFileSync(W+'/m/fit.json',JSON.stringify(fit));console.log(JSON.stringify({...fit,arch:fit.arch.filter((_,i)=>i%6===0),sill:fit.sill.filter((_,i)=>i%6===0)}));
