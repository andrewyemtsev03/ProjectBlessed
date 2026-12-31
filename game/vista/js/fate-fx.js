// FATE, as one sees it on the WebGPU version. FateFx is the Cinder Maw's own machine (maw-fx.js: the same fan, the same moments, the same calls) with another character: no fire but a rolling body of spun mother-of-pearl, threads out of it and splinters, which stop, hang, and fall. Its colours: maw-fx.js, FATE. js/scattergun-fx.js makes one beside the Chaos one.
//   const fx=await FateFx.load(world)                             shot, lick, breath, tear, bit, step, clear: as in maw-fx.js. Nothing of it stays on the ground
//   fx.sever({x,y,z,h,cut,whole,at})                              fate takes him (fate-execute.js): a thread comes down into him, stands, and is cut `cut` seconds later. y: the ground under him, h: how tall. whole false: only the mark on a boss, at: how high up the cut goes, a part of h
//   fx.dust({x,y,z,h},k)                                          what is left hanging where he stood
// At rest nothing is written and nothing is drawn.
import {MawFx,FATE,fateColours} from './maw-fx.js';
const R=Math.random,pn=()=>R()*2-1,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),H='rgba16float',MANY=16,SKEIN=26,TURNS=26*6,LINES=44*6*5,/* so far, as a part of its speed, a splinter flies before it stops */STOPS=.30*7;
export class FateFx extends MawFx{
 static KIND={el:'Fate',files:['fate-pearl','fate-blast','fate-spark','fate-skein','fate-shine','serpent-fire','fate-thread','fate-ring'],colours:fateColours,blast:['fate-pearl','fate-blast'],spark:['fate-pearl','fate-spark'],marks:false};
 make(){super.make();const g=this.g,o={targets:[H],blend:'over'};this.ex=new Float32Array(MANY*12);this.EX=g.storage('fate threads',this.ex);this.ei=0;this.over_=-1;this.now_=g.buf('fate now',16,GPUBufferUsage.UNIFORM);this.dL=g.draw('fate thread',['fate-pearl','fate-thread'],{...o,vs:'vsLine',fs:'fsLine'});this.dC=g.draw('fate cut',['fate-pearl','fate-thread'],{...o,vs:'vsCut',fs:'fsCut'});this.dR=g.draw('fate ring',['fate-pearl','fate-ring'],{targets:[H],blend:'add',cull:'front'});
  this.FB=[0,1,2].map(i=>g.buf('fate shot '+i,112,GPUBufferUsage.UNIFORM));this.on=[];this.dF=g.draw('fate skein',['fate-pearl','fate-skein'],o);this.dG=g.draw('fate shine',['fate-pearl','fate-shine'],{targets:[H],blend:'mul',cull:'front'});this.w.shine.push((p,tD)=>{this.skein(p,tD);this.threads(p,tD)});this.w.lays.push(p=>{this.shine(p);this.rings(p)})}
 shot(o){/* its point is sharp, so it is to be in the bore and not before it */const B=.24;o={...o,muzzle:[o.muzzle[0]-Math.sin(o.face)*B,o.muzzle[1],o.muzzle[2]-Math.cos(o.face)*B]};super.shot(o);this.till=this.hot=-1;/* fine dust hangs in all of the fan and comes down */const {muzzle:m,face,half,range,far}=o;for(let i=0;i<70;i++){const a=face+pn()*half,r=.8+Math.sqrt(R())*(Math.min(far,range*.85)-.8);this.put(m[0]+Math.sin(a)*r,m[1]+pn()*.10*r+.15,m[2]+Math.cos(a)*r,pn()*.5,.2+R()*.5,pn()*.5,.45+R()*.6,.020+R()*.022,.8,-(.02+R()*.16))}}
 // one thing that flies. shut below nought: a splinter, that falls so many seconds after it was torn out
 put(...a){super.bit(...a)}
 splinter(x,y,z,vx,vy,vz,T,s,hot){const k=STOPS;this.put(x,y,z,vx*k,vy*k*.8,vz*k,.34+Math.min(T,1)*.55,cl(s*9,.026,.085)*(.7+R()*.6),hot,-(.10+R()*.12))}
 bit(x,y,z,vx,vy,vz,T,s,hot=.8,shut=.016){/* what would lie there and glow comes to nothing: fate leaves nothing on the ground */if(!vx&&!vy&&!vz){if(R()<.30)this.put(x,y+.15+R()*.9,z,pn()*.2,.1,pn()*.2,.5+R()*.45,.018+R()*.022,hot,-R()*.12);return}
  if(R()<.55)this.splinter(x,y,z,vx,vy,vz,T,s,hot);else this.put(x,y,z,vx,vy*.6,vz,Math.min(T,.55)*.8,s*.55,hot,shut)}
 // a spray: hard straight threads, and splinters among them
 tear(p,d,o){super.tear.call({bit:(...a)=>R()<.30?this.splinter(...a):this.put(...a)},p,d,{...o,thick:o.thick*.62,speed:o.speed*1.15,life:o.life*.8,shut:o.shut?o.shut*1.7:.030})}
 clear(){super.clear();this.ex?.fill(0);this.over_=-1}
 sever({x,y,z,h,cut,whole=true,at=.60}){const a=(R()<.5?1:-1)*(.16+R()*.20),i=this.ei*12;this.ei=(this.ei+1)%MANY;this.ex.set([x,y,z,this.now,h,cut,R()*30,whole?1:.55,Math.sin(a),Math.cos(a),at,this.day],i);this.over_=Math.max(this.over_,this.now+cut+.6);this.newly=true;return{clear:()=>{this.ex[i+4]=0;this.newly=true}}}
 dust({x,y,z,h},k=1){this.low=y;for(let i=0;i<75*k;i++){const a=R()*6.283,v=(.3+R()*R()*2.6)*k,q=y+(.15+R()*.95)*h;this.put(x+Math.sin(a)*.14,q,z+Math.cos(a)*.14,Math.sin(a)*v*2,(.2+R()*1.3)*k,Math.cos(a)*v*2,.45+R()*.5,.026+R()*R()*.062,1,-(.04+R()*.16))}for(let i=0;i<26*k;i++){const a=R()*6.283,v=3+R()*6;this.put(x,y+h*.6,z,Math.sin(a)*v,pn()*1.6,Math.cos(a)*v,.10+R()*.16,.0035+R()*.003,1.1,.030)}}
 said(){if(this.newly){this.newly=false;this.g.d.queue.writeBuffer(this.EX,0,this.ex)}this.g.d.queue.writeBuffer(this.now_,0,new Float32Array([this.now,0,this.day,0]))}
 // the light of a shot on what stands round it, and then its threads, on every pixel
 shine(p){this.on.length=0;if(!this.all.length||!this.dG.p)return;let i=0;for(const s of this.all)if(!s.arm&&s.t<.55&&i<this.FB.length&&this.fill(s)){const A=this.FB[i++];this.g.d.queue.writeBuffer(A,0,this.f);if(s.t<.32)this.on.push(A);this.dG.use(p,{A,CH:this.CH,tD:this.w.pipe.gD});p.draw(36)}}
 skein(p,tD){if(!this.on.length||!this.dF.p)return;for(const A of this.on){this.dF.use(p,{A,CH:this.CH,tD});p.draw(TURNS,SKEIN)}}
 threads(p,tD){if(!(this.now<this.over_)||!this.dL.p||!this.dC.p)return;this.said();const B={S:this.EX,A:this.now_,CH:this.CH,tD};this.dL.use(p,B);p.draw(LINES,MANY);this.dC.use(p,B);p.draw(6,MANY*2)}
 rings(p){if(!(this.now<this.over_)||!this.dR.p)return;this.said();this.dR.use(p,{S:this.EX,A:this.now_,CH:this.CH,tD:this.w.pipe.gD});p.draw(36,MANY)}
 get light(){return FATE.light}
}
