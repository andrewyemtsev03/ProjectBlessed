// node holder.mjs [cloth bits ..]   The packer keeps the real size and place of a mesh in its node, and the game sets a new place and size on the node it takes from a file. So where one file holds several pieces, each piece
// gets a holder of its own name, and its size stays safe one step below. (Without it a sack stood 2 m high and the banners hung 0.8 m too high.) Safe to run twice; sewn.mjs calls it after writing
import fs from 'node:fs';import {fileURLToPath} from 'node:url';
const D=fileURLToPath(new URL('../../../../game/vista/assets/court/props/',import.meta.url));
export function holder(file){const b=fs.readFileSync(D+file+'.glb'),n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n)),S=j.scenes[j.scene||0];let k=0;
 S.nodes=S.nodes.map(i=>{const q=j.nodes[i];if(q.mesh===undefined||!(q.scale||q.translation||q.rotation||q.matrix))return i;j.nodes.push({name:q.name,children:[i]});q.name+='_shape';k++;return j.nodes.length-1});if(!k)return console.log(file,'has its holders');
 let t=Buffer.from(JSON.stringify(j));t=Buffer.concat([t,Buffer.alloc((4-t.length%4)%4,32)]);const h=Buffer.from(b.subarray(0,20)),rest=b.subarray(20+n);h.writeUInt32LE(20+t.length+rest.length,8);h.writeUInt32LE(t.length,12);fs.writeFileSync(D+file+'.glb',Buffer.concat([h,t,rest]));console.log(file,k,'holders')}
if(process.argv[1]===fileURLToPath(import.meta.url))for(const f of process.argv.slice(2).length?process.argv.slice(2):['cloth','awnings','carpet','clay','bits'])holder(f);
