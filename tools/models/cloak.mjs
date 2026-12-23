import {NodeIO} from '@gltf-transform/core';import sharp from 'sharp';
const d=await new NodeIO().read('glb/hero_light.glb'),p=d.getRoot().listMeshes()[0].listPrimitives()[0],P=p.getAttribute('POSITION').getArray(),U=p.getAttribute('TEXCOORD_0').getArray(),I=p.getIndices().getArray();
const {data,info}=await sharp(p.getMaterial().getBaseColorTexture().getImage()).removeAlpha().raw().toBuffer({resolveWithObject:true});
const red=i=>{const x=Math.min(info.width-1,Math.max(0,U[i*2]*info.width|0)),y=Math.min(info.height-1,Math.max(0,U[i*2+1]*info.height|0)),o=(y*info.width+x)*3;return data[o]>data[o+1]*1.9&&data[o]>45};
const K=[];let cut=0;for(let t=0;t<I.length;t+=3){const [a,b,c]=[I[t],I[t+1],I[t+2]],r=red(a)+red(b)+red(c),y=(P[a*3+1]+P[b*3+1]+P[c*3+1])/3;if(r>=2&&y<.5){cut++;continue}K.push(a,b,c)}
console.log('cloak tris',cut,'left',K.length/3);p.getIndices().setArray(new Uint32Array(K));await new NodeIO().write('glb/hero_nocloak.glb',d);
