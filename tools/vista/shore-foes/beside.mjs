// Two films of the same scene side by side, before and after, one scene after the other. No browser: ffmpeg.   FFMPEG=<its .exe> node beside.mjs out.mp4 "words|before.mp4|after.mp4|from|to" ... [--crf 20]
import {spawnSync} from 'node:child_process';
const a=process.argv.slice(2),L=[];let out='',crf=20;for(let i=0;i<a.length;i++)if(a[i]==='--crf')crf=a[++i];else if(!out)out=a[i];else{const [w,b,c,f,t]=a[i].split('|');L.push({w,b,c,f:+f,t:+t})}
const text=(s,x,y,n)=>`drawtext=fontfile='C\\:/Windows/Fonts/segoeui.ttf':text='${s.replace(/[':,\\]/g,' ')}':fontcolor=white:fontsize=${n}:borderw=2:bordercolor=black@.7:x=${x}:y=${y}`,F=[],I=[];
L.forEach((q,i)=>{for(const [k,f,s] of [[0,q.b,'before'],[1,q.c,'now']]){I.push('-i',f);F.push(`[${i*2+k}:v]trim=${q.f}:${q.t},setpts=PTS-STARTPTS,${text(s,18,14,28)}${k?'':','+text(q.w,18,'h-44',24)}[v${i}${k}]`)}F.push(`[v${i}0][v${i}1]hstack[h${i}]`)});
F.push(L.map((_,i)=>`[h${i}]`).join('')+`concat=n=${L.length}:v=1[o]`);
const r=spawnSync(process.env.FFMPEG||'ffmpeg',['-y','-hide_banner','-loglevel','error',...I,'-filter_complex',F.join(';'),'-map','[o]','-c:v','libx264','-preset','medium','-crf',String(crf),'-pix_fmt','yuv420p','-movflags','+faststart',out],{encoding:'utf8',windowsHide:true});if(r.status)console.log(r.stderr||r.error);else console.log(out);process.exitCode=r.status?1:0;
