const T=await import('/js/town.js'),PT=await import('/js/parts.js');await PT.loadSculpts();const o=T.buildTown();
const enc=a=>{const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
const out={};const pick=(g,n,f)=>{const A=g.attributes,ix=g.index?.array,N=ix?ix.length:A.position.count,P=A.position.array,K=[];for(let t=0;t<N;t+=3){const a=[0,1,2].map(k=>ix?ix[t+k]:t+k),c=[0,1,2].map(e=>(P[a[0]*3+e]+P[a[1]*3+e]+P[a[2]*3+e])/3);if(f(c))K.push(...a)}
 const q=(k,z,TT)=>{const s=A[k].array,r=new TT(K.length*z);for(let i=0;i<K.length;i++)for(let e=0;e<z;e++)r[i*z+e]=s[K[i]*A[k].itemSize+e];return enc(r)};console.log(n,K.length/3,'of',N/3);out[n+'_p.bin']=q('position',3,Float32Array);out[n+'_n.bin']=q('normal',3,Int8Array);out[n+'_u.bin']=q('uv',2,Float32Array);out[n+'_c.bin']=q('aC',4,Uint8Array);out[n+'_x.bin']=q('aX',4,Uint8Array)};
console.log(Object.entries(o.solid.attributes).map(([k,v])=>k+':'+v.array.constructor.name+v.itemSize).join(' '));
pick(o.solid,'solid',c=>true);pick(o.church,'church',c=>true);console.log(JSON.stringify(o.T.lights.length));return out;
