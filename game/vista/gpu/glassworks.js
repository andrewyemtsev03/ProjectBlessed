// What the abandoned glassworks (js/place-glassworks.js) have and no other place: three kilns that breathe (Kilns), rain through a roof that is gone (glassworks-rain.js), steam where the two meet (glassworks-steam.js), and glass one looks through (glassworks-glass.js).
// main.js loads this file for the glassworks alone and hands it to the world, as crypt.js for the crypt: prepare(g) before the first shader, then the world calls start, step and before, the renderer water.
// For the fight, world.own:  item(i,'whole' | 'broken' | 'gone') one vessel, rack, crate, bucket, with what stands on it; gives back the numbers of all that went    near(x,z,r) the numbers of what stands round a spot    surge(i,k) a kiln flares up    burning: how each kiln burns just now
import * as THREE from 'three';import {frame} from './frame.js';import {n3} from '../js/noise.js';import {LIVE} from '../js/place-glassworks.js';import {HOURS} from './look.js';import {Vessels} from './glassworks-glass.js';import {Rain} from './glassworks-rain.js';import {Steam} from './glassworks-steam.js';
export const FILES=['glassworks-kilns','glassworks-thru','glassworks-wax','glassworks-shaft','glassworks-flame','glassworks-glass','glassworks-rain','glassworks-steam'];
export const prepare=async g=>{g.alias={thru:'glassworks-thru','wax-none':'glassworks-wax','shaft-none':'glassworks-shaft'};await g.load(FILES)};
// The clock. The kilns burn at every hour; what changes is what looks in through the roof: moon behind torn cloud, nearly nothing in the deepest hour, grey rain by day.
//  h: [moonlight (by day the light of the clouds), how grey it is, light from the whole sky, haze, exposure, strength of the fire against it]
const DAY={.75:[.72,0,.80,.85,1,1.02],3:[.36,0,.45,.60,.98,1.06],5:[.62,.1,1.0,.9,1,1.02],6.4:[.95,.5,3.4,1.7,1,.96],7.6:[1.25,.8,8.5,2.6,.95,.90],9:[1.5,.9,12,3.1,.92,.86],15.4:[1.45,.88,10.5,3,.92,.86],17:[1.3,.6,6,2.3,.96,.92],19:[1.35,.2,2.2,1.5,1,.97],20.8:[1.12,.05,1.22,1.1,1,1],22.5:[1,0,1,1,1,1]},SAME={dens:1,snow:1,black:1,reach:1,soft:1};
const TABLE=HOURS.map(q=>{const [moon,grey,sky,fog,exp,fire]=DAY[q.h]||DAY[22.5];return{...SAME,h:q.h,name:q.name,dark:q.dark,moon,grey,sky,fog,exp,fire,soft:1+grey*3,black:1-.3*grey}});
class Kilns{
 constructor(w,place){this.w=w;this.p=place;const F=w.fires,g=this.g=w.g;/* three small fires of the kind the brazier has. They are not in the list of the others: they are drawn earlier, so that water and glass see them */
  this.sims=place.kilns.map((k,i)=>{const big=i===0,c=big?.052:.040,m=k.mouth,at=[m.fire[0]+m.direction[0]*.30,m.fire[1]-(big?.34:.30),m.fire[2]+m.direction[2]*.30],s=F.add({n:[40,40,40],cell:c,at,bed:big?.80:.60,high:big?.24:.18,burn:big?1.5:1.7,lift:big?5.2:4.4,swirl:2.4,seed:.21+i*.33,bright:1.0,look:false});F.sims.splice(F.sims.indexOf(s),1);s.dir=m.direction;return s});
  this.kd=g.draw('kiln fire',['glassworks-flame'],{targets:['rgba16float'],blend:'over',topology:'triangle-strip'});this.up=[0,0,0];this.k=[1,1,1];this.next=[7,11,16];
  /* sparks: before every mouth, out of the hole, out of what is left of the chimneys */const U=GPUBufferUsage.UNIFORM,none=g.storage('none',new Float32Array(48*4)),sp=(p,w,b,n)=>F.ps.push({A:g.buf('sparks',new Float32Array([...p,.8,0,1,0,0,w,b,0,0]),U),T:none,n});for(const k of place.kilns){const m=k.mouth,o=k.id==='kiln_far';sp([m.centre[0]+m.direction[0]*.22,m.sill+m.height*.55,m.centre[2]+m.direction[2]*.22],m.width*.6,11,o?34:20);sp([k.vent[0],k.vent[1]-.1,k.vent[2]],.6,12,o?46:22)}const h=place.kilns[2].hole;sp([h.position[0]-.2,h.position[1]+.15,h.position[2]+.3],1.1,14,54);
  w.haze=place.kilns.map((k,i)=>({pos:[k.mouth.centre[0],k.mouth.centre[1]-.4,k.mouth.centre[2]],height:i?1.7:2.5}))}
 warm(n=70){const g=this.g;for(let i=0;i<n;i++){frame.uTime.value=(i-n)*.016;g.F.set('uTime',frame.uTime.value);g.F.flush();const e=g.d.createCommandEncoder();this.sim(e,.016);g.d.queue.submit([e.finish()])}}
 sim(e,dt){for(const s of this.sims){s.write(Math.min(dt,.025));if(dt>0)s.step(e)}}
 // a kiln draws breath: slowly swelling and sinking, each in its own time; now and then the coals settle, and it flares
 step(dt,t){const F=this.w.hours.now.fire??1,W=this.w.wind;this.sims.forEach((s,i)=>{const T=[6.1,4.7,5.3][i],b=.5+.5*Math.sin(t*6.283/T+i*2.1+.7*Math.sin(t*.31+i));if((this.next[i]-=dt)<0){this.next[i]=9+17*Math.random();this.surge(i,.35+.35*Math.random(),true)}this.up[i]*=Math.exp(-dt*1.5);const k=this.k[i]=(.84+.26*b*b*(3-2*b)+.16*(n3(t*.8,i*7,2,3)-.5)+this.up[i])*1,l=this.w.lamps[i],d=s.dir,q=W.gust(d[0]*6,d[2]*6);l.up=k;s.k=.86+.22*(k-1)+.10*b;s.w.set(d[0]*(.34+.5*this.up[i])+(n3(t*.9,i,7,2)-.5)*.5+W.x*q*.2,0,d[2]*(.34+.5*this.up[i])+(n3(t*.8,i,2,2)-.5)*.5+W.z*q*.2);LIVE.fire.setComponent(i,l.live.value.w*F)});this.w.lamps.find(l=>l.name==='hole').up=this.k[2]}
 surge(i,k=.5,tell){this.up[i]=Math.min(1.1,this.up[i]+k);if(tell)this.w.weather.calls.push(['detail',Math.random()<.6?'settle':'tick',this.p.kilns[i].mouth.centre.slice()])}
 draw(p,tD){for(const s of this.sims){this.kd.use(p,{A:s.b,tT:s.t[0],tD});p.draw(14)}}
}
export class Glassworks{
 static weather(w){return new Rain(w,w.place)}
 constructor(world){this.w=world;const p=this.p=world.place;this.hours=TABLE;this.kilns=new Kilns(world,p);this.glass=new Vessels(world,p);this.steam=new Steam(world,p);world.lays.push(s=>this.glass.draw(s));this.flash=0;this.next=24;frame.uDraftV.value.set(0,0,1,.0066);frame.uFlake.value.set(...(p.weather.sky||[.0030,.0042,.0060]))}
 get soil(){return true}/* what the fight throws up is wet dirt, no snow (fight-fx.js) */
 get burning(){return this.kilns.k}
 start(){this.kilns.warm()}
 resize(w,h){this.back?.destroy();this.back=this.w.g.tex('behind the glass',w,h,'rgba16float')}
 item(i,state='gone'){const J=this.p.jars,j=J[i],out=[];if(!j)return out;const go=(k,s)=>{if(this.glass.state[k]===s)return;if(s==='broken'&&this.glass.state[k]==='whole')this.w.weather.calls.push(['shatter',/^carboy/.test(J[k].kind)?'carboy':/^bottle/.test(J[k].kind)?'bottle':/^rack|crate|bench/.test(J[k].kind)?'rack':'scatter',{pos:J[k].at.slice(),weight:Math.min(1.5,.5+J[k].height*.4)}]);this.glass.set(k,s);out.push(k)};go(i,j.glass||state!=='broken'?state:'gone');/* what stood on it does not hang in the air */J.forEach((q,k)=>{if(q.on===i)go(k,state==='whole'?'whole':'gone')});return out}
 near(x,z,r){return this.p.jars.map((j,i)=>i).filter(i=>this.glass.state[i]==='whole'&&Math.hypot(this.p.jars[i].at[0]-x,this.p.jars[i].at[2]-z)<r)}
 surge(i,k){this.kilns.surge(i,k)}
 step(dt,t){const c=frame.uMoonCol.value;if(dt>0){this.kilns.step(dt,t);/* far off there is lightning now and then: the night in the roof goes white, twice, and what follows is heard later the farther away it was */if((this.next-=dt)<0){this.next=38+60*Math.random();const far=.35+.65*Math.random();this.bolt={t:0,k:1.1-far*.6};this.later=1.2+far*4.5}const b=this.bolt;if(b){b.t+=dt;const p=x=>x<0?0:Math.exp(-x*9)*Math.min(1,x*60);this.flash=b.k*(p(b.t)*2.0+p(b.t-.16)*3.4+p(b.t-.34)*1.3);if(b.t>1.4){this.bolt=null;this.flash=0}}if(this.later!==undefined&&(this.later-=dt)<0){this.later=undefined;this.w.weather.calls.push(['detail','thunder',[-12+24*Math.random(),14,-26]])}}
  c.copy(this.w.hours.full||c).multiplyScalar(1+this.flash*(1.6-this.w.hours.now.grey));LIVE.night.copy(c);this.w.weather.step(dt,t);this.glass.step(dt,t);this.steam.step(dt,t)}
 before(e,dt){this.kilns.sim(e,dt)}
 tiles(){}
 get res(){return{}}
 // on the lit picture, before haze and film: the fire in the mouths and the steam. What stands behind the glass is kept as a picture of its own, for it bends what one sees through it
 water(e,t,room,tD){const g=this.w.g,s=g.pass(e,'kiln fire',[t.lit]);this.kilns.draw(s,tD);this.steam.draw(s,tD);s.end();e.copyTextureToTexture({texture:t.lit},{texture:this.back},[this.w.pipe.iw,this.w.pipe.ih]);return t.lit}
}
