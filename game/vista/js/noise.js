// Deterministic value noise for the hand-made shapes, and the tiling noise texture the shaders read.
import * as THREE from 'three';
const h=(x,y,z,s)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,2147483647)+Math.imul(s,1274126177);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296};
const s5=t=>t*t*t*(t*(t*6-15)+10),mix=(a,b,t)=>a+(b-a)*t;
export function n3(x,y,z,s=0){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),u=s5(x-X),v=s5(y-Y),w=s5(z-Z);return mix(mix(mix(h(X,Y,Z,s),h(X+1,Y,Z,s),u),mix(h(X,Y+1,Z,s),h(X+1,Y+1,Z,s),u),v),mix(mix(h(X,Y,Z+1,s),h(X+1,Y,Z+1,s),u),mix(h(X,Y+1,Z+1,s),h(X+1,Y+1,Z+1,s),u),v),w)}
export const fbm=(x,y,z,s=0,o=4)=>{let a=.5,r=0,t=0;for(let i=0;i<o;i++){r+=a*n3(x,y,z,s+i);t+=a;a*=.5;x*=2.03;y*=2.01;z*=2.02}return r/t};
export const rng=s=>()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
export function noiseTexture(){const N=256,d=new Uint8Array(N*N*4);// each channel tiles
 const til=(x,y,p,s)=>{const X=Math.floor(x),Y=Math.floor(y),u=s5(x-X),v=s5(y-Y),m=(a)=>((a%p)+p)%p;return mix(mix(h(m(X),m(Y),0,s),h(m(X+1),m(Y),0,s),u),mix(h(m(X),m(Y+1),0,s),h(m(X+1),m(Y+1),0,s),u),v)};
 const F=(x,y,p,s,o)=>{let a=.5,r=0,t=0;for(let i=0;i<o;i++){r+=a*til(x*p,y*p,p,s+i*7);t+=a;a*=.52;p*=2}return r/t};const C=[[],[],[]];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N,v=y/N;C[0].push(F(u,v,4,1,5));C[1].push(F(u,v,8,2,5));C[2].push(F(u,v,16,3,4))}
 for(let c=0;c<3;c++){const s=[...C[c]].sort((a,b)=>a-b),lo=s[N*N*.01|0],hi=s[N*N*.99|0];for(let i=0;i<N*N;i++)d[i*4+c]=Math.max(0,Math.min(1,(C[c][i]-lo)/(hi-lo)))*255}
 for(let i=0;i<N*N;i++)d[i*4+3]=h(i,3,5,9)*255;
 const t=new THREE.DataTexture(d,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
