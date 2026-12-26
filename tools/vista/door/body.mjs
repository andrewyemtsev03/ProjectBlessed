// The finished shapes, worked out once and kept: the light of the sky on 90,000 points takes a while. A change to mesh.mjs or parts.mjs works them out anew
import fs from 'node:fs';import v8 from 'node:v8';import {RAW} from './source.mjs';const f=RAW+'body.bin',late=['mesh.mjs','parts.mjs'].some(s=>!fs.existsSync(f)||fs.statSync(new URL(s,import.meta.url)).mtimeMs>fs.statSync(f).mtimeMs);
if(late){const {casing,limbs,front,timber}=await import('./parts.mjs'),{LEAF,JOINTS}=await import('./mesh.mjs');fs.writeFileSync(f,v8.serialize({casing,limbs,front,timber,LEAF,JOINTS}))}
export const {casing,limbs,front,timber,LEAF,JOINTS}=v8.deserialize(fs.readFileSync(f));
