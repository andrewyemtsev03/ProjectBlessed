// What it costs that no head goes through a neighbour (roam-stalker.js: clears): five bodies close together, its own words lifted out of the file and run in Node, ms a picture.   node cost3.mjs
import fs from 'node:fs';
const s=fs.readFileSync(new URL('../../../../game/vista/js/roam-stalker.js',import.meta.url),'utf8').replace(/\r/g,''),a=s.indexOf(' clears(L,dt){'),e=s.indexOf('\n step(dt,raw,beasts)',a),line=s.match(/^const LINE=.*$/m)[0];
const C=new Function(`${line}\nconst cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));return{${s.slice(a,e)}}`)(),N=['Head','Neck2','Neck','Spine3','Spine1','Hips','Tail2','Tail4','Tail6'],Z=[2.5,2.2,1.9,1.4,.5,-.3,-1.3,-2.2,-3];
const L=Array.from({length:5},(_,i)=>{const yaw=i*1.3,x=Math.sin(i*1.25)*2.2,z=Math.cos(i*1.25)*2.2,bones={};N.forEach((n,k)=>{const m=Array(16).fill(0);m[12]=x+Math.sin(yaw)*Z[k];m[13]=.5;m[14]=z+Math.cos(yaw)*Z[k];bones[n]={matrixWorld:{elements:m}}});let got=0;return{x,z,lives:true,caught:0,b:{yaw,r:{bones,pose:{avoids(y,p){got+=y+p}}}}}});
for(let r=0;r<6;r++){const n=40000,t=performance.now();for(let i=0;i<n;i++)C.clears(L,1/60);console.log(((performance.now()-t)/n).toFixed(4),'ms a picture')}
