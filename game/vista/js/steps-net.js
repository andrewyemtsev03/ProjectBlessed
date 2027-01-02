/* THE GROUND OF THE DROWNED STEPS, unpacked: what land.bin and wild.bin hold (tools/vista/steps/lay.mjs writes them, and says there how) as plain numbers. No three in here: a worker can use it as it is (js/steps-worker.js), and so does the page (js/steps-land.js).
   unpack(url)        => bytes, out of their gzip
   layers(B)          => {nx,nz,cell,min,max,tiles, V,H,W,J,K,E, at}: every layer as metres or shares; at: where in B the triangles begin
   lists(B,at,tiles)  => for each tile its triangles, as numbers of corners of the net
   picture(L)         => the picture the shaders read, four half floats a point: V, H, E, and in the fourth two at once: J in 31 steps before the point, behind it how much of the bank there is rock (times .9) */
import {hole} from './steps-tide.js';
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
export const unpack=async url=>{const r=await fetch(url);if(!r.ok)throw Error(url+': '+r.status);return new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())};
// the head every such file begins with, and where it ends
export const head=B=>{const n=new DataView(B.buffer,B.byteOffset).getUint32(0,true);return{...JSON.parse(new TextDecoder().decode(B.subarray(4,4+n))),at:4+n}};
export function layers(B){const h=head(B),{nx,nz}=h,N=nx*nz;let at=h.at;
 // every row as differences to the left neighbour
 const b8=()=>{const o=new Uint8Array(N);for(let j=0,k=0;j<nz;j++){let p=0;for(let i=0;i<nx;i++,k++)o[k]=p=(p+B[at+k])&255}at+=N;return o},b16=()=>{const o=new Uint16Array(N);for(let j=0,k=0;j<nz;j++){let p=0;for(let i=0;i<nx;i++,k++)o[k]=p=(p+(B[at+k]<<8|B[at+N+k]))&65535}at+=2*N;return o};
 const v=b16(),up=b16(),w=b8(),wood=b8(),K=b8(),e=b8(),L={V:new Float32Array(N),H:new Float32Array(N),W:new Float32Array(N),J:new Float32Array(N),E:new Float32Array(N)};for(let q=0;q<N;q++){L.V[q]=v[q]/1000-8;L.H[q]=L.V[q]+up[q]/1000;L.W[q]=(w[q]-128)/20;L.J[q]=wood[q]/255;L.E[q]=(e[q]-127)/100}
 return{...h,...L,K,at}}
/* the triangles, one tile after the other: each corner as its difference to the one before it, a triangle's first to the first of the last one; the sign lies in the lowest bit, the four bytes of a number lie apart */
export const lists=(B,at,tiles)=>{const M=tiles.reduce((a,b)=>a+b,0),out=[];let p=0,q=at;for(const n of tiles){const I=new Uint32Array(n);let last=0;for(let i=0;i<n;i++,q++){const u=(B[q]|B[q+M]<<8|B[q+2*M]<<16|B[q+3*M]<<24)>>>0,d=u>>>1^-(u&1),o=last=(i%3?last:p)+d;if(i%3===0)p=o;I[i]=o}out.push(I)}return out};
// one layer somewhere, evened out between its four points
export const layer=(L,a,x,z)=>{const u=cl((x-L.min[0])/L.cell,0,L.nx-1.001),t=cl((z-L.min[1])/L.cell,0,L.nz-1.001),i=Math.floor(u),j=Math.floor(t),f=u-i,g=t-j,o=j*L.nx+i;return(a[o]*(1-f)+a[o+1]*f)*(1-g)+(a[o+L.nx]*(1-f)+a[o+L.nx+1]*f)*g};
/* too steep for sand or leaves: how much it goes up from half a metre under that spot to a hand over it, along its own slope. Not cell by cell, or the foot of every wall would be a saw */
const crag=(L,o)=>{const {nx,nz,cell,min,V}=L,i=o%nx,j=o/nx|0;if(i<2||j<2||i>nx-3||j>nz-3)return 0;const a=V[o+2]-V[o-2],b=V[o+2*nx]-V[o-2*nx],l=Math.hypot(a,b);if(l<.3)return 0;const x=min[0]+i*cell,z=min[1]+j*cell;if(hole(x,z)<2)return 0;/* down the Last Step the sand falls away under the glass: no rock there */return cl(((layer(L,V,x+a/l*.25,z+b/l*.25)-layer(L,V,x-a/l*.5,z-b/l*.5))/.75-.5)/1.6)};
// a number as the card's half float
const F=new Float32Array(1),U=new Uint32Array(F.buffer),half=v=>{F[0]=cl(v,-65504,65504);const x=U[0],s=x>>>16&32768,e=(x>>>23&255)-127,m=x&8388607;return e<-24?s:e<-14?s|(1024>>-e-14)+(m>>-e-1):s|(e+15<<10)+(m>>13)};
export const picture=L=>{const N=L.nx*L.nz,a=new Uint16Array(N*4);for(let q=0;q<N;q++){a[q*4]=half(L.V[q]);a[q*4+1]=half(L.H[q]);a[q*4+2]=half(L.E[q]);a[q*4+3]=half(Math.round(L.J[q]*31)+.9*crag(L,q))}return a};
