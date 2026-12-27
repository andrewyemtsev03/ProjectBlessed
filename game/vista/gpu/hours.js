// The look follows the clock. look.js says how it is at certain hours (HOURS); in between everything runs over smoothly, through midnight as well: no step, no corner, nothing overshoots.
// Written once a frame into the same numbers every shader reads anyway: it costs the card nothing. The moon wanders with the hour; its shadow map is drawn anew when it has gone a tenth of a degree, about once in two seconds.
import * as THREE from 'three';import {frame} from './frame.js';import {HOURS,MOON} from './look.js';import {Clock} from './clock.js';
const K=Object.keys(HOURS[0]).filter(k=>typeof HOURS[0][k]==='number'&&k!=='h'),flat=new Set(['moon','grey','dark']),up=(k,v)=>flat.has(k)?v:Math.log(v),down=(k,v)=>flat.has(k)?v:Math.exp(v),R=Math.PI/180;
// one curve through all hours, round the clock (Fritsch and Carlson: smooth, and never beyond its points)
const curve=k=>{const n=HOURS.length,x=HOURS.map(q=>q.h),y=HOURS.map(q=>up(k,q[k])),h=x.map((a,i)=>(x[(i+1)%n]-a+24)%24),s=h.map((a,i)=>(y[(i+1)%n]-y[i])/a),m=s.map((b,i)=>{const j=(i+n-1)%n,a=s[j];if(a*b<=0)return 0;const p=2*h[i]+h[j],q=h[i]+2*h[j];return(p+q)/(p/a+q/b)});
 return t=>{let i=n-1;while(i>0&&x[i]>t)i--;if(t<x[0])i=n-1;const H=h[i],u=((t-x[i]+24)%24)/H,j=(i+1)%n,u2=u*u,u3=u2*u;return down(k,(2*u3-3*u2+1)*y[i]+(u3-2*u2+u)*H*m[i]+(3*u2-2*u3)*y[j]+(u3-u2)*H*m[j])}};
export class Hours{
 constructor(world){this.w=world;this.curves=K.map(k=>[k,curve(k)]);this.now={};this.dir=new THREE.Vector3();const F=frame,L=world.place.look;/* what look.js wants at the approved hour; all else is so many times as much */this.b={exp:L.exp,black:L.black,moon:F.uMoonCol.value.clone(),shaft:F.uShaft.value.z,dens:F.uFog.value.x,veil:F.uVeil.value.x,sheet:F.uSheet.value,soft:F.uMoonSoft.value,air:F.uAir.value,cl:[F.uSkyA,F.uSkyZ,F.uSkyH,F.uFlake,F.uFogC,F.uFogF,F.uFogM,F.uBankC,F.uBankD].map(u=>[u.value,u.value.clone()])};this.b.dir=F.uMoonDir.value.clone()}
 at(h){const o={};for(const [k,f] of this.curves)o[k]=f(h);return o}
 // where the moon stands. By day it is nowhere to be seen, and goes back
 moon(h){const [a,z]=MOON.hours,T=Clock.wrap(z-a),t=Clock.wrap(h-a),u=t<=T?t/T:(t-T)/(24-T)<.5?1:0,u0=Clock.wrap(MOON.approved-a)/T,d=this.b.dir,s=x=>Math.sin(Math.PI*x),az=Math.atan2(d.x,d.z)+(u-u0)*MOON.sweep*R,el=MOON.low*R+(Math.asin(d.y)-MOON.low*R)*s(u)/s(u0);return this.dir.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el))}
 // once a frame, after the clock. Gives back whether the moon has moved on so far that its shadows have to be drawn anew
 step(){const c=this.w.clock,h=c.hours;if(h===this.h)return false;this.h=h;const F=frame,b=this.b,L=this.w.place.look,o=this.now;for(const [k,f] of this.curves)o[k]=f(h);
  L.exp=b.exp*o.exp;L.black=b.black*o.black;F.uMoonCol.value.copy(b.moon).multiplyScalar(o.moon<.004?0:o.moon);F.uShaft.value.z=b.shaft*Math.min(o.moon,1.4);F.uMoonSoft.value=b.soft*o.soft;F.uFog.value.x=b.dens*o.dens;F.uVeil.value.x=b.veil*o.snow;F.uSheet.value=b.sheet*o.snow;F.uAir.value=b.air*o.reach;F.uHour.value.set(2.2*Math.min(1,o.moon*2.5),Math.min(1,Math.pow(o.sky,-.42)),0,0);
  b.cl.forEach(([v,v0],i)=>{const k=i<3?o.sky:i===3?Math.pow(o.sky,.62):o.fog,g=v0.x*.2126+v0.y*.7152+v0.z*.0722;v.set(v0.x+(g*1.0-v0.x)*o.grey,v0.y+(g*1.02-v0.y)*o.grey,v0.z+(g*1.10-v0.z)*o.grey).multiplyScalar(k)});
  c.name=(HOURS.filter(q=>q.h<=h+1e-6).pop()||HOURS[HOURS.length-1]).name;c.dark=o.dark;
  const m=this.moon(h);if(this.drawn&&(o.moon<.01||m.dot(F.uMoonDir.value)>Math.cos(MOON.step*R)))return false;F.uMoonDir.value.copy(m);this.drawn=true;return true}
}
