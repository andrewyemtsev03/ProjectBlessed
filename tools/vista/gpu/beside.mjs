// WebGL left, WebGPU right, one row for each moment.   node beside.mjs out.jpg folderGL folderGPU [--w 960] [--crop x,y,w,h] name name ...
import sharp from 'sharp';import {existsSync} from 'node:fs';
const A=process.argv.slice(2),o={w:960},v=[];for(let i=0;i<A.length;i++)A[i].startsWith('--')?o[A[i].slice(2)]=A[++i]:v.push(A[i]);const [out,L,R,...names]=v,W=+o.w,c=o.crop?.split(',').map(Number);const tiles=[];let h=0;
for(const [r,n] of names.entries())for(const [i,d] of [L,R].entries()){const f=`${d}/${n}.png`;if(!existsSync(f)){console.log('missing',f);continue}let s=sharp(f);if(c)s=s.extract({left:c[0],top:c[1],width:c[2],height:c[3]});const b=await s.resize(W).png().toBuffer({resolveWithObject:true});h=b.info.height;tiles.push([b.data,i,r]);
 tiles.push([Buffer.from(`<svg width="${W}" height="30"><text x="9" y="21" font-size="17" font-family="Arial" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${['WebGL','WebGPU'][i]}, ${n}</text></svg>`),i,r])}
await sharp({create:{width:W*2+6,height:(h+6)*names.length,channels:3,background:'#000'}}).composite(tiles.map(([input,i,r])=>({input,left:i*(W+6),top:r*(h+6)}))).jpeg({quality:90}).toFile(out);console.log(out);
