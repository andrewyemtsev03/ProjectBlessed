// OVER THE BRINK: what his body does as he falls into the deep. When and where he falls, how fast, and what follows (he dies, it grows dark, he stands where he may begin again) is fight.js: leaves, plunge, rise. Nothing of that is changed here.
//   Four clips, assets/hero/fall.json (tools/vista/hero/moves/fall-keys.mjs, make.mjs --fall): fall and fall_back for whatever he has in either hand, fall_two and fall_back_two for one hilt in both. His own roll carries him over with his face ahead, whoever strikes him throws him over with his back ahead
//   F.falls() picks one as he goes over: puts its name into F.H.fall and says how many seconds it is long. Where the clips are missing he staggers down as before
import {learn} from './hero-moves.js';
const TORN=9/* metres a second: so much air comes up under his cloak before he falls fast enough to make his own */,OPENS=.12,FAST=.75;
export async function falls(F){const hero=F.hero;if(!hero.film||!hero.track)return null;const json=await fetch(new URL('../assets/hero/fall.json',import.meta.url)).then(r=>r.json());learn(hero,json);
 for(const [n,c] of Object.entries(json.clips)){const two=c.hand==='both';/* all of him is the clip's, and nothing in it strikes or steps */Object.assign(hero.data.clips[n],{whole:true,torch:0,fade:c.fade,raise:undefined,flare:undefined,surge:undefined,hand:two?'both':'r',events:[]});if(two)hero.track(n)}
 F.falls=()=>{const [x,z]=F.vel,n='fall'+(x*Math.sin(F.face)+z*Math.cos(F.face)<-.2?'_back':'')+(hero.both?'_two':'');F.H.fall=n;return json.clips[n].len};
 /* his cloak goes up as soon as he goes down */const body=hero.body0;hero.body0=function(...a){const C=hero.cape,dt=a[0];if(F.state==='plunge'){if(hero.act&&/^fall/.test(hero.act.name))/* the last of it stays until it is dark */hero.act.hold=true;
   const up=TORN*Math.min(1,F.st/OPENS)*Math.max(0,1-F.st/FAST);if(up>0&&C?.on&&C.v3&&dt>0){const {v3,C:cols,R:rows,pin}=C,k=Math.min(dt,.033)*6*up;for(let r=pin;r<rows;r++)for(let c=0;c<cols;c++){const o=(r*cols+c)*3;v3[o+1]+=k*(r/(rows-1))*(1+.3*Math.sin(F.st*37+c*1.7+r*.8))}}}
  return body.apply(this,a)};
 /* where he begins again he stands, in the first picture: nothing of the fall runs on into it */const rs=F.reset.bind(F);F.reset=s=>{const fell=F.state==='plunge';rs(s);if(fell){hero.act=hero.out=null}};
 return F.falls}
