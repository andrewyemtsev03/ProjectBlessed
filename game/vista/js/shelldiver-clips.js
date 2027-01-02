// WHAT A SHELL DIVER DOES, as tables of keys for js/man-pose.js. What he has in common with the other masked men (he notices, falls, gets up, dies) is theirs: js/hauler-clips.js. l is the hand that holds the SHELL before him, r the one with the BLADE. How the shell itself leans: LEANS, below
import * as MAN from './hauler-clips.js';
const C=MAN.CLIPS,M=MAN.T;
const HOLD={bow:14,ar:10,hy:-.10,sp:.07,lz_:.12,rz_:-.06,nk:4,hd:2,lx:-.04,ly:-.20,lz:.46,lo:.75,lf:1,lt:80,rx:.26,ry:-.36,rz:.04,ro:.6,rf:1,rt:30},BARE={bow:18,ar:10,hy:-.11,sp:.09,lz_:-.06,rz_:.16,nk:4,hd:2,lx:.26,ly:-.34,lz:.20,lo:.7,lf:.5,rx:.20,ry:-.20,rz:.30,ro:.6,rf:1,rt:30};
export const CLIPS={...C,
 /* under water: bent low beneath it */under:{len:2.4,loop:1,holds:1},
 carry:{len:1,loop:1,holds:1,hard:.1},bare:{len:3,loop:1,calm:1,holds:1},
 rise_wind:{len:.85,next:'rise',holds:1},rise:{len:.30,next:'rise_rest',holds:1},rise_rest:{len:1.0,next:'ready',holds:1},
 push_wind:{len:.80,next:'push',holds:1,at:{sets:.35}},push:{len:.28,next:'push_rest',holds:1},push_rest:{len:1.10,next:'ready',holds:1},
 rim_wind:{len:.65,next:'rim',holds:1},rim:{len:.22,next:'rim_rest',holds:1},rim_rest:{len:.70,next:'ready',holds:1},
 cut_wind:{len:.65,next:'cut',holds:1},cut:{len:.22,next:'cut_rest',holds:1},cut_rest:{len:.70,next:'bare',holds:1}};
export const HARD={...MAN.HARD,rise_wind:14,rise:34,rise_rest:10,push_wind:14,push:38,push_rest:11,rim_wind:15,rim:42,rim_rest:12,cut_wind:15,cut:42,cut_rest:12};
const RIM={rx:[[0,.26],[.5,.34],[1,.30]],ry:[[0,-.36],[.5,.16],[1,.34]],rz:[[0,.04],[.5,-.10],[1,-.14]],ro:.7,rt:20};
export const T={...M,
 idle:[()=>({...HOLD,scan:.5})],watch:()=>({...HOLD,bow:8,scan:1}),rest:[()=>({...HOLD,hy:-.3,bow:24})],
 under:()=>({...HOLD,bow:74,ar:10,hy:-.42,nk:-20,hd:-20,lx:.02,ly:.10,lz:.36,rx:.20,ry:-.2,rz:.30,sp:.12,fw:[[0,0],[.5,.05],[1,0]]}),
 notice:()=>({...HOLD,bow:[[0,14],[.4,2],[1,10]],ly:[[0,-.3],[1,-.2]],sp:.07}),
 ready:()=>({...HOLD}),walk:()=>({...HOLD,hy:-.06,bow:12}),carry:()=>({...HOLD,hy:-.06,bow:12}),bare:()=>({...BARE}),
 /* he gathers himself under the shell, and comes up with it over his head */
 rise_wind:()=>({...HOLD,bow:[[0,74],[.7,80],[1,60]],hy:[[0,-.42],[.8,-.50],[1,-.40]],nk:-20,hd:-20,lx:.02,ly:.10,lz:.34,rx:.18,ry:-.1,rz:.34,sp:.12}),
 rise:()=>({...HOLD,bow:[[0,40],[.35,-6],[1,46]],hy:[[0,-.3],[.35,.02],[1,-.20]],fw:[[0,0],[1,.16]],lx:.02,ly:[[0,.3],[.35,.46],[1,.0]],lz:[[0,.3],[.4,.36],[1,.56]],rx:.10,ry:[[0,.2],[.35,.40],[1,-.06]],rz:[[0,.3],[1,.52]],lz_:.28,rz_:-.18,nk:-4}),
 /* it lies on the ground under his hands, and his back is open */
 rise_rest:()=>({...HOLD,bow:[[0,52],[.55,58],[1,14]],hy:[[0,-.26],[.55,-.30],[1,-.10]],fw:[[0,.16],[.6,.12],[1,0]],lx:-.02,ly:[[0,-.16],[.55,-.26],[1,-.2]],lz:[[0,.54],[1,.46]],rx:[[0,.14],[.6,.16],[1,.26]],ry:[[0,-.16],[.6,-.24],[1,-.36]],rz:[[0,.5],[.6,.46],[1,.04]],lz_:[[0,.28],[1,.12]],rz_:[[0,-.18],[1,-.06]],nk:[[0,10],[.5,20],[1,4]]}),
 /* the rim goes down on the ground, the shoulder behind it */
 push_wind:()=>({...HOLD,bow:[[0,14],[.5,38],[1,44]],hy:[[0,-.10],[.5,-.22],[1,-.26]],fw:[[0,0],[.5,-.08],[1,-.14]],yw:[[0,0],[.6,-16]],tw:[[0,0],[.6,-14]],lz_:[[0,.12],[.5,.30]],rz_:[[0,-.06],[.5,-.30]],ly:[[0,-.2],[.4,-.26],[1,-.20]],lz:[[0,.46],[.5,.36],[1,.30]],rx:.10,ry:-.24,rz:.34,lw:[[0,0],[.6,16]],nk:-6,hd:-8,lk:1}),
 push:()=>({...HOLD,bow:[[0,46],[1,38]],hy:-.20,fw:[[0,-.10],[1,.16]],yw:[[0,-16],[1,-6]],lz_:.28,rz_:-.28,ly:-.16,lz:[[0,.34],[1,.50]],rx:.08,ry:-.22,rz:.40,lw:16,nk:-4,hd:-6}),
 push_rest:()=>({...HOLD,bow:[[0,40],[.35,30],[1,14]],hy:[[0,-.2],[1,-.10]],fw:[[0,.16],[.4,.04],[1,0]],lz:[[0,.5],[1,.46]],ly:[[0,-.18],[.5,-.30],[1,-.20]],rx:[[0,.08],[1,.26]],ry:[[0,-.22],[1,-.36]],rz:[[0,.4],[1,.04]],nk:[[0,0],[.4,16],[1,4]]}),
 /* the blade comes up beside the shell, and over it */
 rim_wind:()=>({...HOLD,...RIM,bow:[[0,14],[1,4]],yw:[[0,0],[1,-10]],tw:[[0,0],[1,-26]],fw:[[0,0],[1,-.08]]}),
 rim:()=>({...HOLD,bow:[[0,6],[1,34]],hy:-.14,fw:[[0,-.06],[1,.14]],yw:[[0,-10],[1,10]],tw:[[0,-26],[1,22]],rx:[[0,.28],[.5,.10],[1,.02]],ry:[[0,.34],[.5,.28],[1,-.08]],rz:[[0,-.10],[.5,.46],[1,.64]],ro:.4}),
 rim_rest:()=>({...HOLD,bow:[[0,36],[.4,26],[1,14]],tw:[[0,22],[.6,4],[1,0]],fw:[[0,.14],[.6,0]],rx:[[0,.04],[1,.26]],ry:[[0,-.14],[.4,-.34],[1,-.36]],rz:[[0,.60],[.5,.26],[1,.04]]}),
 cut_wind:()=>({...BARE,...RIM,bow:[[0,18],[1,2]],yw:[[0,0],[1,-18]],tw:[[0,0],[1,-32]],fw:[[0,0],[1,-.10]],lx:.24,ly:-.16,lz:.34}),
 cut:()=>({...BARE,bow:[[0,4],[1,38]],hy:-.15,fw:[[0,-.08],[1,.18]],yw:[[0,-18],[1,12]],tw:[[0,-32],[1,28]],rx:[[0,.28],[.5,.10],[1,-.06]],ry:[[0,.34],[.5,.24],[1,-.20]],rz:[[0,-.10],[.5,.48],[1,.58]],ro:.4,lx:.34,ly:-.3,lz:-.06}),
 cut_rest:()=>({...BARE,bow:[[0,38],[.4,28],[1,18]],tw:[[0,28],[.6,6],[1,0]],fw:[[0,.16],[.6,0]],rx:[[0,-.04],[1,.20]],ry:[[0,-.3],[1,-.20]],rz:[[0,.5],[1,.30]]})};
/* the shell in each clip: [when 0..1, how far its rim tips forward, how far it is turned to his left], radians. See diver-shell.js: pitch */
export const LEANS={rest:[[0,-.20,0]],rise_wind:[[0,-1.571,0],[.72,-1.571,0],[1,-1.25,0]],rise:[[0,-1.2,0],[.45,-.35,0],[1,1.15,0]],rise_rest:[[0,1.30,0],[.55,1.30,0],[1,-.20,0]],push_wind:[[0,-.20,0],[.5,-.42,0],[1,-.46,0]],push:[[0,-.46,0],[1,-.16,0]],push_rest:[[0,-.14,0],[1,-.20,0]],rim_wind:[[0,-.20,0],[1,-.28,.30]],rim:[[0,-.28,.30],[1,-.05,.42]],rim_rest:[[0,-.06,.42],[1,-.20,0]],under:[[0,-1.571,0]],die:[[0,-.2,0],[1,-1.3,0]]};
