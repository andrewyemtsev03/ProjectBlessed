/* THE RIM OF THE GORGE under the town, for the ground of the country (soil.js), for where he may go and for the eye (gpu/wild/town.js). No three in here: the workers ask it too. The numbers: town-rim.js, made by tools/vista/world/town.mjs. Metres of the plan, whose nought is the middle of the lift
   The country has no gorge of its own any more: it ends LIP metres before the rock begins, and straight down behind the town's own walls. From the rock to there a skin of the country's own ground lies on the corners of the rim (gpu/wild/town.js), and from SKIN on the squares carry it, at the same height, and run out into the plan's land */
import {RIM} from './town-rim.js';
export const NOUGHT=56,/* between the two there is always a whole cell of the land's net (two and a half metres; the edge is ragged, so seven between them), or the squares would bend down behind the skin already */LIP=5.2,SKIN=12.6,FLOOR=5;const DEG=180/Math.PI,{n,b0,off,top,y,keep}=RIM,wrap=a=>((a%360)+540)%360-180,ease=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
const u_=(x,z)=>((Math.atan2(x,-z)*DEG-b0+720)%360)/360*n;
// metres beyond the edge of the rock; below nought over the gorge
export const edge=(x,z)=>{const u=u_(x,z),i=Math.floor(u),f=u-i;return Math.hypot(x,z)-top[i%n]*(1-f)-top[(i+1)%n]*f};
// how high the rim lies there, d metres beyond the edge
export const rimY=(x,z,d=edge(x,z))=>{const u=u_(x,z),i=Math.floor(u),f=u-i;let j=0;while(j<off.length-2&&d>off[j+1])j++;const t=Math.min(1,Math.max(0,(d-off[j])/(off[j+1]-off[j]))),a=i%n,b=(i+1)%n,Y=y[j],Z=y[j+1];return(Y[a]*(1-f)+Y[b]*f)*(1-t)+(Z[a]*(1-f)+Z[b]*f)*t+road(x,z)};
/* before the Shore Gate the ground comes up to the slabs of the gate, as wide as they are */const S=[Math.sin(222/DEG),-Math.cos(222/DEG)],road=(x,z)=>{const t=x*S[0]+z*S[1];if(t<98||t>150)return 0;const s=Math.abs(z*S[0]-x*S[1]);return .09*ease((8-s)/2.6)*ease((150-t)/30)};
// how much of the ground there is the town's own: 1 before a gate that has one
export const kept=(x,z)=>{const b=Math.atan2(x,-z)*DEG;let k=0;for(const q of keep)k=Math.max(k,ease((13.2-Math.abs(wrap(b-q)))/1.4));return k};
// the country's height there, h: what the plan has
export const brim=(x,z,h)=>{const r=x*x+z*z;if(r>32400)return h;const d=edge(x,z);if(d>76)return h;if(d<LIP)return FLOOR;const k=kept(x,z),y=rimY(x,z,d)-Math.max(.30*ease((SKIN-d)/3),.35*k*ease((45-d)/4)),a=16+30*k;return y+(h-y)*ease((d-a)/(44-14*k))};
