// 64x64 blue noise (void and cluster) -> game/vista/tex/blue.png
import sharp from 'sharp';const N=64,M=N*N,S=1.9;let seed=7;const rnd=()=>(seed=(seed*1664525+1013904223)>>>0)/2**32;
const K=new Float32Array(M);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const dx=Math.min(x,N-x),dy=Math.min(y,N-y);K[y*N+x]=Math.exp(-(dx*dx+dy*dy)/(2*S*S))}
const E=new Float32Array(M),B=new Uint8Array(M);const add=(p,s)=>{const px=p%N,py=p/N|0;for(let y=0;y<N;y++)for(let x=0;x<N;x++)E[y*N+x]+=s*K[((y-py+N)%N)*N+(x-px+N)%N]};
const ext=(v,mx)=>{let b=-1,e=mx?-1e9:1e9;for(let i=0;i<M;i++)if(B[i]===v&&(mx?E[i]>e:E[i]<e)){e=E[i];b=i}return b};
const n1=M/10|0;for(let i=0;i<n1;){const p=rnd()*M|0;if(!B[p]){B[p]=1;add(p,1);i++}}
for(;;){const c=ext(1,true);B[c]=0;add(c,-1);const v=ext(0,false);B[v]=1;add(v,1);if(v===c)break}
const R=new Float32Array(M),B0=B.slice(),E0=E.slice();for(let r=n1-1;r>=0;r--){const c=ext(1,true);B[c]=0;add(c,-1);R[c]=r}
B.set(B0);E.set(E0);for(let r=n1;r<M;r++){const v=ext(0,false);B[v]=1;add(v,1);R[v]=r}
const o=Buffer.alloc(M);for(let i=0;i<M;i++)o[i]=R[i]*256/M;await sharp(o,{raw:{width:N,height:N,channels:1}}).png().toFile('../../game/vista/tex/blue.png');
