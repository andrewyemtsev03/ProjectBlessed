// contact sheet of Poly Haven thumbnails: node sheet.mjs out.jpg id id id...
import sharp from 'sharp';
const [out,...ids]=process.argv.slice(2);const W=230,C=8;
const t=await Promise.all(ids.map(async(id,i)=>{try{const b=Buffer.from(await(await fetch(`https://cdn.polyhaven.com/asset_img/thumbs/${id}.png?width=${W}&height=${W}`)).arrayBuffer());
const svg=Buffer.from(`<svg width="${W}" height="18"><rect width="100%" height="100%" fill="#000"/><text x="2" y="13" font-size="13" fill="#fff" font-family="Arial">${id}</text></svg>`);
return [{input:await sharp(b).resize(W,W,{fit:'contain',background:'#333'}).png().toBuffer(),left:(i%C)*W,top:Math.floor(i/C)*(W+18)},{input:svg,left:(i%C)*W,top:Math.floor(i/C)*(W+18)+W}]}catch(e){console.log(id,e.message);return[]}}));
await sharp({create:{width:W*C,height:Math.ceil(ids.length/C)*(W+18),channels:3,background:'#222'}}).composite(t.flat()).jpeg({quality:85}).toFile(out);
