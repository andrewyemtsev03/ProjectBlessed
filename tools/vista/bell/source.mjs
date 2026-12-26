// Reads game/bell/bell.json (never changes it) into plain arrays, in metres of the painted game before its BIG = 1.55.
import fs from 'node:fs';import {fileURLToPath as F} from 'node:url';
export const ROOT=F(new URL('../../../',import.meta.url)).replaceAll('\\','/'),BIG=1.55;
const buf=s=>{const b=Buffer.from(s,'base64');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)};
export const J=JSON.parse(fs.readFileSync(ROOT+'game/bell/bell.json','utf8'));
export const part=k=>{const g=J.G[k],p=new Int16Array(buf(g.p)),nm=new Int8Array(buf(g.nm)),uv=new Uint16Array(buf(g.uv)),n=p.length/4,o={n,P:new Float32Array(n*3),N:new Float32Array(n*3),U:new Float32Array(n*2),L:new Float32Array(n),I:new Uint32Array(new Uint16Array(buf(g.i)))};
 for(let i=0;i<n;i++){for(let a=0;a<3;a++){o.P[i*3+a]=p[i*4+a]/32767*2.2;o.N[i*3+a]=nm[i*4+a]/127}o.L[i]=Math.max(0,p[i*4+3]/32767);o.U[i*2]=uv[i*2]/65535;o.U[i*2+1]=uv[i*2+1]/65535}
 if(g.j){o.J=new Uint8Array(buf(g.j));o.W=new Uint8Array(buf(g.w))}return o};
