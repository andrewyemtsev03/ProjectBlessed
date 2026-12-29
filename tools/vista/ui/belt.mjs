// The leather and iron of the inventory band, cut into pieces that fit any size of it: node tools/vista/ui/belt.mjs
//   in    design/approved/inventory-belt/empty-belt.png (rims and end caps; its cells are not used: they are not the grid of the game) and parts.png (pocket, pocket under the mouse, iron slot, plate, buckle, tab). Both painted for the project, both transparent
//   out   game/vista/assets/ui/belt/   pocket, lit, iron, tab: -<size>.webp in every size a cell can have (js/ui-inventory.js: SKIN takes the one that fits)
//                                      rim-top, rim-foot: strips that go on into themselves. leather: a tile. cap-l, cap-r, buckle, plate: stretched only between their rivets (nine parts, border-image)
import sharp from 'sharp';import fs from 'node:fs';import {fileURLToPath as P} from 'node:url';
const ROOT=P(new URL('../../../',import.meta.url)),FROM=ROOT+'design/approved/inventory-belt/',TO=ROOT+'game/vista/assets/ui/belt/';fs.mkdirSync(TO,{recursive:true});
const raw=async f=>{const {data,info}=await sharp(FROM+f).ensureAlpha().raw().toBuffer({resolveWithObject:true});/* almost clear is clear, almost solid is solid; what is clear has no colour of its own */for(let k=0;k<data.length;k+=4){const a=Math.max(0,Math.min(255,(data[k+3]-20)*255/216));data[k+3]=a;if(!a)data.fill(0,k,k+3)}return{d:data,w:info.width,h:info.height}};
const cut=(s,[l,t,r,b])=>{const w=r-l,h=b-t,d=Buffer.alloc(w*h*4);for(let y=0;y<h;y++)s.d.copy(d,y*w*4,((y+t)*s.w+l)*4,((y+t)*s.w+r)*4);return{d,w,h}};
const img=q=>sharp(q.d,{raw:{width:q.w,height:q.h,channels:4}}),save=async(n,i)=>{const o=await i.webp({quality:90,alphaQuality:95,smartSubsample:true,effort:6}).toFile(TO+n+'.webp');console.log(n,o.width+'x'+o.height,(o.size/1000).toFixed(1)+' kB')};
const mix=(d,i,e,j,k)=>{/* from d[i] to e[j], k 0..1, by how much of each there is */const a=d[i+3]*(1-k),b=e[j+3]*k,s=a+b;for(let c=0;c<3;c++)d[i+c]=s?(d[i+c]*a+e[j+c]*b)/s:0;d[i+3]=s};
// one after the other, each fading into the next over n pixels, and the last into the first if it is to go round
const chain=(L,n,round=true)=>{const h=L[0].h,w=L.reduce((s,q)=>s+q.w-n,0)+(round?0:n),d=Buffer.alloc(w*h*4);let x=0;L.forEach((q,i)=>{for(let y=0;y<h;y++)for(let u=0;u<q.w;u++){const X=(x+u)%w,o=(y*w+X)*4,s=(y*q.w+u)*4;if(u<n&&i||round&&u>=q.w-n&&i===L.length-1)mix(d,o,q.d,s,u<n?(u+.5)/n:1-(u-q.w+n+.5)/n);else q.d.copy(d,o,s,s+4)}x+=q.w-n});return{d,w,h}};
const turn=q=>{const d=Buffer.alloc(q.d.length);for(let y=0;y<q.h;y++)for(let x=0;x<q.w;x++)q.d.copy(d,(x*q.h+y)*4,(y*q.w+x)*4,(y*q.w+x)*4+4);return{d,w:q.h,h:q.w}};

const parts=await raw('parts.png'),belt=await raw('empty-belt.png'),SIZES=[32,48,64,96,128];
for(const [n,box] of Object.entries({pocket:[46,42,492,482],lit:[541,42,989,482],iron:[1039,42,1489,484]}))for(const s of SIZES)await save(n+'-'+s,img(cut(parts,box)).resize(s,s,{fit:'fill',kernel:'lanczos3'}));
for(const s of SIZES)await save('tab-'+s,img(cut(parts,[981,596,1459,769])).resize(s,Math.round(s*.46),{fit:'fill',kernel:'lanczos3'}));
await save('rim-top',img(chain([cut(belt,[1016,200,2076,247]),cut(belt,[84,200,934,247])],22)));await save('rim-foot',img(chain([cut(belt,[1016,448,2076,492]),cut(belt,[84,448,934,492])],22)));
const hide=chain([turn(chain([cut(parts,[100,100,440,430])],70))],70);await save('leather',img(turn(hide)).resize(200));
await save('cap-l',img(cut(belt,[6,214,66,482])));await save('cap-r',img(cut(belt,[2100,210,2160,484])).resize(60,268,{fit:'fill'}));
/* longer than it was painted, by its own iron, so that nothing of it is drawn out */await save('buckle',img(turn(chain([turn(cut(parts,[750,542,882,890])),turn(cut(parts,[750,640,882,988]))],50,false))).resize(66,323));await save('plate',img(cut(parts,[35,546,680,984])).resize(323));
