// A contact sheet of pictures, to look at many at once: HERO_MODULES=<node_modules> node tools/vista/town/sheet.mjs out.jpg a.png b.png ..
import '../hero/modules.mjs';const {default:sharp}=await import('sharp');
const [,,out,...f]=process.argv,W=480,n=Math.min(6,Math.ceil(Math.sqrt(f.length*1.6))),r=Math.ceil(f.length/n);
const c=await Promise.all(f.map(async(p,i)=>({input:await sharp(p).flatten({background:'#888'}).resize(W,W,{fit:'contain',background:'#333'}).toBuffer(),left:i%n*W,top:Math.floor(i/n)*W})));
await sharp({create:{width:n*W,height:r*W,channels:3,background:'#222'}}).composite(c).jpeg({quality:86}).toFile(out);for(const p of f){const m=await sharp(p).metadata();console.log(p.split('/').pop(),m.width+'x'+m.height)}
