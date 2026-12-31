// The Giant's Bone with one hand empty: that arm is a giant's all the same, and strikes with its bare fist. The blows are those of bone.mjs, body, feet and the other hand as they are there (so each goes on where the one before has left him: H S G T U); only the fist has a way of its own: nearer, down to the very ground, and quicker (QUICK), for there is no weight of iron in it.
// node bone-fist.mjs   writes game/vista/assets/hero/bone-fist.json (HERO_MODULES as in modules.mjs). hero.glb and hero.json know nothing of these clips.   HERO_DRAFT=<file> as well: what giant.mjs can measure
// The grip of a bare fist (A right, B left: where a weapon in it would point) lies across the forearm: up in a hook, back over his head and then forward and up in a pound
import fs from 'node:fs';import {fileURLToPath,pathToFileURL} from 'node:url';import {spawnSync} from 'node:child_process';
const QUICK=.85,g=(x,y,z)=>[x,y,z,1],b=(az,el)=>[az,el,0,1],UP=b(0,82);
// what one key of the old blow becomes: [its moment, what is other in it]
const other=(K,O)=>K.map(([t,k])=>[t,{...k,...(O[t]||{})}]),quick=K=>K.map(([t,k])=>[+(t*QUICK).toFixed(4),k]);
export const fists=B=>{const out={},
 make=(n,m,from,keys)=>{const q=v=>+(v*QUICK).toFixed(4);out[n]={...m,...Object.fromEntries(['len','wind','hit','cut','flow','again','late','home','free'].map(k=>[k,q(m[k])])),low:undefined,from:Object.fromEntries(Object.entries(from).map(([w,O])=>[w,[q(m.from[w][0]),quick(other(m.from[w][1],O))]])),keys:quick(other(m.keys,keys))}};
 // the left: up behind his shoulder and down before him, into the ground
 const LAID={LH:g(.46,.22,1.46),B:b(175,133)};
 make('bone_fist_smash_l',B.bone_smash_l,{H:{},S:{},G:{},U:{0:{B:b(180,98)},.22:{B:b(200,95)},.42:{B:b(190,88)}}},{
  .49:{LH:g(.80,2.34,.42),B:b(176,84)},.55:{LH:g(.66,1.62,1.32),B:b(175,112)},.60:{y:.57,r:[36,4,-2],LH:g(.46,.24,1.50),B:b(175,133)},.65:{LH:g(.46,.18,1.51),B:b(175,133)},.73:{LH:g(.48,.34,1.47),B:b(175,129)},.83:{LH:g(.46,.19,1.47),B:b(175,133)},.96:{y:.58,...LAID},
  1.09:{LH:g(.58,.40,1.32),B:b(182,131)},1.24:{LH:g(1.0,.92,1.05),B:b(195,128)},1.42:{LH:g(1.20,1.34,.60),B:b(235,125)}});
 // and out of the ground, round before him
 make('bone_fist_swing_l',B.bone_swing_l,{T:{0:{...LAID,B:b(-5,47)}}},{
  .22:{LH:g(1.24,.90,.80),B:b(0,64)},.44:{LH:g(1.16,1.10,-1.04),B:UP},.51:{LH:g(1.34,1.12,-.80),B:UP},.57:{LH:g(1.55,1.12,.05),B:UP},.62:{LH:g(1.22,1.13,1.12),B:UP},.66:{LH:g(.28,1.14,1.72),B:UP},.71:{LH:g(-.42,1.14,1.54),B:UP},.78:{LH:g(-.80,1.12,1.20),B:UP},.92:{B:UP},
  1.08:{B:b(-20,76)},1.34:{B:b(-10,70)},1.62:{B:b(28,66)}});
 // the right: round, breast-high
 make('bone_fist_sweep_r',B.bone_sweep_r,{H:{0:{A:b(-60,40)},.20:{A:b(-30,70)},.42:{A:UP}},G:{0:{RH:g(-.50,.22,1.48),A:b(6,46)},.20:{RH:g(-1.20,.84,1.0),A:b(0,65)},.41:{A:b(0,80)},.58:{A:UP}},T:{0:{A:b(-60,40)},.22:{A:b(-30,70)},.48:{A:UP}},U:{0:{A:b(-60,50)},.24:{A:b(0,78)},.45:{A:UP}}},{
  .49:{RH:g(-1.30,1.10,-.84),A:UP},.55:{RH:g(-1.56,1.11,-.02),A:UP},.60:{RH:g(-1.20,1.13,1.12),A:UP},.645:{RH:g(-.26,1.14,1.72),A:UP},.69:{RH:g(.44,1.14,1.52),A:UP},.75:{RH:g(.88,1.12,1.18),A:UP},.88:{A:UP},
  1.02:{A:b(0,78)},1.28:{A:b(10,72)},1.50:{A:b(0,68)},1.72:{A:b(-30,58)},1.94:{A:b(-55,44)},2.15:{A:b(-60,40)}});
 // and out of that up over his head and down
 const LAIN={RH:g(-.50,.22,1.48),A:b(186,134)};
 make('bone_fist_slam_r',B.bone_slam_r,{S:{0:{A:b(180,98)},.18:{A:b(176,80)},.36:{A:b(176,56)}}},{
  .50:{A:b(182,44)},.57:{RH:g(-.80,2.40,.46),A:b(184,74)},.63:{RH:g(-.70,1.64,1.38),A:b(186,108)},.685:{y:.57,RH:g(-.50,.24,1.54),A:b(186,134)},.73:{RH:g(-.50,.18,1.54),A:b(186,134)},.80:{RH:g(-.52,.34,1.50),A:b(186,130)},.90:{RH:g(-.50,.19,1.49),A:b(186,134)},1.04:LAIN,
  1.18:{RH:g(-.62,.40,1.34),A:b(182,131)},1.34:{RH:g(-1.04,.92,1.0),A:b(170,126)},1.52:{RH:g(-1.30,1.0,.42),A:b(140,130)},1.68:{A:b(125,138)},1.83:{A:b(121,139)},1.95:{A:b(120,140)}});
 for(const m of Object.values(out))delete m.low;return out};

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const F=fileURLToPath,to=F(new URL('../../../game/vista/assets/hero/bone-fist.json',import.meta.url)),draft=process.env.HERO_DRAFT||to+'.draft',r=spawnSync(process.execPath,[F(new URL('build.mjs',import.meta.url))],{env:{...process.env,HERO_FIST:'1',HERO_DRAFT:draft,HERO_DRAFT_OF:'^bone_fist_'},encoding:'utf8'});if(r.status){console.log(r.stdout.slice(-1500),r.stderr.slice(-3000));process.exit(1)}
 const D=JSON.parse(fs.readFileSync(draft,'utf8')),out={note:'made by tools/vista/hero/bone-fist.mjs: do not edit. rot: turns, four times 16 bit each, base64',names:null,clips:{}},keep=D.names.map((n,k)=>[n,k]).filter(([n])=>!/^(cape_|hand_|sword_|halo|belt)/.test(n));out.names=keep.map(k=>k[0]);
 for(const [n,{frames,fps,...I}] of Object.entries(D.clips)){if(!/^bone_fist_/.test(n))continue;const F=frames.length,a=new Int16Array(F*keep.length*4);keep.forEach(([,k],j)=>{let w=null;for(let i=0;i<F;i++){let q=frames[i][1].slice(k*4,k*4+4);if(w&&q[0]*w[0]+q[1]*w[1]+q[2]*w[2]+q[3]*w[3]<0)q=q.map(v=>-v);w=q;q.forEach((v,c)=>{a[(j*F+i)*4+c]=Math.round(v*32767)})}});out.clips[n]={...I,fps,F,hip:frames.flatMap(f=>f[0].map(v=>+v.toFixed(4))),rot:Buffer.from(a.buffer).toString('base64')}}
 fs.writeFileSync(to,JSON.stringify(out));if(draft!==process.env.HERO_DRAFT)fs.rmSync(draft);console.log(Object.entries(out.clips).map(([n,c])=>`${n} ${c.seconds.toFixed(2)} s, lands ${c.timing.hit}, next from ${c.timing.chain}`).join('\n'),(fs.statSync(to).size/1e6).toFixed(2)+' MB')}
