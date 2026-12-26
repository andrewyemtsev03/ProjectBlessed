// node sbs.mjs out.png left.png right.png [left right ...] : rows of two pictures, 960 wide each
import {createRequire} from 'node:module';const sharp=createRequire(import.meta.url)('sharp');const [out,...f]=process.argv.slice(2),R=Math.ceil(f.length/2);
await sharp({create:{width:1920,height:540*R,channels:3,background:'#000'}}).composite(await Promise.all(f.map(async(p,i)=>({input:await sharp(p).resize(960,540).toBuffer(),left:960*(i%2),top:540*(i>>1)})))).png().toFile(out);
