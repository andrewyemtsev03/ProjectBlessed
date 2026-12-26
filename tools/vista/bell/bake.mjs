// node bake.mjs   Plays every clip through the browser's own module, live bell, clapper and mallet arm included, and writes down all bones -> raw/bell/live.json
// So the file for Unreal (and any viewer) shows the same blows on the same spot as the browser does.
import fs from 'node:fs';import {spawn,gltf} from './run.mjs';import {ROOT} from './source.mjs';void gltf;
const out={};for(const name of ['idle','sleep','walk','wake','toll','triple_toll','reel','stagger','hit','die','teeter','fall']){const b=await spawn(),c=b.data[name],n=Math.max(...c.T.map(t=>t.F)),dt=c.duration/(n-1);
 // what comes before: a loop turns until the bell has found its beat, the others start out of standing (waking: out of sleep)
 const round=c.loop&&!c.from;b.play(round?name:name==='wake'?'sleep':'idle',{fade:0});const pre=round?Math.round(12/c.duration)*(n-1):Math.round(3/dt);for(let i=0;i<pre;i++)b.update(dt,{});b.play(name,{fade:0,loop:c.loop});b.update(1e-5,{});
 const q={},t={},snap=()=>{for(const j of b.J){(q[j.name]??=[]).push(...j.quaternion.toArray().map(x=>+x.toFixed(6)));(t[j.name]??=[]).push(...j.position.toArray().map(x=>+x.toFixed(5)))}};snap();for(let k=1;k<n;k++){b.update(dt,{});snap()}
 if(round)for(const o of [q,t])for(const a of Object.values(o)){const s=a.length/n;const m=12;const d=a.slice(0,s).map((x,e)=>x-a[(n-1)*s+e]);const flip=s===4&&d.reduce((p,x)=>p+x*x,0)>2;if(!flip)for(let k=n-1-m;k<n;k++){const u=(k-(n-1-m))/m,w=u*u*(3-2*u);for(let e=0;e<s;e++)a[k*s+e]+=d[e]*w}}
 // the bell swings freely through the fall: over its last half second it is led back to where it was when the round began
 else if(c.from)for(const o of [q,t])for(const a of Object.values(o)){const s=a.length/n,m=30,k0=Math.round(c.from/dt),A=a.slice(k0*s,k0*s+s),Z=a.slice((n-1)*s),g=s===4&&A.reduce((p,x,e)=>p+x*Z[e],0)<0?-1:1;for(let k=n-1-m;k<n;k++){const u=(k-(n-1-m))/m,w=u*u*(3-2*u);for(let e=0;e<s;e++)a[k*s+e]+=(g*A[e]-Z[e])*w;if(s===4){const h=Math.hypot(...a.slice(k*s,k*s+4));for(let e=0;e<4;e++)a[k*s+e]/=h}}}
 out[name]={q,t};console.log(name.padEnd(12),n,'frames, bell',b.th.toFixed(2),b.met!==undefined?'last blow '+(b.met*1000).toFixed(2)+' mm':'')}
fs.writeFileSync(ROOT+'tools/vista/raw/bell/live.json',JSON.stringify(out));
