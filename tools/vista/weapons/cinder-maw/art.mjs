// Approved painting, traced in a 900 by 600 working frame including both trigger openings.
import sharp from 'sharp'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
const ROOT=fileURLToPath(new URL('../../../../',import.meta.url)),GAME=ROOT+'game/vista/',FROM=ROOT+'design/approved/relic-cards/'
const outline=`M41 113 Q28 74 62 44 L67 35 82 30 Q95 12 111 25 L128 31 141 46 162 42 Q178 32 180 51 L191 65 215 72 232 97 Q266 131 285 108 L291 115 Q315 116 328 96 L338 93 Q340 120 375 113 Q393 106 396 81 Q422 56 447 60 Q416 84 436 111 L452 115 469 112 Q491 119 503 92 Q523 82 534 87 Q507 106 526 132 Q565 154 569 122 L582 116 597 116 Q572 136 604 152 Q625 164 647 154 L667 159 Q639 173 674 182 L698 178 706 181 Q683 197 725 206 L743 221 719 219 728 232 755 244 786 264 800 290 827 313 853 369 848 372 863 412 871 474 864 474 Q853 529 783 567 Q742 587 707 575 Q744 557 744 480 L729 501 740 454 733 457 737 425 726 421 725 408 706 383 700 365 678 348 Q666 358 666 396 Q676 424 659 440 Q659 405 628 411 Q528 435 474 380 Q464 312 428 313 L408 303 382 313 351 316 347 301 306 299 Q272 318 264 293 L210 294 185 311 173 326 133 341 113 359 Q84 365 70 333 Q-2 267 41 113 Z
M504 325 Q513 301 562 310 Q600 338 564 383 Q603 375 619 303 Q675 355 624 394 Q526 430 504 351Z
M583 310 Q608 336 577 375 Q617 351 612 310Z M45 103 Q61 57 110 72 L105 88 Q69 50 45 103Z`
const mask=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1536" height="1024" viewBox="0 0 900 600"><path fill-rule="evenodd" d="${outline}"/></svg>`)
const cut=await sharp(ROOT+'design/approved/weapon-cinder-maw.png').ensureAlpha().composite([{input:mask,blend:'dest-in'}]).png().toBuffer()
async function place(w,h,angle){
 const rotated=await sharp(cut).rotate(angle,{background:'#0000'}).png().toBuffer()
 const trimmed=await sharp(rotated).trim({threshold:2}).png().toBuffer()
 return sharp(trimmed).resize(w,h,{fit:'contain',background:'#0000'}).sharpen({sigma:.6}).png().toBuffer()
}
for(const [suffix,w,h,angle] of [['',224,224,15],['-tall',232,580,68]]){
 const icon=await place(w-12,h-12,angle)
 await sharp(icon).extend({top:6,bottom:6,left:6,right:6,background:'#0000'}).webp({quality:92,alphaQuality:98}).toFile(GAME+'assets/ui/weapon-pistol'+suffix+'.webp')
}
// Same median frame and dark cloth as tools/vista/weapon-cards/make.mjs.
const W=1024,H=1536
/* the window of the frame, a little inside its golden edge (relic-cards/make.mjs) */const WINDOW='M512,104 C 350,170 150,330 108,590 L100,1115 C 112,1200 200,1278 305,1290 L719,1290 C 824,1278 912,1200 924,1115 L918,590 C 874,330 674,170 512,104Z',svg=s=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${s}</svg>`);

const raw=await Promise.all(fs.readdirSync(FROM).filter(f=>f.endsWith('.png')).map(f=>sharp(FROM+f).resize(W,H).removeAlpha().raw().toBuffer())),n=raw.length,frame=Buffer.alloc(W*H*3),v=new Array(n);
for(let i=0;i<frame.length;i++){for(let k=0;k<n;k++)v[k]=raw[k][i];v.sort((a,b)=>a-b);frame[i]=v[n>>1]}
/* the cloth in the window: the darkest of them all, and never lighter than its own folds where every relic covers it, softened */const cloth=Buffer.alloc(frame.length),FOLD=[9,7,9];for(let i=0;i<cloth.length;i++){let m=FOLD[i%3];for(let k=0;k<n;k++)m=Math.min(m,raw[k][i]);cloth[i]=m}
const soft=await sharp(cloth,{raw:{width:W,height:H,channels:3}}).blur(9).linear(1.5,2).ensureAlpha().composite([{input:svg(`<filter id="b"><feGaussianBlur stdDeviation="5"/></filter><path filter="url(#b)" d="${WINDOW}" fill="#fff"/>`),blend:'dest-in'}]).png().toBuffer(),empty=await sharp(frame,{raw:{width:W,height:H,channels:3}}).composite([{input:soft}]).png().toBuffer();
const gun=await place(735,1010,39)
const shadow=await sharp(gun).tint('#000').linear(.01,0).blur(12).png().toBuffer()
const card=await sharp(empty).composite([{input:shadow,left:193,top:261},{input:gun,left:186,top:240}]).png().toBuffer()
await sharp(card).resize(512,768).webp({quality:90}).toFile(GAME+'assets/weapons/cards/pistol.webp')

