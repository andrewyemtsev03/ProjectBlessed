/* THE LOST SHORE IS HEARD. Its voice is js/shore-place-snd.js (snd/place/shore/, design/shore/SOUNDS.md): the sounds, how loud each of them is where and what of them comes by chance. js/more-snd.js makes it, once, wherever there is a fight. Here stands only what the place knows better than anybody:
   knows(land,depth,H)  how far the sea is and how deep the water, where river, jungle, cave and rocks are (H: anchors.json, heard: by hand in tools/vista/shore/plan.mjs). The place carries it as `heard`, and more-snd.js hands it on
   waves(world)  gives a function to be called every picture: (seconds, time of the world). It tells the voice when a wave comes. place.snd is the voice from then on: surge(x,z,k) for a big body in the shallows, slap, foot ..
   THE WAVE ONE HEARS IS THE WAVE ONE SEES. For every place along the shore gpu/wgsl/shore-sea.wgsl knows when the next one reaches the edge of the sea; the numbers here are its own (EVERY, STAYS, lag, die, runs) and have to stay the same as there */
import {cap} from './shore-ground.js';
const EVERY=6.8,STAYS=5.6,lag=a=>2.3*Math.sin(a*.053+1.3)+.65*Math.sin(a*.151+.4)+.22*Math.sin(a*.41+2),die=(a,b)=>{let h=Math.imul(a,374761393)+Math.imul(b,668265263)|0;h=Math.imul(h^h>>>13,1274126177);h^=h>>>16;return(h&0xffffff)/16777215},runs=(n,a)=>1.25+1.1*die(n,1)+.5*Math.sin(a*.31+n*1.9);
/* the number of the wave that has last come so far along its way at x; when: seconds after it reaches the sea's edge (minus: before) */export const wave=(x,t,when=0)=>Math.floor((t+40-lag(x)-when)/EVERY);
/* how big it is there, 0 to 1: by how far it runs up */export const size=(n,x)=>Math.min(1,Math.max(0,(runs(n,x)-.75)/2.1));
const BREAKS=-.8/* the recordings are loudest so long after they begin */,TURNS=STAYS/2,ALONG=[0,-18,18]/* metres along the shore from the nearest place: there he hears them come in, one after the other */;
// metres from the edge of what is strung together of [x, z, how far round], below 0 inside
const chain=L=>(x,z)=>{let d=1e9;for(let i=1;i<L.length;i++)d=Math.min(d,cap(x,z,L[i-1],L[i]));return d};
// the same from the edge of the jungle, which runs from west to east; in an open place within it he is as far from the leaves as its edge is away
export const leaves=(L,open)=>{const line=chain(L.map(([x,z])=>[x,z,0])),clear=chain(open);return(x,z)=>{let i=1;while(i<L.length-1&&x>L[i][0])i++;const [a,b]=L[i-1],[c,d]=L[i],k=Math.min(1,Math.max(0,(x-a)/(c-a)));return Math.max(line(x,z)*(z<b+(d-b)*k?-1:1),-clear(x,z))}};
export const areas=H=>({river:chain(H.river),jungle:leaves(H.jungle,H.open),cave:chain(H.cave),rocks:chain(H.rocks)});
export const knows=(land,depth,H)=>({water:(x,z)=>land.pick('S',x,z),depth,areas:areas(H)});
export function waves(w){const P=w.place,up=[],back=[];let S=null,own=0;
 return(dt,t)=>{if(!S){S=globalThis.MORE?.shore||null;/* a page without a fight (gpu.html) has no more-snd.js: there, and only there, the voice is made here */if(!S&&!own&&globalThis.VISTA?.ready&&!/fight/.test(location.pathname)){own=1;import('./shore-place-snd.js').then(({ShorePlaceSound})=>{P.snd=own=S=new ShorePlaceSound(VISTA.ear,P.heard)},e=>console.info('The shore has no sounds of its own ('+e.message+')'))}if(!S)return;P.snd=S}
  if(own===S)S.step(dt);const p=S.p;if(!p||!(S.at?.sea<45))return;ALONG.forEach((side,i)=>{const [x,z]=S.line(p.x,p.z,side),a=wave(x,t,BREAKS),b=wave(x,t,TURNS);if(up[i]===undefined){up[i]=a;back[i]=b}if(a>up[i])S.runUp(x,z,size(up[i]=a,x));if(b>back[i])S.drawBack(x,z,size(back[i]=b,x))})}}
