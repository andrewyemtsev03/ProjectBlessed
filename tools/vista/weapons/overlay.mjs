// OVERLAY=<folder like game/vista>: whatever stands there is served in the place of the game's own file, to try this copy together with somebody else's before they are one. Without it nothing happens
import fs from 'node:fs';
const T={js:'text/javascript',json:'application/json',wgsl:'text/plain',glb:'model/gltf-binary'};
export const overlay=async p=>{const D=process.env.OVERLAY;if(!D)return;await p.route('**/vista/**',r=>{const n=decodeURIComponent(new URL(r.request().url()).pathname).split('/vista/')[1],f=D+'/'+n;if(n&&!n.includes('..')&&fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({body:fs.readFileSync(f),contentType:T[n.split('.').pop()]||'application/octet-stream'});return r.fallback()})};
