// The baked light of a place, made by tools/vista/bounce.mjs. Two volumes, each a gzipped block of numbers behind a line of JSON:
// light: on a coarse grid the light that arrives after its first bounce, by direction, apart for the big fire and for all the small lamps, and how much sky is seen;
// shell: on a fine grid how far the next surface is and what it sends out. Mirrors look there when the screen does not know.
import * as THREE from 'three';
export async function loadBounce(url){const r=await fetch(url);if(!r.ok)return null;const b=new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),n=b.indexOf(10),h=JSON.parse(new TextDecoder().decode(b.subarray(0,n)));let o=n+1;const take=l=>{const q=b.slice(o,o+l);o+=l;return q.buffer};
 const vol=(d,w,H,D,type)=>{const t=new THREE.Data3DTexture(d,w,H,D);t.type=type;t.format=THREE.RGBAFormat;t.minFilter=t.magFilter=THREE.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;return t};
 const [lx,ly,lz]=h.light.n,[sx,sy,sz]=h.shell.n;const light=new Uint16Array(take(lx*ly*lz*4*8)),shell=new Uint8Array(take(sx*sy*sz*4)),alb=new Uint8Array(take(sx*sy*sz));return{h,light:vol(light,lx,ly,lz*4,THREE.HalfFloatType),shell:vol(shell,sx,sy,sz,THREE.UnsignedByteType),near:shell,alb}}
