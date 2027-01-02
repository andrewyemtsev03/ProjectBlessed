// WHAT THE NIGHT HUNTER DOES, as tables of keys for js/man-pose.js; what he has in common with the other men (he reels, falls, dies) is theirs: js/hauler-clips.js. Where his spear is meanwhile: STANDS, below (js/watch-hook.js lays it there and his hands on it). Light, low, and never a step too much
import * as MAN from './hauler-clips.js';
const C=MAN.CLIPS,M=MAN.T,D=Math.PI/180;
const LIGHT={bow:20,ar:10,hy:-.13,sp:.07,lz_:.16,rz_:-.12,tw:-20,yw:-8,nk:6,hd:2,lf:1,rf:1,lo:.5,ro:.6,lk:1},LOW={/* folded up over his knees: from above his back is the heart of the fern */bow:62,ar:26,hy:-.60,fw:-.14,sp:.10,lz_:.14,rz_:-.06,nk:10,hd:6,lo:.6,ro:.7,lf:1,rf:1,lk:.6,scan:0};
export const CLIPS={...C,hide:{len:6,loop:1,holds:1},peeks:{len:1.4,holds:1,next:'hide'},idle:{len:3.4,loop:1,holds:1},walk:{len:1,loop:1,holds:1},run:{len:1,loop:1,holds:1,hard:.3},
 spear_wind:{len:1,holds:1},again_wind:{len:.8,holds:1},spear:{len:.25,holds:1},spear_rest:{len:1.3,holds:1},spear_sinks:{len:1.3,holds:1},
 three_wind:{len:.8,holds:1},three:{len:.10,holds:1},three_rest:{len:1.2,holds:1},
 change_wind:{len:.6,holds:1,at:{scoops:.35}},change:{len:.5,holds:1,at:{scatters:.06}},
 fetch:{len:.75,holds:1,at:{grips:.30}},held:{len:2,loop:1,holds:1}};
export const HARD={...MAN.HARD,hide:9,peeks:9,spear_wind:13,again_wind:16,spear:48,spear_rest:10,spear_sinks:8,three_wind:15,three:60,three_rest:10,change_wind:18,change:26,fetch:18,held:16};
const THROW={bow:[[0,0],[.4,40],[1,46]],tw:[[0,-46],[.5,20],[1,34]],yw:[[0,-26],[.5,10],[1,18]],fw:[[0,-.14],[.5,.16],[1,.20]],hy:[[0,-.12],[1,-.20]],lz_:.42,rz_:-.34,nk:[[0,0],[1,-6]],rx:[[0,.10],[.4,.0],[1,-.22]],ry:[[0,.16],[.4,.22],[1,-.30]],rz:[[0,-.20],[.4,.46],[1,.46]],ro:.8,rf:[[0,1],[.3,.1]],lx:.24,ly:-.34,lz:[[0,.3],[1,-.1]],lf:.5,lk:1};
export const T={...M,
 hide:()=>({...LOW}),peeks:()=>({...LOW,hy:[[0,-.50],[.4,-.46],[1,-.50]],nk:[[0,10],[.4,-4],[1,8]],ny:[[0,0],[.3,18],[.6,-10],[1,0]]}),
 idle:()=>({...LIGHT}),walk:()=>({...LIGHT,bow:26,hy:-.10,lz_:0,rz_:0,tw:-10,yw:0,sw:.5}),run:()=>({bow:50,ar:16,hy:-.24,fw:.06,nk:-18,hd:-14,sw:.5,lf:1,rf:1,lo:.5,ro:.5,lk:.3}),
 /* out of the leaves, the arm goes back, the free hand shows where */
 spear_wind:()=>({...LIGHT,bow:[[0,34],[.35,10],[1,-4]],ar:[[0,18],[1,-4]],hy:[[0,-.50],[.45,-.14],[1,-.10]],tw:[[0,-10],[.6,-44],[1,-52]],yw:[[0,0],[.6,-24],[1,-30]],ny:[[0,0],[1,30]],fw:[[0,0],[1,-.13]],lz_:[[0,.14],[.5,.30]],rz_:[[0,-.06],[.5,-.30]],nk:0,hd:0,lx:[[.3,.1],[.7,.12]],ly:[[.3,-.3],[.7,-.02]],lz:[[.3,.3],[.7,.52]],lo:.4,lf:.2,sk:[[.66,0],[.8,.5],[1,.8]]}),
 again_wind:()=>({...LIGHT,bow:[[0,44],[.4,14],[1,-4]],ar:[[0,10],[1,-4]],hy:[[0,-.20],[1,-.10]],tw:[[0,30],[.5,-36],[1,-52]],yw:[[0,16],[.5,-16],[1,-30]],ny:[[0,0],[1,30]],fw:[[0,.18],[1,-.13]],lz_:.30,rz_:-.30,nk:0,hd:0,lx:.12,ly:-.02,lz:.50,lf:.2,lo:.4,sk:[[.6,0],[1,.8]]}),
 spear:()=>({...THROW}),
 spear_rest:()=>({...THROW,bow:[[0,46],[.3,50],[1,20]],tw:[[0,36],[.4,26],[1,-20]],yw:[[0,18],[1,-8]],fw:[[0,.20],[.4,.16],[1,0]],hy:[[0,-.20],[.3,-.24],[1,-.13]],lz_:[[0,.42],[1,.16]],rz_:[[0,-.34],[1,-.12]],rx:[[0,-.22],[1,.15]],ry:[[0,-.34],[1,-.44]],rz:[[0,.44],[1,.10]],lz:[[0,-.1],[1,.1]],rf:.3,lf:.3}),
 spear_sinks:()=>({...THROW,bow:[[0,46],[.3,48],[1,34]],tw:[[0,36],[.4,20],[.9,0]],yw:[[0,18],[.8,0]],fw:[[0,.20],[.5,.06],[1,-.05]],hy:[[0,-.20],[.35,-.24],[.9,-.50]],lz_:[[0,.42],[1,.14]],rz_:[[0,-.34],[1,-.06]],rx:[[0,-.22],[1,.10]],ry:[[0,-.34],[1,-.40]],rz:[[0,.44],[1,.34]],lx:.10,ly:[[0,-.3],[1,-.40]],lz:[[0,-.1],[1,.34]],rf:.3,lf:.3,nk:[[0,0],[1,10]]}),
 /* the shaft far back: one sees it from above */
 three_wind:()=>({...LIGHT,tw:[[0,-20],[.6,-50],[1,-56]],yw:[[0,-8],[1,-30]],bow:[[0,24],[1,26]],fw:[[0,0],[1,-.16]],hy:[[0,-.14],[1,-.24]],lz_:.34,rz_:-.32,nk:[[0,6],[1,0]],ny:[[0,0],[1,24]]}),
 three:()=>({...LIGHT,tw:[[0,-54],[1,18]],yw:[[0,-28],[1,10]],bow:[[0,26],[1,38]],fw:[[0,-.14],[1,.28]],hy:-.24,lz_:.46,rz_:-.36,nk:-4}),
 three_rest:()=>({...LIGHT,tw:[[0,18],[.5,4],[1,-20]],yw:[[0,10],[1,-8]],bow:[[0,40],[.4,44],[1,20]],fw:[[0,.28],[.5,.12],[1,0]],hy:[[0,-.24],[.4,-.26],[1,-.13]],lz_:[[0,.46],[1,.16]],rz_:[[0,-.36],[1,-.12]],nk:[[0,0],[.4,22],[1,6]],hd:[[0,0],[.4,16],[1,2]]}),
 /* the left hand goes down into the litter, and up */
 change_wind:()=>({...LIGHT,bow:[[0,24],[.4,60],[.8,50],[1,30]],ar:[[0,10],[.4,20]],hy:[[0,-.16],[.4,-.44],[1,-.36]],tw:[[0,-10],[.5,24],[1,-20]],nk:[[0,6],[.4,20],[1,0]],lx:[[0,.16],[.4,.10],[1,.30]],ly:[[0,-.5],[.4,-.62],[.8,-.50],[1,-.30]],lz:[[0,.1],[.4,.30],[1,.10]],lf:[[0,.2],[.4,.3],[.5,1]],lo:.4}),
 change:()=>({bow:[[0,26],[1,48]],ar:16,hy:[[0,-.30],[1,-.24]],tw:[[0,-20],[.3,34],[1,0]],nk:-10,hd:-8,lx:[[0,.30],[.25,.44],[1,.2]],ly:[[0,-.3],[.2,.20],[.4,.10],[1,-.5]],lz:[[0,.1],[.25,.44],[1,.1]],lf:[[0,1],[.15,0]],rf:1,lk:.2,sw:.4}),
 fetch:()=>({...LIGHT,bow:[[0,30],[.3,34],[.6,8],[1,20]],hy:[[0,-.14],[.35,-.30],[.6,-.06],[1,-.13]],fw:[[0,.05],[.3,.14],[.6,-.10],[1,0]],tw:[[0,-10],[.3,16],[.6,-30],[1,-20]],rx:[[0,.1],[.25,-.02]],ry:[[0,-.3],[.25,.02]],rz:[[0,.3],[.25,.50]],rf:[[0,.1],[.3,1]],lx:.1,ly:-.14,lz:.44,lf:[[0,.1],[.3,1]]}),
 held:()=>({...M.reel[0](),sk:1})};
/* THE SPEAR in each clip, as the boat hook of the watchmen (watchman-clips.js: STANDS says what every letter means) */
const at=(b,d)=>({dx:Math.sin(b*D)*Math.cos(d*D),dy:-Math.sin(d*D),dz:Math.cos(b*D)*Math.cos(d*D)}),REST={px:-.26,py:.94,pz:.14,...at(18,-8),gb:.95,ls:.42,lh:1,rh:1,ro:1,up:0},HIDE={...REST,px:-.24,py:.50,pz:.24,...at(10,2),gb:1.25,ls:.34};
const run=(L,o={})=>{const K={};for(const [t,px,py,pz,b,d,gb,ls] of L){const v={px,py,pz,...at(b,d),gb,ls};for(const k in v)(K[k]??=[]).push([t,v[k]])}return{...REST,...K,...o}};
const OVER=[-.27,1.66,-.22,2,4,1.30,0];
export const STANDS={ready:REST,idle:REST,walk:{...REST,...at(8,-4),lh:.6},hide:HIDE,peeks:HIDE,run:{...REST,px:-.30,py:.66,pz:.05,...at(4,3),gb:1.25,lh:0},
 spear_wind:run([[0,-.24,.50,.24,10,2,1.25,.34],[.4,-.30,1.20,-.05,4,-4,1.28,0],[.75,...OVER],[1,-.27,1.68,-.30,0,4,1.30,0]],{lh:[[0,1],[.15,0]]}),
 again_wind:run([[0,-.22,1.60,-.10,40,-60,1.10,0],[.5,-.28,1.66,-.16,6,0,1.28,0],[1,-.27,1.68,-.30,0,4,1.30,0]],{lh:0}),
 three_wind:run([[0,-.26,.94,.14,18,-8,.95,.42],[.55,-.30,1.00,-.24,3,3,1.00,.50],[1,-.29,1.02,-.34,0,4,1.00,.52]]),
 three:run([[0,-.28,1.02,-.28,0,4,.98,.50],[1,-.10,1.06,.50,0,5,.30,.26]]),
 three_rest:run([[0,-.10,1.06,.50,0,5,.30,.26],[.4,-.14,.96,.42,2,12,.40,.28],[1,-.26,.94,.14,18,-8,.95,.42]]),
 change_wind:run([[0,-.26,.94,.14,18,-8,.95,.42],[.4,-.34,.60,.05,10,0,1.25,.4],[1,-.34,.72,0,6,0,1.25,.4]],{lh:0}),change:run([[0,-.34,.72,0,6,0,1.25,.4],[1,-.30,.66,.05,4,3,1.25,.4]],{lh:0}),
 reel:{...REST,lh:0,...at(40,-30)},held:{...REST,lh:0,...at(40,-30)},
 fetch:run([[0,-.10,1.05,.42,4,62,1.30,0],[.55,-.10,1.05,.42,4,62,1.30,0],[.75,-.24,1.20,.20,10,-20,1.1,.3],[1,-.26,.94,.14,18,-8,.95,.42]])};
