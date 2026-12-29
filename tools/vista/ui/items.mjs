// The painted pictures of the things he can carry, as icons for the inventory: node tools/vista/ui/items.mjs [id ..]
//   in    design/approved/items/<id>.png   painted for the project, cut from its backdrop. <id> is the id of the game (weapons.json: longsword, pistol, frost_bind, ..). A new picture under its id needs no line here
//   out   game/vista/assets/ui/items/<id>-<size>.webp, square, in the smaller sizes of SIZES, and <id>.webp, the largest: js/ui-inventory.js takes the one that fits the cell, so the browser hardly has to scale it
//         game/vista/assets/ui/items/index.js: which ids there are. What is not in it keeps its old picture
// Only the edge is cleaned, the painting stays: the cut left a haze of next to no alpha in loud reds, yellows and blues round it, and a shadow on a floor that is not there.
import sharp from 'sharp';import fs from 'node:fs';import {fileURLToPath as P} from 'node:url';
const ROOT=P(new URL('../../../',import.meta.url)),FROM=process.env.ITEMS_FROM||ROOT+'design/approved/items/',TO=process.env.ITEMS_OUT||ROOT+'game/vista/assets/ui/items/';fs.mkdirSync(TO,{recursive:true});
const SIZES=[32,48,64,96,192],AIR=.04/* free on every side, in parts of the square */;
/* only for what is not simply its own picture. file, crop [left,top,width,height] in parts: where it stands as long as <id>.png does not exist. soft: how far, in pixels, something half transparent may reach from what is solid (flames). flip: mirrored. turn: degrees. All long things lie from the lower left, where the hand is, to the upper right */
const ODD={longsword:{file:'longsword-and-torch-sample.png',crop:[0,0,.5,1]},torch:{file:'longsword-and-torch-sample.png',crop:[.5,0,.5,1],soft:90}};

async function clean(img,soft=4){const {data:d,info:{width:w,height:h}}=await img.ensureAlpha().raw().toBuffer({resolveWithObject:true}),N=w*h,SOLID=236;
 /* what is solid, in one piece with a good part of the thing: specks beside it are none of it */const id=new Int32Array(N).fill(-1),size=[];for(let s=0;s<N;s++){if(id[s]>=0||d[s*4+3]<SOLID)continue;const n=size.length,q=[s];id[s]=n;for(let i=0;i<q.length;i++){const k=q[i],x=k%w;for(const j of [x?k-1:-1,x<w-1?k+1:-1,k-w,k+w])if(j>=0&&j<N&&id[j]<0&&d[j*4+3]>=SOLID){id[j]=n;q.push(j)}}size.push(q.length)}
 const most=Math.max(...size),from=new Int32Array(N).fill(-1),far=new Uint16Array(N);let q=[];for(let k=0;k<N;k++)if(id[k]>=0&&size[id[k]]>most*(soft>4?.0002:.002)){from[k]=k;q.push(k)}
 for(let r=1;r<=soft&&q.length;r++){const next=[];for(const k of q){const x=k%w;for(const j of [x?k-1:-1,x<w-1?k+1:-1,k-w,k+w])if(j>=0&&j<N&&from[j]<0){from[j]=from[k];far[j]=r;next.push(j)}}q=next}
 /* the haze goes; the half transparent edge takes the colour of the nearest paint that is whole, the less there is of it the more */const o=Buffer.alloc(N*4);
 for(let k=0;k<N;k++){const s=from[k];if(s<0)continue;const a=d[k*4+3],v=Math.max(0,Math.min(1,(a-28)/(SOLID-28))),own=k===s?1:soft>4&&far[k]>3?1:Math.max(0,Math.min(1,(a-110)/120));for(let c=0;c<3;c++)o[k*4+c]=d[k*4+c]*own+d[s*4+c]*(1-own);o[k*4+3]=v*255}
 return{o,w,h}}

// which way it lies: >0 from the lower left to the upper right, near 0: neither
const lies=({o,w,h})=>{let n=0,mx=0,my=0;for(let k=0;k<w*h;k++)if(o[k*4+3]>128){n++;mx+=k%w;my+=k/w|0}mx/=n;my/=n;let xx=0,yy=0,xy=0;for(let k=0;k<w*h;k++)if(o[k*4+3]>128){const x=k%w-mx,y=my-(k/w|0);xx+=x*x;yy+=y*y;xy+=x*y}return xy/Math.sqrt(xx*yy)};
const ask=process.argv.slice(2),ids=[...new Set([...fs.readdirSync(FROM).filter(f=>/^[a-z_]+\.png$/.test(f)).map(f=>f.slice(0,-4)),...Object.keys(ODD)])].filter(id=>!ask.length||ask.includes(id));
for(const id of ids){const own=FROM+id+'.png',q=ODD[id]||{},there=fs.existsSync(own),src=there?own:FROM+q.file;if(!fs.existsSync(src)){console.log(id+': no picture');continue}
 let img=sharp(src);if(!there&&q.crop){const m=await sharp(src).metadata(),[x,y,w,h]=q.crop;img=img.extract({left:Math.round(x*m.width),top:Math.round(y*m.height),width:Math.floor(w*m.width),height:Math.floor(h*m.height)})}
 if(q.flip)img=img.flop();const c=await clean(img,q.soft),way=lies(c);let png=sharp(c.o,{raw:{width:c.w,height:c.h,channels:4}});if(q.turn)png=sharp(await png.png().toBuffer()).rotate(q.turn,{background:'#0000'});
 const cut=await sharp(await png.png().toBuffer()).trim({background:'#0000',threshold:20}).png().toBuffer();
 for(const s of SIZES){const pad=Math.max(1,Math.round(s*AIR)),in_=s-2*pad,out=await sharp(cut).resize(in_,in_,{fit:'contain',background:'#0000',kernel:'lanczos3'}).extend({top:pad,bottom:pad,left:pad,right:pad,background:'#0000'}).webp({quality:92,alphaQuality:100,smartSubsample:true,effort:6}).toBuffer();fs.writeFileSync(TO+(s===SIZES.at(-1)?id:id+"-"+s)+".webp",out)}
 console.log(id,there?'':'(from '+q.file+')',way<-.3?'LIES THE WRONG WAY: flip it in ODD':way>.3?'lies as it should':'upright')}
const all=[...new Set(fs.readdirSync(TO).filter(f=>/^[a-z_]+\.webp$/.test(f)).map(f=>f.slice(0,-5)))].sort();
fs.writeFileSync(TO+'index.js',`// written by tools/vista/ui/items.mjs: the things that have a painted icon here, and the sizes of it\nexport const ITEMS=${JSON.stringify(all)},SIZES=${JSON.stringify(SIZES)};\n`);console.log(all.length+' icons');
