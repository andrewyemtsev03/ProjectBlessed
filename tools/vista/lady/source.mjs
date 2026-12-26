// Reads the painted game's Lady and her pillars straight out of git (the branch is neither checked out nor changed) and unpacks them. Lengths are metres, her feet at zero, she faces +Z.
import fs from 'node:fs';import {execFileSync} from 'node:child_process';import {fileURLToPath as F} from 'node:url';
export const ROOT=F(new URL('../../../',import.meta.url)).replaceAll('\\','/'),RAW=ROOT+'tools/vista/raw/lady/',OUT=ROOT+'game/vista/assets/lady/',REF='origin/feature/bosses-lady-polish';
export const take=p=>{const f=RAW+'painted/'+p;if(!fs.existsSync(f)){fs.mkdirSync(f.replace(/[^/]+$/,''),{recursive:true});fs.writeFileSync(f,execFileSync('git',['show',REF+':'+p],{cwd:ROOT,maxBuffer:1<<28}))}return f};
const T={'<f4':Float32Array,'<u2':Uint16Array,'|u1':Uint8Array,'|i1':Int8Array},open=n=>{const b=fs.readFileSync(take(`game/lady/${n}.bin`)),A=b.buffer.slice(b.byteOffset,b.byteOffset+b.length),j=JSON.parse(fs.readFileSync(take(`game/lady/${n}.json`)));return[j,([o,c,,t])=>new T[t](A,o,c)]};
const [J,g]=open('lady'),p=J.parts;
// P place, N normal, U uv, J bones, W weights, C (how far down the skirt 0..1, head 1 / fingers on it .5 / body 0), I triangles
export const sculpt={P:g(p.position),N:g(p.normal),U:g(p.uv),W:g(p.skinWeight),J:g(p.skinIndex),C:g(p.aCl),I:Uint32Array.from(g(p.index))};
export const bones=J.bones.map(([n,parent,x,y,z])=>({n,parent,p:[x,y,z]}));
export const colour=take('game/lady/c.webp'),relief=take('game/lady/n.webp');
const [K,h]=open('pillar');
// S (open sky, flower, distance to a crack, broken face), at: where the piece stood
export const stones=K.parts.map(q=>({at:q.at,P:h(q.position),S:h(q.aS),N:Float32Array.from(h(q.normal),x=>x/127),I:Uint32Array.from(h(q.index))})),seeds=K.seeds,PH=K.h;
