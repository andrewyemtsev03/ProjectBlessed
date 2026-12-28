// Stills of the planted Scythecrows through the game's own camera, 1920 x 1080: each of the five from where one walks up to it, and the moments of one turn, stayed for and rolled away from. Into shots/planted, or the folder given.
//   node planted-stills.mjs [folder] [--enemy crow]
import {page,begin} from './planted.mjs';import fs from 'node:fs';import {fileURLToPath as F} from 'node:url';
const a=process.argv.slice(2),i=a.indexOf('--enemy'),enemy=i<0?'serpent':a.splice(i,2)[1],out=a[0]||F(new URL('./shots/planted',import.meta.url));fs.mkdirSync(out,{recursive:true});
const x=await page(enemy,{size:'1920x1080'});try{await begin(x);
 const shoot=async n=>{await x.p.evaluate(async()=>{VISTA.frames(2);await VISTA.g.d.queue.onSubmittedWorkDone()});await x.p.screenshot({path:`${out}/${n}.jpg`,type:'jpeg',quality:90});process.emit('director:test-active');console.log(n)};
 if(enemy==='serpent')for(let k=0;k<5;k++){await x.p.evaluate(k=>{const c=T.P()[k];T.at(c,.5,3.2);T.run(1);VISTA.rig.cut=true;VISTA.frames(20)},k);await shoot('site-'+(k+1))}
 for(const [n,w,dodge,wait] of [['turn-stay','longsword',null,.60],['turn-roll','longsword',.2,.60],['charged-stay','cleave',null,.68],['charged-roll','cleave',.2,.68]]){await x.p.evaluate(([w,dodge,wait])=>{T.at(T.P()[0],.5,1.7);T.run(.2);VISTA.rig.cut=true;T.trial({weapon:w,a:.5,dodge,dir:0,hold:2,wait})},[w,dodge,wait]);await shoot((enemy==='crow'?'alone-':'')+n)}
}catch(e){console.log('FAIL',e.stack.slice(0,900))}finally{await x.end()}
