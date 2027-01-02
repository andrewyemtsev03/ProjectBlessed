/* THE DROWNED STEPS ARE HEARD with the voice of the Lost Shore (js/shore-place-snd.js). Here stands what this place knows better: its sea lies in the east and runs in over the slabs, its way along is z, and a wave runs RUN metres for one of the shore's; and the Last Step breathes.
   knows(land,tide,depth,H)   how far the sea is and how deep the water (H: anchors.json, heard: by hand in tools/vista/steps/lay.mjs). The place carries it as `heard`, js/more-snd.js hands it on
   waves(world)               a function to be called every picture: (seconds, time of the world). A wave is heard when one sees it; when the Last Step draws in, water runs off, and when it throws the sea out again a great body of it goes through the shallows
   What nobody has recorded yet is the breath itself: a wind out of a deep pipe. Whoever makes it gets it from place.tides.now: wind 0 to 1, pull -1 out .. 1 in, after: seconds since the last wave came up */
import {areas} from './shore-heard.js';import {STAYS,wave,size} from './shore-waves.js';import {RUN,LAST,bent,edge} from './steps-tide.js';
const BREAKS=-.8/* the recordings are loudest so long after they begin */,TURNS=STAYS/2,ALONG=[0,-15,15]/* metres along the edge of the sea from where he stands */;
export const knows=(land,tide,depth,H)=>({/* metres from the edge of the sea; where a trench or a lane holds water it is never farther than that */water:(x,z)=>{const s=tide.inland(x,z),d=depth(x,z);return d>.05?Math.min(s,-d*2):s},depth,areas:areas(H)});
export function waves(w){const P=w.place,up=[],back=[];let S=null,after=99,drew=false;
 return(dt,t)=>{if(!S){S=globalThis.MORE?.shore||null;if(!S)return;P.snd=S}const p=S.p,n=P.tides.now;if(!p)return;
  /* the Last Step */const near=Math.hypot(p.x-LAST.at[0],p.z-LAST.at[1])<45;if(near){if(n.after<after-1)S.surge(LAST.at[0],LAST.at[1],1);const draws=n.pull>.55;if(draws&&!drew)S.drawBack(LAST.at[0],LAST.at[1]+1,1);drew=draws}after=n.after;
  if(!(Math.abs(P.tides.inland(p.x,p.z))<45))return;ALONG.forEach((side,i)=>{const z=p.z+side,x=edge(P.tides.v)+bent(z),a=wave(z,t,BREAKS),b=wave(z,t,TURNS);if(up[i]===undefined){up[i]=a;back[i]=b}if(a>up[i])S.runUp(x,z,size(up[i]=a,z));if(b>back[i])S.drawBack(x,z,size(back[i]=b,z)*.8)})}}
void RUN;
