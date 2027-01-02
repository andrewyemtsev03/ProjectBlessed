// WHAT A DROWNED WATCHMAN DOES, as tables of keys for js/man-pose.js. What he has in common with the other men (he reels, falls, dies) is theirs: js/hauler-clips.js. Where his boat hook is meanwhile: STANDS, below (js/watch-hook.js lays it there and his hands on it)
import * as MAN from './hauler-clips.js';
const C=MAN.CLIPS,M=MAN.T,D=Math.PI/180;
/* stiff and heavy with water, the head hanging to one side */
const WET={bow:12,ar:12,hy:-.04,sp:.03,nk:24,hd:16,hr:-9,ny:5,lo:.45,ro:.45,lf:.3,rf:1,lk:.35},PORT={bow:15,ar:10,hy:-.07,sp:.07,lz_:.14,rz_:-.10,tw:-24,yw:-8,nk:12,hd:6,hr:-7,lf:1,rf:1,lo:.5,ro:.6,lk:.8};
/* a table run backward: how he got up is how he goes down */
const back=T=>Object.fromEntries(Object.entries(T).map(([k,v])=>[k,Array.isArray(v)?v.map(([t,x])=>[1-t,x]).reverse():v]));
const LIE={...M.land(1),hy:-.85,lie:1,nk:-4,lx:.42,ly:.30,lz:.02,rx:.34,ry:-.20,rz:.10},UP={...M.up(1),nk:[[0,0],[.5,34],[.85,46],[1,24]],hd:[[0,0],[.5,30],[.85,34],[1,16]],hr:[[.5,0],[1,-9]],hy:[[0,-.85],[.16,-.80],[.34,-.62],[.58,-.46],[.76,-.30],[1,-.04]],lk:0};
export const CLIPS={...C,idle:{len:6,loop:1,holds:1},post:{len:6,loop:1,holds:1},ready:{len:3.4,loop:1,holds:1},walk:{len:1,loop:1,holds:1},
 lie:{len:4,loop:1,holds:1},rise:{len:1.7,next:'post',holds:1,at:{pours:.18,knees:.36}},lies_down:{len:1.9,next:'lie',holds:1,at:{body_down:.66}},knock:{len:.7,next:'post',holds:1,at:{knock:.46}},
 hook_wind:{len:.80,next:'hook',holds:1},hook:{len:.16,next:'hook_rest',holds:1},hook_rest:{len:.90,next:'ready',holds:1},
 thrust_wind:{len:.70,next:'thrust',holds:1},thrust:{len:.14,next:'thrust_rest',holds:1},thrust_rest:{len:.90,next:'ready',holds:1}};
export const HARD={...MAN.HARD,rise:9,hook_wind:12,hook:40,hook_rest:9,thrust_wind:13,thrust:46,thrust_rest:9};
export const T={...M,
 idle:()=>({...WET}),post:()=>({...WET,sx:.03,bd:3}),watch:()=>({...WET}),rest:()=>({...WET}),ready:()=>({...PORT}),walk:()=>({...PORT,tw:-14,yw:0,lz_:0,rz_:0,sp:.03,bow:17,sw:.2,hr:-8}),
 lie:()=>({...LIE}),rise:()=>({...UP}),lies_down:()=>({...back(UP),hr:0}),
 knock:()=>({...WET,hy:[[0,-.04],[.3,-.01],[.46,-.07],[1,-.04]]}),
 /* the hook goes back over the shoulder, and he leans away from it */
 hook_wind:()=>({...PORT,tw:[[0,-24],[.6,-46],[1,-50]],yw:[[0,-8],[1,-18]],bow:[[0,15],[.7,2],[1,0]],fw:[[0,0],[1,-.10]],hy:[[0,-.07],[1,-.12]],nk:[[0,12],[1,2]],lz_:.24,rz_:-.20}),
 hook:()=>({...PORT,tw:[[0,-50],[.5,0],[1,30]],yw:[[0,-18],[1,12]],bow:[[0,2],[1,36]],fw:[[0,-.08],[1,.16]],hy:-.15,lz_:.30,rz_:-.22,nk:10,lk:.5}),
 hook_rest:()=>({...PORT,tw:[[0,32],[.45,22],[1,-24]],yw:[[0,12],[1,-8]],bow:[[0,38],[.4,42],[1,15]],fw:[[0,.16],[.5,.08],[1,0]],hy:[[0,-.15],[.4,-.17],[1,-.07]],nk:[[0,14],[.4,30],[1,12]],hd:[[0,6],[.4,24],[1,6]],lz_:[[0,.30],[1,.14]],rz_:[[0,-.22],[1,-.10]],lk:[[0,.3],[1,.8]]}),
 thrust_wind:()=>({...PORT,tw:[[0,-24],[1,-44]],yw:[[0,-8],[1,-24]],bow:[[0,15],[1,22]],fw:[[0,0],[1,-.14]],hy:[[0,-.07],[1,-.17]],lz_:.30,rz_:-.26,nk:[[0,12],[1,4]],lk:1}),
 thrust:()=>({...PORT,tw:[[0,-44],[1,16]],yw:[[0,-24],[1,8]],bow:[[0,22],[1,34]],fw:[[0,-.12],[1,.24]],hy:-.18,lz_:.40,rz_:-.30,nk:0,lk:1}),
 thrust_rest:()=>({...PORT,tw:[[0,16],[.5,0],[1,-24]],yw:[[0,8],[1,-8]],bow:[[0,36],[.4,32],[1,15]],fw:[[0,.24],[.5,.10],[1,0]],hy:[[0,-.18],[1,-.07]],lz_:[[0,.40],[1,.14]],rz_:[[0,-.30],[1,-.10]],nk:[[0,4],[.4,22],[1,12]],hd:[[0,4],[.4,16],[1,6]]})};
/* THE BOAT HOOK in each clip. The right hand, metres from between his feet: px to his left, py up, pz ahead. Where its iron points: bearing (0 ahead, + to his left), down; degrees. gb: metres from its butt to that hand. ls: from there to the left hand, + toward the iron; lh: the left is on it (0..1). rh: the right is led there. ro: the bill hangs down (0) or lies to his left (1). up: it stands on its butt (1) */
const at=(b,d)=>({dx:Math.sin(b*D)*Math.cos(d*D),dy:-Math.sin(d*D),dz:Math.cos(b*D)*Math.cos(d*D)}),REST={px:-.25,py:1.00,pz:.15,...at(26,-16),gb:.80,ls:.36,lh:1,rh:1,ro:.2,up:0},POST={px:-.33,py:1.22,pz:.17,dx:.03,dy:1,dz:.05,gb:1.22,ls:0,lh:0,rh:1,ro:1,up:1};
const run=(L,o={})=>{const K={};for(const [t,px,py,pz,b,d,gb,ls] of L){const v={px,py,pz,...at(b,d),gb,ls};for(const k in v)(K[k]??=[]).push([t,v[k]])}return{...REST,...K,...o}};
export const STANDS={ready:REST,walk:REST,idle:POST,post:POST,watch:POST,rest:POST,lie:{...POST,rh:0},lies_down:{...POST,rh:[[0,1],[.2,1],[.4,0]]},rise:{...POST,rh:[[0,0],[.42,0],[.62,1]],py:[[0,.8],[.6,1.05],[1,1.22]]},
 knock:{...POST,py:[[0,1.22],[.3,1.34],[.46,1.20],[1,1.22]],up:[[0,1],[.02,0],[.45,0],[.46,1]]},
 hook_wind:run([[0,-.25,1.00,.15,26,-16,.80,.36],[.35,-.26,1.20,.16,-60,-50,.62,-.10],[.7,-.24,1.42,.04,-150,-48,.50,-.34],[1,-.23,1.45,.00,-172,-34,.48,-.36]],{ro:[[0,.2],[.5,1]]}),
 hook:run([[0,-.24,1.44,.02,-164,-30,.46,-.36],[.3,-.26,1.34,.22,-88,-6,.42,-.34],[.62,-.12,1.16,.46,-18,13,.38,-.33],[1,.06,1.06,.44,42,15,.38,-.32]],{ro:1}),
 hook_rest:run([[0,.07,1.05,.43,46,16,.38,-.32],[.4,.06,1.00,.36,52,17,.48,-.28],[.72,-.12,.98,.26,36,0,.66,.10],[1,-.25,1.00,.15,26,-16,.80,.36]],{ro:[[0,1],[.6,.9],[1,.2]]}),
 thrust_wind:run([[0,-.25,1.00,.15,26,-16,.80,.36],[.5,-.29,1.02,-.10,7,0,.92,.44],[1,-.28,1.04,-.20,2,5,.94,.46]]),
 thrust:run([[0,-.27,1.04,-.14,1,5,.90,.44],[1,-.10,1.10,.48,0,7,.36,.24]]),
 thrust_rest:run([[0,-.10,1.10,.48,0,7,.36,.24],[.35,-.12,1.02,.42,2,13,.40,.24],[1,-.25,1.00,.15,26,-16,.80,.36]])};
