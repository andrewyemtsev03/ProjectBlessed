// node film.mjs [--takes a,b,c] [--cam game|near] [--strip 12] [--out dir] [--sheets dir]   Films her in the real Vista with the hero before her -> <take>.mp4 (60 pictures a second) and <take>.jpg, a sheet of moments with their times
// Without rules: this script plays her moves in the painted game's order; the hero walks where it says. Pillars wear and break by the painted game's own sums.
import {open} from './stage.mjs';import {fileURLToPath as P} from 'node:url';import fs from 'node:fs';import sharp from 'sharp';
const a=process.argv.slice(2),o={takes:'regard',cam:'game',strip:12,size:'1600x900',tier:'High',out:'A:/ProjectBlessed/tmp/greta/lady/s',sheets:'',at:'0,-5,0'};for(let i=0;i<a.length;i+=2)o[a[i].slice(2)]=a[i+1];o.sheets||=o.out;fs.mkdirSync(o.out,{recursive:true});let g;
// phase, where she stands, hero: [x, z, walks x, z a second] , pillars at, moves
const T={
 wake:{V:1,at:[0,-6],hero:[0,3.4,0,0],m:[['sleep',.8],['wake'],['stand',.6]]},
 regard:{V:1,at:[0,-5],hero:[-2.0,6.2,.55,0],pil:.15,m:[['seat',0,'seat'],['raise'],['blaze',0,{drift:true,dir:1}],['spent',1.6]]},
 weep:{V:1,at:[0,-5],hero:[-3,2.5,1.5,.2],m:[['weep'],['stand',1.6]]},
 turn:{V:1,at:[0,-3],hero:[1.2,.6,0,1.5],m:[['coil'],['turn'],['reel',0,{T:.95}]]},
 charge:{V:2,at:[-3,-6],hero:[2.5,3,-2.4,.2],m:[['aim'],['rush',0,'far'],['aim',0,{chained:true}],['rush',0,'far'],['brake',0,{T:.85}]]},
 crash:{V:1,at:[0,-6],hero:[0,7,0,0],pil:0,m:[['aim'],['rush',0,'far'],['stagger'],['stand',.4]]},
 break2:{V:1,at:[0,-3],hero:[.5,4.8,0,0],pil:.6,m:[['break'],['stand',.8]]},
 panes2:{V:2,at:[0,-5],hero:[-2,4,1.2,0],m:[['loosen'],['reel',0,{T:.7}],['stand',.7]]},
 glance:{V:2,at:[0,-5],hero:[1,3.5,0,0],pil:.9,m:[['glint',0,{dir:1}],['glance'],['reel',0,{T:.75}]]},
 release:{V:2,at:[0,-6],hero:[-2.5,6,.3,0],pil:.4,m:[['break'],['release'],['stand',4.6]]},
 waltz:{V:3,at:[-3,-5],hero:[3.5,4,-1.1,.4],m:[['waltz_wind'],['waltz',0,{chase:true}],['reel',0,{T:1.35}]]},
 panes3:{V:3,at:[2,-5],hero:[-2,4.5,.8,0],pil:.9,m:[['loosen'],['loosen'],['reel',0,{T:.7}],['stand',.7]]},
 sweep:{V:3,at:[-2,-6.5],hero:[3,5.5,-.35,0],pil:.3,m:[['walk',7,{to:true}]]},
 die:{V:3,at:[-1,-3],hero:[1,5.5,0,0],m:[['die']]}};
try{g=await open(o);const p=g.p;await p.addScriptTag({path:P(new URL('../node_modules/mp4-muxer/build/mp4-muxer.js',import.meta.url))});
 for(const name of o.takes==='all'?Object.keys(T):o.takes.split(',')){const t0=Date.now();
 const r=await p.evaluate(async([o,k,name])=>{const V=VISTA,H=V.world.subject,l=BW;window.EACH=null;H.drive=null;l.reset();for(const q of PILLARS)q.reset();put(k.at[0],k.at[1],0);l.setPhase(k.V);l.brk=l.brk0;H.put(k.hero[0],k.hero[1],Math.PI);if(k.pil!==undefined)[0,1,2].forEach(i=>{const a=k.pil+i*2.0944;pillar(i,Math.sin(a)*5.3,Math.cos(a)*5.3)});l.play(k.m[0][0]==='sleep'?'sleep':'stand');
  if(o.cam==='near')cam([7.5,3.6,5.5],[0,2,-2],44);else{const u=.84,d=24;cam([0,Math.sin(u)*d+1.2,Math.cos(u)*d+.2],[0,1.9,-.4],37)}
  const ev=[];let t=-1;l.fns.length=0;l.onEvent(e=>{if(t>=0&&!/^(ends|step|beat)$/.test(e.name))ev.push([+t.toFixed(2),e.name+(e.n!==undefined?' '+e.n:'')]);if(e.name==='crashes')e.pillar.break(e.dir,3.4);if(e.name==='glass_bursts')for(const q of PILLARS)q.sinkAway()});
  const D={x:0,z:0,yaw:Math.PI};let i=-1,left=0;const far=()=>{const P=l.root.position,x=H.p.x-P.x,z=H.p.z-P.z;return{dist:Math.min(16,Math.hypot(x,z)+4.5)}};const next=()=>{i++;if(i>=k.m.length)return;const [n,T,x]=k.m[i],d=l.play(n,x==='far'?far():x==='seat'?{to:[-3.65,-8.85]}:x||{});left=T||d};
  let hurt=0;window.EACH=dt=>{if(t<0)return;left-=dt;if(l.name==='stagger'&&k.m[i][0]==='rush')while(k.m[i+1]?.[0]!=='stagger'&&i<k.m.length)i++;if(l.name==='stagger'&&k.m[i][0]!=='stagger'){i++;left=l.T}if(!k.m[i]?.[1]&&!l.loop?l.ended:left<=1e-6)next();D.x=k.hero[2];D.z=k.hero[3];const P=l.root.position;D.yaw=D.x||D.z?Math.atan2(D.x,D.z):Math.atan2(P.x-H.p.x,P.z-H.p.z);H.drive=D;const hot=l.gaze.strength>.05,s=l.behind(H.p.x,H.p.z);if(hot&&l.inGaze(H.p.x,H.p.z))hurt+=dt;for(const q of PILLARS){q.heat+=((hot?(q===s?1:.55):0)-q.heat)*Math.min(1,dt*(hot?5:1.1));if(hot&&q.state==='up')q.wear+=dt/6.2*(q===s?1:.3)*(l.phase===3?.45:1)}};
  await run(70);const c=V.r.domElement,{Muxer,ArrayBufferTarget}=Mp4Muxer,m=new Muxer({target:new ArrayBufferTarget(),video:{codec:'avc',width:c.width,height:c.height},fastStart:'in-memory'});let dead='';const q=new VideoEncoder({output:(k,x)=>m.addVideoChunk(k,x),error:e=>dead=e.message});q.configure({codec:'avc1.64002a',width:c.width,height:c.height,bitrate:3.5e6,framerate:60,latencyMode:'quality'});
  const secs=k.m.reduce((s,[n,T,x])=>s+(T||x?.T||(n==='rush'?.75:n==='seat'?1.6:l.info.clips[n].duration)),0),n=Math.round(secs*60),pics=[];t=0;next();for(let f=0;f<n;f++){V.frames(1,1/60);t=(f+1)/60;const z=new VideoFrame(c,{timestamp:Math.round(f/60*1e6),duration:16667});q.encode(z,{keyFrame:f%120===0});z.close();if(Math.floor(f*o.strip/n)>=pics.length)pics.push([t.toFixed(2)+' '+l.name,c.toDataURL('image/jpeg',.92)]);while(q.encodeQueueSize>6){if(dead)throw Error(dead);await new Promise(r=>setTimeout(r,2))}if(f%8===7)await new Promise(r=>setTimeout(r))}
  await q.flush();m.finalize();const b=new Uint8Array(m.target.buffer);let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));return{v:btoa(s),pics,ev,cost:window.COST,hurt}},[{...o,strip:+o.strip},T[name],name]);
 fs.writeFileSync(`${o.out}/${name}.mp4`,Buffer.from(r.v,'base64'));const S=640,Y=360,im=await Promise.all(r.pics.map(async([t,s],i)=>({input:await sharp(Buffer.from(s.split(',')[1],'base64')).resize(S,Y).composite([{input:Buffer.from(`<svg width="240" height="30"><text x="8" y="21" font-size="17" font-family="Consolas" fill="#e8d9b0">${t}</text></svg>`),left:0,top:0}]).toBuffer(),left:i%3*S,top:(i/3|0)*Y})));
 await sharp({create:{width:S*3,height:Math.ceil(im.length/3)*Y,channels:3,background:'#000'}}).composite(im).jpeg({quality:66}).toFile(`${o.sheets}/${name}.jpg`);console.log(name,((Date.now()-t0)/1000).toFixed(0)+' s',JSON.stringify(r.ev),'cpu ms',r.cost?.toFixed(2),'in her light',r.hurt.toFixed(2),'s, errors',g.errors.length)}}catch(e){console.log('FAIL',e.stack);process.exitCode=1}finally{await g?.close()}
