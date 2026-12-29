// What 20_pack.mjs and props/pack.mjs share on top of ../glassworks/packlib.mjs: the pictures and materials of this place
import fs from 'node:fs';import {fileURLToPath} from 'node:url';import {W,tex,sharp0,newdoc as nd,part as p0} from './packbase.mjs';
export * from './packbase.mjs';export const R=W+'/ringers',ASSETS=fileURLToPath(new URL('../../../game/vista/assets/ringers/',import.meta.url));
const PX={plank:2048,oak:2048,beam:2048,stone:2048,iron:1024,brass:1024,cloth:1024,skin:1024,rope:512},ORM={plank:1024,oak:1024},T=k=>`${R}/tex/${k}.png`;
const webp=(s,k)=>s.webp(k==='col'?{quality:82,effort:4}:k==='nor'?{quality:86,effort:4,smartSubsample:true}:{quality:76,effort:4}).toBuffer();
/* every picture is in one file only (HAS); everywhere else the material has just its name and js/place-ringers.js gives it the picture */
export const HAS={walls:['oak','beam','iron','stone'],floor:['plank'],clock:['brass'],rope:['rope'],ringers:['cloth','skin']};
export async function mat(doc,name,n,file){const q=doc.createMaterial(name);if(PX[n]&&file&&!HAS[file]?.includes(n))return q.setMetallicFactor(n==='iron'||n==='brass'?1:0).setRoughnessFactor(1);if(!PX[n])return q.setBaseColorFactor(n==='night'?[.02,.03,.05,1]:[.03,.026,.022,1]).setRoughnessFactor(1).setMetallicFactor(0);const t=k=>tex(doc,`${n}_${k}`,()=>webp(sharp0(T(`${n}_${k}`)).resize(k==='orm'?(ORM[n]||512):PX[n]),k)),o=await t('orm'),metal=n==='iron'||n==='brass';return q.setBaseColorTexture(await t('col')).setNormalTexture(await t('nor')).setMetallicRoughnessTexture(o).setOcclusionTexture(o).setMetallicFactor(metal?1:0).setRoughnessFactor(1)}
export const part=(p,d='paint')=>p0(p,'ringers/'+d);
export function newdoc(s){const [d,c]=nd(s);d.getRoot().getAsset().generator='tools/vista/ringers';return[d,c]}
