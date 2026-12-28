// The first weapon for both hands: the Thorn-iron blade. How he carries it (his own standing, walking and running with it), what becomes of it when he rolls, is struck or thrown, and its two sets of strikes.
// It is a slab of iron nearly too heavy for him, and everything follows from that. At rest its point lies in the ground behind his right hip and he leans against it; it is never held out, it is hauled.
// Every strike: he winds the whole body up and waits there (long, readable from above), the front foot goes, the hips open before the shoulders, the shoulders before the blade; the blade crosses in three or four pictures; it bites and stands (impact); then it goes on
// and takes him along, and he has to drag it home. Left button: flat cleaving sweeps, round him. Right button: up and down, off the ground and into it.
// Set by hand on the machine of grabbed.mjs. Moments are given in his own frame, but his feet stay where they stand (plant) and his body goes forward when the clip says so (surge), not when the game begins to push him: hero.js sees to both.
import {grabbed} from './grabbed.mjs';
export const LEFT=.20,TIP=1.70;// the left fist under the right one; the point
const g=(x,y,z)=>[x,y,z,1],a=(az,el,roll=0)=>[az,el,roll,1],f=(x,z,y=.135)=>[x,y,z,1];
// turned about the vertical with him, who stands at z0
const q=(d,x,y,z,z0)=>{const c=Math.cos(d*Math.PI/180),s=Math.sin(d*Math.PI/180);return[x*c+z*s,y,-x*s+z*c+z0,1]};
const EL={Re:[-.6,-.5,-.1],Le:[.6,-.5,-.1]};
// where he stands with it: wide, sunk between his feet, the back bent, the shoulders turned away from the enemy to the weight that hangs from them. Every strike begins and ends here
const HOME={...EL,y:0.822,x:-.02,z:-.06,r:[11,-26,0],s:[18,-30,3],h:[-17,50,0],RH:g(-.35,.76,-.12),A:a(-156,-32,10),LF:f(.21,.30),RF:f(-.23,-.27),lp:0,rp:0,lw:4,rw:-38};
const SHOVE={button:'r',step:0,len:1.42,low:-.10,hit:.27,cut:.34,flow:.54,again:.66,lunge:[.03,.44,1.2],surge:[.14,.285],hold:.07,power:.9,l:[[0,.15],[.26,.70],[1.10,1.42]],r:[[0,.33],[.57,.86],[1.18,1.42]]};
const SHOVED=d=>[[.135,{y:.60,x:.0,z:-.20,r:[14,20,0],s:[20,20,-7],h:[-24,-36,0],RH:g(-.10,1.22,.16),A:a(4,-61,8),LF:f(.20,.36),lp:0,RF:f(-.25,-.48,.16),rp:28}],
  [.20,{y:.60,x:.0,z:.02,r:[28,8,0],s:[26,10,-3],h:[-40,-18,0],RH:g(-.08,1.10,.50),A:a(2,-47,6),LF:f(.19,.66,.18),lp:-12}],
  [.27,{y:.62,x:.02,z:.28,r:[40,-14,2],s:[30,-12,2],h:[-48,18,0],RH:g(-.02,1.08,.90),A:a(-2,-33,2),LF:f(.19,.84),lp:0,RF:f(-.22,-.50,.24),rp:58}],
  [.335,{y:.63,x:.03,z:.31,r:[41,-18,2],s:[28,-16,3],h:[-46,24,0],RH:g(.0,1.12,.94),A:a(-2,-28,0),RF:f(-.22,-.46,.26),rp:60}],
  [.45,{Re:[-.8,-.1,-.3],Le:[.8,-.2,-.3],y:.66,x:.03,z:.30,r:[31,-6,1],s:[30,-6,0],h:[-40,10,0],RH:g(.0,.88,.90),A:a(2,-20,3),RF:f(-.23,.18,.30),rp:26}],
  [.57,{y:.66,x:.01,z:.27,r:[25,4,0],s:[33,4,0],h:[-38,-6,0],RH:g(.0,.65,.80),A:a(3,-21,5),RF:f(-.24,.34),rp:0,rw:-14}],
  [.72,{y:.72,z:.23,r:[18,-6,0],s:[28,-8,0],h:[-30,10,0],RH:g(-.06,.68,.67),A:a(-14,-26,8)}],
  [.96,{y:.75,x:-.02,z:.08,r:[18,-18,0],s:[34,-24,2],h:[-32,40,0],RH:g(-.34,.70,.22),A:a(-86,-30,10),LF:f(.21,.52,.18)}],
  [1.16,{y:.77,z:-.05,r:[16,-25,0],s:[29,-29,3],h:[-28,48,0],RH:g(-.36,.74,-.06),A:a(-142,-31,10),LF:f(.21,.30),RF:f(-.23,-.10,.17),rw:-38}],[1.42,HOME]].map(([t,k])=>[+(t+d).toFixed(3),k]);
const STAND={two_idle:{len:3.6,loop:1,fade:.2,events:[],keys:[[0,HOME],
  [.95,{y:0.805,r:[12,-26,0],s:[21,-31,3],h:[-19,51,0],RH:g(-.352,.735,-.125)}],
  [1.9,{y:0.824,z:-.055,r:[11,-25,0],s:[17,-30,3],h:[-16,49,0],RH:g(-.35,.762,-.12)}],
  // he takes it anew: a jerk at it, and it sinks back
  [2.30,{y:0.797,z:-.03,r:[14,-22,0],s:[24,-26,2],h:[-23,44,0],RH:g(-.34,.755,-.10),A:a(-155,-31,10)}],
  [2.52,{y:0.837,z:-.02,r:[11,-24,0],s:[14,-33,4],h:[-15,52,0],RH:g(-.36,.85,-.10),A:a(-153,-27,6)}],
  [2.86,{y:0.807,z:-.06,r:[12,-27,0],s:[21,-30,3],h:[-19,51,0],RH:g(-.35,.745,-.12),A:a(-156,-32,10)}],[3.6,'first']]}};
export const THORN={
 // ================ left button: flat, round him
 // out of the ground behind his right hip, all the way round until it has turned him about
 thorn_1:{button:'l',step:1,len:1.46,hit:.47,cut:.54,flow:.65,again:.765,lunge:[0,.72,1.15],surge:[.335,.495],hold:.05,power:.75,l:[[0,.325],[.46,.92],[1.17,1.46]],r:[[0,.54],[.72,1.01],[1.315,1.46]],keys:[
  [0,HOME],
  [.155,{y:.76,z:-.12,r:[16,-40,0],s:[30,-38,4],h:[-26,68,0],RH:g(-.38,.86,-.24),A:a(-172,-16,4)}],
  [.305,{y:.71,x:-.06,z:-.17,r:[15,-54,-4],s:[28,-46,6],h:[-20,84,0],RH:g(-.33,.98,-.36),A:a(-200,1,0),LF:f(.20,.24)}],
  [.38,{y:.72,x:-.04,z:-.08,r:[16,-36,-2],s:[30,-50,5],h:[-22,74,0],RH:g(-.38,.98,-.28),A:a(-192,0,0),LF:f(.20,.44,.27),lp:-14}],
  [.43,{y:.71,x:0,z:.10,r:[20,4,0],s:[32,-38,2],h:[-28,30,0],RH:g(-.38,.94,.16),A:a(-112,-3,0),LF:f(.20,.68,.17),lp:-10}],
  [.47,{y:.67,x:.02,z:.20,r:[24,26,2],s:[34,-4,0],h:[-34,-18,0],RH:g(-.05,.90,.62),A:a(-4,-4,2),LF:f(.20,.72),lp:0,rp:30,RF:f(-.23,-.30,.17)}],
  [.515,{y:.66,z:.21,r:[25,30,3],s:[35,4,-2],h:[-35,-26,0],RH:g(.02,.90,.62),A:a(12,-4,3)}],
  [.575,{y:.68,x:.07,z:.18,r:[20,46,4],s:[28,30,-6],h:[-28,-50,0],RH:g(.36,.96,.36),A:a(104,-1,6)}],
  [.65,{y:.71,x:.11,z:.20,r:[14,58,5],s:[22,44,-8],h:[-20,-74,0],RH:g(.42,1.02,.04),A:a(166,3,8),RF:f(-.20,-.20,.22),rp:26}],
  [.755,{y:.72,x:.12,z:.20,r:[14,62,5],s:[24,46,-8],h:[-18,-82,0],RH:g(.38,.96,-.04),A:a(186,-4,6),RF:f(-.24,.10),rp:0,rw:10}],
  [.88,{y:.71,x:.08,z:.18,r:[18,46,2],s:[32,38,-4],h:[-24,-64,0],RH:g(.36,.76,.02),A:a(166,-31,4)}],
  [1.06,{y:.73,x:.02,z:.06,r:[21,12,0],s:[32,6,0],h:[-34,-12,0],RH:g(.10,.70,.40),A:a(70,-30,8),RF:f(-.26,-.06,.17),LF:f(.22,.46,.17),rw:-14}],
  [1.225,{y:.76,x:-.02,z:-.06,r:[20,-14,0],s:[34,-22,2],h:[-30,34,0],RH:g(-.28,.72,.26),A:a(-60,-31,10),LF:f(.21,.30),RF:f(-.23,-.27),rw:-38}],
  [1.46,HOME]]},
 // from where it has dragged him, back the other way and rising: the barbs come out of what they went through
 thorn_2:{button:'l',step:2,len:1.35,hit:.425,cut:.495,flow:.60,again:.72,lunge:[0,.665,1.05],surge:[.295,.45],hold:.05,power:.75,l:[[0,.495],[.7,1.35]],r:[[0,.28],[.415,.92],[1.115,1.35]],keys:[
  [0,{...HOME,y:.73,x:.12,z:.06,r:[14,60,5],s:[26,44,-8],h:[-18,-80,0],RH:g(.38,.92,-.12),A:a(180,-10,6),LF:f(.20,.34),RF:f(-.24,-.10),rw:10,lw:30}],
  [.135,{y:.68,x:.10,z:-.04,r:[20,66,6],s:[34,48,-8],h:[-22,-90,0],RH:g(.36,.80,-.26),A:a(196,-15,2)}],
  [.27,{y:.67,x:.09,z:-.06,r:[20,62,5],s:[34,50,-8],h:[-22,-88,0],RH:g(.36,.82,-.27),A:a(200,-13,0)}],
  [.34,{y:.69,x:.05,z:.04,r:[20,34,2],s:[32,50,-5],h:[-24,-66,0],RH:g(.40,.86,-.10),A:a(176,-10,0),RF:f(-.20,.24,.28),rp:-12}],
  [.385,{y:.69,x:.01,z:.14,r:[20,-4,0],s:[30,30,-2],h:[-28,-20,0],RH:g(.38,.90,.24),A:a(92,-6,-4),RF:f(-.20,.62,.17),rp:-8,rw:0}],
  [.425,{y:.68,x:-.02,z:.20,r:[20,-26,-2],s:[26,4,0],h:[-26,20,0],RH:g(.04,.98,.62),A:a(4,1,-8),RF:f(-.20,.70),rp:0,LF:f(.20,-.02,.16),lp:24}],
  [.475,{y:.68,z:.21,r:[20,-30,-3],s:[25,-4,2],h:[-25,28,0],RH:g(-.04,1.00,.61),A:a(-12,3,-10)}],
  [.53,{y:.73,x:-.06,z:.21,r:[12,-46,-4],s:[16,-30,6],h:[-16,58,0],RH:g(-.40,1.18,.24),A:a(-106,16,-14)}],
  [.62,{y:.77,x:-.10,z:.21,r:[4,-56,-5],s:[4,-42,8],h:[-4,76,0],RH:g(-.42,1.34,.0),A:a(-168,27,-16),LF:f(.24,.10,.20),lp:22}],
  [.74,{y:.76,x:-.10,z:.20,r:[4,-58,-5],s:[4,-44,8],h:[-4,80,0],RH:g(-.36,1.34,-.10),A:a(-188,24,-12),LF:f(.22,.30),lp:0,lw:4}],
  [.88,{y:.72,x:-.07,z:.14,r:[14,-44,-2],s:[22,-38,5],h:[-20,68,0],RH:g(-.38,.92,-.24),A:a(-176,-20,0)}],
  [.99,{y:.72,x:-.04,z:-.06,r:[18,-36,0],s:[34,-34,4],h:[-28,58,0],RH:g(-.36,.70,-.18),A:a(-166,-29,6),RF:f(-.23,.16,.19)}],
  [1.135,{y:.78,z:-.06,r:[15,-28,0],s:[28,-31,3],h:[-27,52,0],RH:g(-.35,.75,-.13),A:a(-158,-32,10),RF:f(-.23,-.27),rw:-38}],[1.35,HOME]]},
 // off the shoulder, through everything before him, and it does not stop: it swings him once round on his heel and only the ground ends it
 thorn_3:{button:'l',step:3,len:1.845,hit:.52,cut:.595,flow:.87,again:.97,lunge:[0,.775,1.35],surge:[.38,.56],hold:.06,power:1,l:[[0,.38],[.515,.9],[1.115,1.845]],r:[[0,.595],[.83,1.26],[1.62,1.845]],keys:[
  [0,{...HOME,y:.80,x:-.10,z:.05,r:[4,-56,-5],s:[4,-44,8],h:[-4,78,0],RH:g(-.38,1.34,-.18),A:a(-180,26,-14)}],
  [.16,{y:.86,x:-.10,z:-.08,r:[-4,-60,-6],s:[-8,-46,10],h:[6,84,0],RH:g(-.30,1.52,-.24),A:a(-204,30,-18)}],
  [.34,{y:.74,x:-.09,z:-.15,r:[8,-64,-5],s:[14,-48,9],h:[-8,88,0],RH:g(-.30,1.36,-.34),A:a(-214,22,-16)}],
  [.425,{y:.74,x:-.05,z:-.04,r:[14,-34,-2],s:[24,-52,6],h:[-18,74,0],RH:g(-.38,1.28,-.22),A:a(-198,17,-14),LF:f(.18,.50,.32),lp:-16}],
  [.48,{y:.69,x:0,z:.14,r:[22,8,0],s:[34,-38,2],h:[-30,26,0],RH:g(-.38,1.10,.22),A:a(-104,8,-8),LF:f(.18,.78,.18),lp:-10}],
  [.52,{y:.61,x:.02,z:.27,r:[28,32,3],s:[38,-2,0],h:[-38,-26,0],RH:g(-.02,.84,.68),A:a(0,-4,-4),LF:f(.18,.82),lp:0,lw:14,rp:38,RF:f(-.22,-.30,.19)}],
  [.58,{y:.60,z:.28,r:[29,37,4],s:[39,6,-2],h:[-39,-36,0],RH:g(.06,.84,.67),A:a(17,-5,-2)}],
  [.655,{y:.65,x:.05,z:.30,r:[18,92,2],s:[24,28,-5],h:[-20,-50,0],RH:q(112,-.04,.88,.50,.30),A:a(124,-3,4),lw:70,RF:f(-.24,.02,.26),rp:30,rw:60}],
  [.755,{y:.69,x:.06,z:.32,r:[12,172,0],s:[18,30,-5],h:[-12,-40,0],RH:q(196,-.02,.92,.48,.32),A:a(216,-2,4),lw:130,RF:f(-.06,.62,.24),rp:10,rw:170}],
  [.865,{y:.68,x:.04,z:.26,r:[14,252,0],s:[22,26,-4],h:[-16,-28,0],RH:q(274,-.02,.88,.48,.26),A:a(300,-4,4),lw:200,RF:f(-.20,.26),rp:0,rw:250,LF:f(.10,.50,.19)}],
  [.97,{y:.64,x:.02,z:.18,r:[22,318,0],s:[34,16,-2],h:[-30,-10,0],RH:q(334,.0,.74,.52,.18),A:a(352,-12,4),LF:f(.24,.38,.22),lw:320,rw:290}],
  [1.06,{y:.62,x:.04,z:.12,r:[27,346,2],s:[42,14,-2],h:[-36,-16,0],RH:g(.10,.62,.56),A:a(376,-23,4),LF:f(.27,.52),lw:372}],
  [1.225,{y:.66,x:.03,z:.06,r:[26,344,1],s:[42,6,0],h:[-38,-8,0],RH:g(.06,.66,.50),A:a(368,-26,6)}],
  [1.42,{y:.72,x:.0,z:-.02,r:[22,340,0],s:[36,-14,1],h:[-32,22,0],RH:g(-.22,.70,.32),A:a(308,-29,10),RF:f(-.23,-.02,.20),rw:310}],
  [1.62,{y:.77,x:-.02,z:-.06,r:[16,335,0],s:[29,-28,3],h:[-28,48,0],RH:g(-.38,.74,.0),A:a(230,-31,10),RF:f(-.23,-.27),rw:322,LF:f(.21,.38),lw:364}],
  [1.845,{...HOME,r:[14,334,0],A:a(204,-32,10),lw:364,rw:322}]]},
 // ================ right button: up out of the ground, down into it, and through
 // he drives the point into the ground behind him, gets under it, and tears it up through whoever stands there; it takes him off his feet
 thorn_rip:{button:'r',step:1,len:1.53,low:-.10,hit:.54,cut:.605,flow:.695,again:.885,lunge:[0,.755,.95],surge:[.395,.565],hold:.045,power:.85,l:[[0,.395],[.525,.61],[.83,1.53]],r:[[0,.61],[.865,1.53]],keys:[
  [0,HOME],
  [.18,{y:.62,x:-.06,z:-.16,r:[22,-42,-3],s:[42,-36,4],h:[-34,68,0],RH:g(-.40,.44,-.22),A:a(-166,-20,30)}],
  [.395,{y:.55,x:-.05,z:-.18,r:[26,-46,-4],s:[46,-38,5],h:[-38,72,0],RH:g(-.40,.36,-.24),A:a(-168,-18,44)}],
  [.46,{y:.58,x:-.03,z:-.02,r:[26,-18,-2],s:[46,-42,4],h:[-38,54,0],RH:g(-.42,.38,-.06),A:a(-158,-17,54),LF:f(.21,.52,.22),lp:-10}],
  [.505,{y:.66,x:0,z:.12,r:[20,6,0],s:[36,-22,2],h:[-32,18,0],RH:g(-.30,.56,.34),A:a(-64,-12,76),LF:f(.21,.62,.15),lp:0}],
  [.54,{y:.80,x:.01,z:.18,r:[8,16,0],s:[8,6,-1],h:[-16,-12,0],RH:g(-.03,1.04,.64),A:a(6,22,90),LF:f(.21,.62)}],
  [.585,{y:.86,z:.18,r:[4,19,0],s:[0,10,-1],h:[-10,-18,0],RH:g(.0,1.20,.58),A:a(9,38,92)}],
  [.655,{y:1.08,x:.03,z:.14,r:[-12,28,0],s:[-22,20,-4],h:[4,-30,0],RH:g(.10,1.92,.20),A:a(20,104,100),LF:f(.20,.50,.30),RF:f(-.20,-.16,.34),lp:38,rp:46}],
  [.755,{y:1.10,x:.03,z:.08,r:[-14,26,0],s:[-26,18,-4],h:[8,-28,0],RH:g(.08,1.92,.02),A:a(20,140,104),LF:f(.20,.36,.30),RF:f(-.20,-.14,.28),lp:34,rp:36}],
  [.855,{y:.82,x:.0,z:.0,r:[6,6,0],s:[-4,-2,0],h:[-4,-4,0],RH:g(-.06,1.50,-.02),A:a(14,152,112),LF:f(.21,.34),RF:f(-.23,-.20),lp:0,rp:0}],
  [.955,{y:.74,z:-.03,r:[12,-6,0],s:[8,-14,2],h:[-12,16,0],RH:g(-.16,1.34,-.06),A:a(16,164,124)}],
  [1.115,{y:.72,z:-.07,r:[16,-24,0],s:[28,-30,3],h:[-28,48,0],RH:g(-.36,.86,-.18),A:a(22,204,160)}],
  [1.225,{y:.73,z:-.06,r:[17,-27,0],s:[32,-31,3],h:[-30,52,0],RH:g(-.36,.70,-.14),A:a(24,210,182)}],
  [1.53,{...HOME,A:a(24,212,190)}]]},
 // over his head, off the ground, and down with all of himself behind it. It goes in to the first barbs; he has to break it out
 thorn_bury:{button:'r',step:2,len:1.735,low:-.24,hit:.54,cut:.57,buries:.57,frees:.99,flow:1,again:1.04,lunge:[0,.63,1.25],surge:[.325,.55],hold:.115,power:1,ground:1,l:[[0,.335],[.555,1.06],[1.26,1.735]],r:[[0,.36],[.565,1.005],[1.185,1.735]],keys:[
  [0,{...HOME,y:.80,z:0,r:[2,4,0],s:[-8,2,0],h:[0,-6,0],RH:g(.0,1.52,-.02),A:a(8,146,98),rw:-20}],
  [.18,{y:.70,z:-.12,r:[-4,-6,0],s:[-20,-8,0],h:[12,10,0],RH:g(-.04,1.50,-.10),A:a(0,166,92)}],
  [.325,{y:.72,z:-.10,r:[2,-4,0],s:[-24,-6,0],h:[12,6,0],RH:g(-.04,1.56,-.12),A:a(0,172,90)}],
  [.425,{y:1.20,z:.0,r:[-6,0,0],s:[-26,0,0],h:[8,0,0],RH:g(-.02,2.04,-.02),A:a(0,158,90),LF:f(.19,.26,.52),RF:f(-.20,-.34,.56),lp:24,rp:62}],
  [.49,{y:1.16,z:.08,r:[12,0,0],s:[4,0,0],h:[-8,0,0],RH:g(-.02,1.94,.36),A:a(0,104,90),LF:f(.20,.48,.44),RF:f(-.20,-.34,.48),lp:0}],
  [.54,{y:.74,z:.16,r:[30,2,0],s:[38,2,0],h:[-34,-2,0],RH:g(-.01,1.04,.76),A:a(0,6,90),LF:f(.23,.52,.16),RF:f(-.22,-.40,.20)}],
  [.57,{y:.47,z:.14,r:[38,2,0],s:[52,2,0],h:[-46,-2,0],RH:g(.0,.47,.72),A:a(0,-29,90),LF:f(.25,.52),RF:f(-.22,-.44,.15),rp:52}],
  [.665,{y:.455,r:[39,2,0],s:[54,2,0],h:[-44,-2,0],RH:g(.0,.455,.715),A:a(0,-29.5,90)}],
  [.76,{y:.55,z:.04,r:[32,8,0],s:[42,10,-3],h:[-38,-10,0],RH:g(.03,.52,.70),A:a(-3,-30,86)}],
  [.83,{y:.52,z:.08,r:[34,-8,0],s:[46,-10,3],h:[-36,12,0],RH:g(-.04,.50,.70),A:a(4,-30,95)}],
  [.93,{y:.60,z:-.08,r:[20,2,0],s:[36,2,0],h:[-34,-2,0],RH:g(-.01,.62,.53),A:a(0,-31,90)}],
  [.99,{y:.72,z:-.18,r:[4,-6,0],s:[10,-8,0],h:[-14,8,0],RH:g(-.08,.96,.27),A:a(-6,-16,84),RF:f(-.24,-.42),rp:0}],
  [1.07,{y:.77,x:-.05,z:-.12,r:[-8,-22,-3],s:[-14,-26,5],h:[4,38,0],RH:g(-.28,1.24,.06),A:a(-40,26,62),LF:f(.24,.42,.22),RF:f(-.26,-.44,.20)}],
  [1.185,{y:.78,x:-.07,z:-.14,r:[2,-36,-3],s:[2,-36,6],h:[-6,62,0],RH:g(-.42,1.10,-.08),A:a(-120,6,36),LF:f(.21,.30),RF:f(-.23,-.30),rw:-38}],
  [1.35,{y:.71,x:-.04,z:-.08,r:[18,-32,0],s:[35,-33,3],h:[-30,56,0],RH:g(-.36,.70,-.15),A:a(-158,-28,14)}],[1.735,HOME]]},
 // he heaves it up behind his shoulder until it stands over him and folds up under it; it falls level at his hip while he sinks back, and from there all of him is one line: heel, back, arms, iron. The point goes out flat, a knee off the ground, and he slides on after it
 thorn_lunge:{button:'r',step:3,len:1.55,hit:.54,cut:.61,flow:.79,again:.925,lunge:[0,.72,1.75],surge:[.335,.565],hold:.065,power:.9,l:[[0,.37],[.53,.99],[1.26,1.55]],r:[[0,.625],[.84,1.17],[1.315,1.55]],keys:[
  [0,{...HOME,A:a(24,212,190)}],
  [.12,{y:.74,x:-.04,z:-.14,r:[8,-44,0],s:[14,-32,3],h:[-14,66,0],RH:g(-.42,.98,-.20),A:a(14,172,140)}],
  [.245,{y:.67,x:-.05,z:-.22,r:[6,-60,0],s:[8,-40,4],h:[-8,90,0],RH:g(-.38,1.24,-.30),A:a(-8,122,96)}],
  [.335,{y:.62,x:-.05,z:-.26,r:[10,-64,0],s:[14,-42,4],h:[-12,96,0],RH:g(-.36,1.20,-.36),A:a(-10,114,90)}],
  [.40,{y:.575,x:-.05,z:-.22,r:[16,-60,0],s:[20,-38,4],h:[-20,90,0],RH:g(-.38,1.04,-.24),A:a(-8,58,80),LF:f(.17,.14),lp:0}],
  [.455,{y:.55,x:-.04,z:-.12,r:[22,-46,0],s:[28,-30,2],h:[-32,68,0],RH:g(-.34,.80,-.06),A:a(-3,7,60),LF:f(.17,.52,.17),lp:-14}],
  [.50,{y:.55,x:-.02,z:.12,r:[32,-18,0],s:[36,-10,0],h:[-46,24,0],RH:g(-.18,.74,.50),A:a(-1,-1,28),LF:f(.17,.80,.12),lp:-10}],
  [.54,{y:.53,x:0,z:.30,r:[45,6,0],s:[36,10,0],h:[-58,-12,0],RH:g(-.03,.70,1.0),A:a(0,-5,4),LF:f(.17,.90),lp:0,rp:58,RF:f(-.20,-.44,.20)}],
  [.605,{y:.525,z:.31,r:[46,9,0],s:[37,12,0],h:[-59,-16,0],RH:g(-.02,.67,1.0),A:a(0,-7,0),RF:f(-.20,-.44,.22),rp:60}],
  [.73,{y:.56,x:.02,z:.31,r:[40,14,1],s:[40,11,-1],h:[-52,-18,0],RH:g(.02,.61,.95),A:a(3,-13,3),RF:f(-.24,.04,.28),rp:34}],
  [.86,{y:.65,x:.0,z:.25,r:[25,4,0],s:[33,4,0],h:[-38,-6,0],RH:g(.0,.63,.78),A:a(4,-22,6),RF:f(-.24,.22),rp:0,rw:-14}],
  [.98,{y:.72,z:.22,r:[18,-6,0],s:[28,-8,0],h:[-30,10,0],RH:g(-.06,.68,.66),A:a(-14,-26,8)}],
  [1.17,{y:.75,x:-.02,z:.06,r:[18,-18,0],s:[34,-24,2],h:[-32,40,0],RH:g(-.34,.70,.22),A:a(-86,-30,10),LF:f(.21,.56,.18)}],
  [1.33,{y:.77,z:-.05,r:[16,-25,0],s:[29,-29,3],h:[-28,48,0],RH:g(-.36,.74,-.06),A:a(-142,-31,10),LF:f(.21,.30),RF:f(-.23,-.10),rw:-38}],[1.55,{...HOME,RF:f(-.23,-.27)}]]},
 // ================ both buttons. He heaves the hilt over his head, the iron hangs down beside him, and he drives the point into the stone before his feet; then his shoulder is behind the slab and all of him behind the shoulder. It is held for as long as he likes, and nothing in it stands still: he leans, it gives, he leans again
 thorn_guard:{guard:1,button:'r',step:0,len:2.0,low:-.24,hit:.15,cut:.17,buries:.15,frees:9,flow:1.75,again:1.75,lunge:[0,.2,0],surge:[.06,.15],hold:.05,power:.7,ground:1,l:[[0,.05],[.15,2]],r:[[0,.06],[.17,.86],[.96,2]],keys:[
  [0,{...HOME,y:.84,z:-.02}],
  [.05,{y:.92,x:-.02,z:-.02,r:[4,-24,0],s:[0,-20,2],h:[-6,36,0],RH:g(-.34,1.42,.04),A:a(-140,-62,10)}],
  [.10,{y:.99,x:.0,z:.02,r:[-2,-6,0],s:[-12,-4,0],h:[-4,8,0],RH:g(-.16,1.66,.30),A:a(-30,-84,6),LF:f(.20,.34,.27),lp:10,RF:f(-.24,-.34,.19),rp:24}],
  [.15,{y:.70,x:.02,z:.02,r:[20,8,0],s:[28,10,-3],h:[-30,-16,0],RH:g(-.06,1.38,.26),A:a(0,-67,4),LF:f(.20,.36),lp:0,RF:f(-.25,-.44,.16),rp:22,lw:10,rw:-30}],
  [.21,{y:.665,x:.02,z:-.03,r:[18,12,0],s:[23,16,-5],h:[-26,-26,0],RH:g(-.06,1.33,.20),A:a(2,-65,5)}],
  [.34,{y:.70,x:.02,z:-.02,r:[16,10,0],s:[20,14,-4],h:[-24,-22,0],RH:g(-.06,1.36,.22),A:a(2,-66,4),LF:f(.20,.36),RF:f(-.25,-.44,.16),lp:0,rp:22,lw:10,rw:-30}],
  [.52,{y:.675,x:.03,z:.02,r:[19,13,1],s:[24,17,-6],h:[-26,-28,2],RH:g(-.05,1.345,.24),A:a(3,-67,2)}],
  [.70,{y:.705,x:.015,z:-.03,r:[15,8,-1],s:[19,12,-3],h:[-24,-18,-1],RH:g(-.065,1.365,.205),A:a(1,-65,6)}],
  [.90,{y:.67,x:.03,z:.025,r:[20,13,1],s:[25,17,-6],h:[-28,-28,2],RH:g(-.05,1.34,.245),A:a(3,-67.5,2),RF:f(-.26,-.42,.24),rp:26}],
  [1.02,{y:.70,x:.02,z:-.01,r:[16,10,0],s:[21,14,-4],RH:g(-.06,1.36,.22),A:a(1.5,-66,4),RF:f(-.26,-.47,.16),rp:24}],
  [1.22,{y:.67,x:.03,z:.02,r:[20,14,1],s:[25,18,-6],h:[-27,-30,2],RH:g(-.05,1.34,.24),A:a(3,-67.5,2)}],
  [1.44,{y:.70,x:.015,z:-.03,r:[16,8,-1],s:[20,12,-3],h:[-24,-18,-1],RH:g(-.065,1.365,.205),A:a(1,-65,6)}],
  [1.66,{y:.67,x:.03,z:.02,r:[20,13,1],s:[25,17,-6],h:[-27,-28,2],RH:g(-.05,1.34,.24),A:a(3,-67,2)}],
  [1.80,{y:.70,x:.02,z:-.02,r:[16,10,0],s:[20,14,-4],h:[-24,-22,0],RH:g(-.06,1.36,.22),A:a(2,-66,4),LF:f(.20,.36),RF:f(-.25,-.44,.16),lp:0,rp:22,lw:10,rw:-30}],[2.0,HOME]]},
 // out of the guard. He sinks under it once more, and then legs, back, shoulder and slab go forward as one: the iron ploughs through the snow and through whoever leans on it, and he runs after it until it lets him
 thorn_shove:{...SHOVE,keys:[[0,{...EL,y:.70,x:.02,z:-.02,r:[16,10,0],s:[20,14,-4],h:[-24,-22,0],RH:g(-.06,1.36,.22),A:a(2,-66,4),LF:f(.20,.36),RF:f(-.25,-.44,.16),lp:0,rp:22,lw:10,rw:-30}],...SHOVED(0)]},
 // the same after a blow that it has caught: that goes through iron, shoulder and back down to his heel, once, twice, and the third time he throws it all back
 thorn_answer:{...SHOVE,len:SHOVE.len+.10,hit:SHOVE.hit+.10,cut:SHOVE.cut+.10,flow:SHOVE.flow+.10,again:SHOVE.again+.10,surge:SHOVE.surge.map(t=>t+.10),lunge:[.12,.54,1.2],l:SHOVE.l.map((q,i)=>[i?q[0]+.10:0,q[1]+.10]),r:SHOVE.r.map((q,i)=>[i?q[0]+.10:0,q[1]+.10]),keys:[[0,{...EL,y:.70,x:.02,z:-.02,r:[16,10,0],s:[20,14,-4],h:[-24,-22,0],RH:g(-.06,1.36,.22),A:a(2,-66,4),LF:f(.20,.36),RF:f(-.25,-.44,.16),lp:0,rp:22,lw:10,rw:-30}],
  [.03,{y:.655,x:-.03,z:-.22,r:[-2,16,5],s:[-2,18,-10],h:[8,-30,-6],RH:g(-.12,1.33,.0),A:a(-3,-59,16),RF:f(-.26,-.56,.16)}],
  [.065,{y:.70,x:.04,z:-.12,r:[16,6,-4],s:[20,8,3],h:[-22,-10,6],RH:g(-.02,1.37,.12),A:a(5,-65,-6)}],
  [.10,{y:.655,x:-.01,z:-.19,r:[6,14,3],s:[10,17,-8],h:[-6,-28,-4],RH:g(-.10,1.32,.05),A:a(-1,-61,11)}],...SHOVED(.10)]},
 // ================ relics. The ember step: down along the iron, which trails behind him, and gone
 thorn_step:{relic:1,button:'r',step:0,len:.80,gone:[.075,.165],hit:.19,cut:.22,flow:.30,again:.30,hold:.04,power:.6,air:1,l:[[.17,.8]],r:[[.17,.8]],keys:[[0,{...HOME,y:.74,z:.04,r:[24,-16,0],s:[28,-18,2],h:[-40,34,0]}],
  [.045,{y:.60,z:.12,r:[42,-10,0],s:[32,-14,0],h:[-56,24,0],RH:g(-.35,.64,.02),A:a(-172,-22,8),LF:f(.20,.60,.17),RF:f(-.22,-.50,.23),rp:52}],
  [.08,{y:.56,z:.24,r:[54,-8,0],s:[28,-12,0],h:[-60,20,0],RH:g(-.33,.60,.18),A:a(-176,-18,6),LF:f(.20,.78,.16),RF:f(-.22,-.58,.27),rp:62}],
  [.17,{y:.57,z:.08,r:[34,-20,0],s:[36,-22,2],h:[-48,42,0],RH:g(-.38,.68,-.06),A:a(-164,-24,10),LF:f(.21,.58),RF:f(-.24,-.44,.19),rp:46}],
  [.22,{y:.54,z:.02,r:[27,-26,0],s:[30,-28,3],h:[-38,52,0],RH:g(-.38,.70,-.16),A:a(-156,-26,10),LF:f(.21,.50)}],
  [.32,{y:.60,z:-.01,r:[24,-26,0],s:[28,-30,3],h:[-32,52,0]}],[.80,HOME]]},
 // the stagger ring: the hilt over his head, up on his toes, and the point goes into the ground between his feet with all his weight hanging on it
 thorn_ring:{relic:1,button:'r',step:0,len:1.36,low:-.24,hit:.27,cut:.28,buries:.27,frees:.72,flow:.80,again:.80,surge:[.10,.27],hold:.09,power:1,ground:1,l:[[0,.12],[.27,.76],[.98,1.36]],r:[[0,.12],[.27,.84],[1.10,1.36]],keys:[[0,{...HOME,y:.84}],
  [.08,{y:.92,x:-.02,z:-.04,r:[6,-24,0],s:[6,-20,2],h:[-10,36,0],RH:g(-.34,1.36,.02),A:a(-140,-56,10)}],
  [.17,{y:1.05,x:.0,z:.0,r:[-6,-4,0],s:[-18,-4,0],h:[8,6,0],RH:g(-.12,1.72,.24),A:a(-30,-85,6),LF:f(.22,.16,.30),lp:24,RF:f(-.24,-.12,.34),rp:36,rw:-20}],
  [.225,{y:1.02,x:.0,z:.02,r:[2,0,0],s:[-4,0,0],h:[-6,0,0],RH:g(-.08,1.68,.30),A:a(0,-84,2),LF:f(.24,.18,.26),RF:f(-.26,-.12,.28)}],
  [.27,{y:.60,x:.0,z:.02,r:[16,0,0],s:[14,0,0],h:[-14,0,0],RH:g(-.03,1.32,.34),A:a(0,-76,0),LF:f(.30,.20),RF:f(-.32,-.20),lp:0,rp:0,lw:22,rw:-30}],
  [.32,{y:.555,x:.0,z:.0,r:[19,0,0],s:[20,0,0],h:[4,0,0],RH:g(-.03,1.26,.34),A:a(0,-74,0)}],
  [.46,{y:.58,x:.0,z:.0,r:[17,0,0],s:[17,0,0],h:[-4,0,0],RH:g(-.03,1.28,.33),A:a(0,-75,0)}],
  [.62,{y:.64,x:-.01,z:-.02,r:[14,-4,0],s:[14,-6,0],h:[-18,8,0],RH:g(-.05,1.32,.30),A:a(-4,-75,4)}],
  [.78,{y:.80,x:-.03,z:-.04,r:[8,-18,0],s:[10,-18,2],h:[-14,30,0],RH:g(-.30,1.36,.12),A:a(-90,-70,10),LF:f(.24,.26),lw:8,rw:-34}],
  [.98,{y:.79,x:-.03,z:-.06,r:[13,-26,0],s:[24,-30,3],h:[-24,50,0],RH:g(-.36,.96,-.08),A:a(-150,-42,10),LF:f(.21,.30),RF:f(-.24,-.25,.17)}],[1.36,{...HOME}]]},
 // out of a sprint: the foot goes out in front, and the iron, which wants to go on, drags round behind his hip and hauls him down on to it
 thorn_skid:{relic:1,mute:1,button:'r',step:0,len:.80,low:.02,hit:.10,cut:.12,flow:.12,again:.12,surge:[0,.10],hold:0,power:.3,ground:1,l:[],r:[],keys:[[0,HOME]/* from there, or the arm finds another way round and unwinds at the end */,[.04,{y:.78,z:-.06,r:[14,-20,0],s:[20,-20,2],h:[-26,34,0],RH:g(-.40,.77,-.12),A:a(-156,-24,9),LF:f(.17,.40,.20),lp:-18,RF:f(-.20,-.34,.24),rp:36,rw:-20}],
  [.10,{y:.70,x:-.03,z:-.20,r:[-8,-14,-2],s:[2,-18,0],h:[0,26,0],RH:g(-.46,.76,-.06),A:a(-142,-18,10),LF:f(.19,.42,.15),lp:-14,RF:f(-.23,-.26,.18),rp:20,rw:-34}],
  [.21,{y:.63,x:-.03,z:-.19,r:[-4,-10,-2],s:[16,-14,0],h:[-16,20,0],RH:g(-.48,.66,.0),A:a(-128,-14,10),LF:f(.19,.43,.145),lp:-8,RF:f(-.23,-.27,.15),rp:8}],
  [.36,{y:.70,x:-.02,z:-.06,r:[12,-18,0],s:[24,-24,2],h:[-28,38,0],RH:g(-.42,.66,-.05),A:a(-140,-22,10),LF:f(.20,.38),lp:0,RF:f(-.23,-.27),rp:0,rw:-38}],
  [.54,{y:.79,x:-.02,z:-.02,r:[14,-24,0],s:[21,-29,3],h:[-22,47,0],RH:g(-.36,.74,-.10),A:a(-152,-30,10),LF:f(.21,.32)}],[.80,HOME]]},
 // THE KNEEL with it (the Hanged Man's Hand): the left hand lets go of the hilt, goes up, and he drops on the left knee and drives it into the ground; the right keeps the iron, which lies out behind him. left: how firmly the left hand holds the hilt
 // the fist is on the ground from .42 to 1.30, at [.19,.09,.46] before him, as in `kneel`
 thorn_kneel:{relic:1,side:'left',button:'r',step:0,len:2.10,low:.02,hit:.42,cut:.50,flow:1.30,again:1.30,surge:[.31,.42],hold:.07,power:1,ground:1,left:[[0,1],[.02,1],[.13,0],[1.42,0],[1.70,1]],l:[[0,.06],[.42,1.34],[1.80,2.10]],r:[[.36,1.50],[1.92,2.10]],keys:[[0,{...HOME,LH:[.0,.80,.10,0],Ld:[.60,.50,.50],LD:1}],
  [.13,{y:.86,x:-.02,z:-.05,r:[4,-12,1],s:[8,-12,2],h:[-6,24,0],RH:g(-.40,.78,-.16),A:a(-156,-26,10),LH:[.40,1.18,.22,1],Ld:[.60,.75,.20],LF:f(.18,.02,.15),lp:10,RF:f(-.20,-.02,.19),rp:6,rw:-16}],
  [.25,{y:.93,x:-.02,z:-.01,r:[-4,4,2],s:[-8,8,4],h:[10,-4,0],RH:g(-.44,.84,-.14),A:a(-154,-22,10),LH:[.34,1.78,.08,1],LF:f(.16,-.20,.19),lp:28,RF:f(-.18,.28,.21),rp:-10,rw:-8}],
  [.31,{y:.94,x:-.02,z:.02,r:[-4,6,2],s:[-10,10,4],h:[12,-8,0],RH:g(-.45,.86,-.13),A:a(-154,-21,10),LH:[.33,1.80,.10,1],LF:f(.15,-.28,.21),lp:36,RF:f(-.17,.36,.17),rp:-6}],
  [.37,{y:.74,x:.0,z:.02,r:[20,0,0],s:[14,-2,0],h:[-6,-2,0],RH:g(-.47,.76,-.10),A:a(-154,-16,8),LH:[.28,1.0,.52,1],LF:f(.15,-.50,.19),lp:48,RF:f(-.17,.36),rp:0}],
  [.42,{y:.42,x:.03,z:.05,r:[38,-14,0],s:[40,-16,0],h:[-30,18,0],RH:g(-.48,.52,-.06),A:a(-152,-8,6),LH:[.19,.09,.46,1],Ld:[.92,.03,.32],LF:f(.15,-.68,.16),lp:62}],
  [.47,{y:.385,x:.03,z:.06,r:[41,-16,0],s:[46,-18,0],h:[-36,20,0],RH:g(-.48,.46,-.08),A:a(-152,-9,6)}],
  [.56,{y:.415,x:.03,z:.05,r:[39,-14,0],s:[41,-16,0],h:[-56,18,0],RH:g(-.48,.50,-.06),A:a(-152,-10,6)}],
  [.74,{y:.40,x:.035,z:.06,r:[40,-15,1],s:[44,-18,1],h:[-62,18,0],RH:g(-.48,.47,-.07),A:a(-152,-10,6)}],
  [.94,{y:.415,x:.03,z:.05,r:[39,-14,0],s:[41,-15,0],h:[-66,16,0],RH:g(-.48,.50,-.06),A:a(-152,-10,6)}],
  [1.14,{y:.40,x:.03,z:.06,r:[40,-15,1],s:[43,-17,1],h:[-66,17,0],RH:g(-.48,.48,-.07),A:a(-152,-10,6)}],
  [1.30,{y:.43,x:.02,z:.05,r:[37,-13,0],s:[40,-14,0],h:[-62,16,0],RH:g(-.47,.52,-.07),A:a(-152,-12,6),LH:[.19,.09,.46,1]}],
  [1.46,{y:.60,x:.0,z:.03,r:[27,-14,0],s:[34,-16,0],h:[-40,22,0],RH:g(-.44,.60,-.09),A:a(-153,-18,8),LH:[.10,.46,.30,1],Ld:[.50,.40,.40],LF:f(.16,-.56,.19),lp:48}],
  [1.70,{y:.77,x:-.01,z:-.02,r:[15,-22,0],s:[23,-26,2],h:[-36,42,0],RH:g(-.38,.72,-.12),A:a(-155,-29,10),LH:[.0,.70,.10,0],LF:f(.19,.10,.18),lp:8,RF:f(-.20,.20,.17),rw:-20}],[2.10,HOME]]},
 // THE STAMP with it: the iron goes up over his shoulder with the knee and stands there; as the heel comes down it falls past his right side and lies far out behind him along the ground
 thorn_stomp:{relic:1,button:'r',step:0,len:1.95,low:.02,hit:.60,cut:.70,flow:1.20,again:1.20,surge:[.50,.60],hold:.09,power:1,ground:1,l:[[0,.42],[1.62,1.95]],r:[[0,.06],[.60,1.50],[1.72,1.95]],keys:[[0,{...HOME,y:.82}],
  [.11,{y:.72,x:.04,z:-.06,r:[20,-26,-4],s:[24,-26,-2],h:[-22,46,0],RH:g(-.38,.72,-.16),A:a(-158,-24,10),LF:f(.15,.0),RF:f(-.20,.06,.16),rp:14,lw:14,rw:-20}],
  [.23,{y:.93,x:.07,z:-.05,r:[-2,-18,-5],s:[-4,-18,-4],h:[4,32,0],RH:g(-.40,1.22,-.02),A:a(-150,20,16),LF:f(.14,-.02,.15),lp:8,RF:f(-.16,.26,.56),rp:16,rw:-8}],
  [.33,{y:1.03,x:.07,z:-.06,r:[-12,-14,-6],s:[-14,-14,-5],h:[20,24,0],RH:g(-.30,1.62,.04),A:a(-146,58,16),LF:f(.14,-.02,.20),lp:28,RF:f(-.13,.34,.81),rp:-8}],
  [.46,{y:1.06,x:.06,z:-.04,r:[-14,-16,-6],s:[-18,-17,-5],h:[30,28,0],RH:g(-.27,1.70,.02),A:a(-150,64,16),LF:f(.14,-.03,.215),lp:33,RF:f(-.13,.35,.87),rp:-16}],
  [.545,{y:.95,x:.02,z:.02,r:[6,-8,0],s:[-6,-10,0],h:[12,16,0],RH:g(-.42,1.50,.10),A:a(-118,38,10),LF:f(.15,-.16,.21),lp:34,RF:f(-.13,.32,.52),rp:-10}],
  [.60,{y:.67,x:-.01,z:.02,r:[24,-8,0],s:[16,-12,0],h:[-8,20,0],RH:g(-.52,.98,.08),A:a(-128,4,6),LF:f(.18,-.44,.17),lp:32,lw:20,RF:f(-.12,.24),rp:0,rw:-6}],
  [.66,{y:.56,x:-.02,z:.02,r:[32,-14,0],s:[32,-22,0],h:[-14,36,0],RH:g(-.52,.64,-.06),A:a(-146,-12,6),LF:f(.19,-.52,.17),lp:36}],
  [.74,{y:.59,x:-.02,z:.02,r:[30,-13,0],s:[28,-20,0],h:[-24,34,0],RH:g(-.52,.68,-.05),A:a(-146,-9,6)}],
  [.84,{y:.50,x:-.02,z:.02,r:[33,-15,1],s:[35,-23,1],h:[-24,38,0],RH:g(-.52,.56,-.07),A:a(-148,-12,6)}],
  [.97,{y:.545,x:-.02,z:.02,r:[30,-14,0],s:[30,-21,0],h:[-40,34,0],RH:g(-.51,.58,-.07),A:a(-148,-12,6)}],
  [1.16,{y:.56,x:-.02,z:.02,r:[29,-15,0],s:[29,-22,0],h:[-42,36,0],RH:g(-.50,.58,-.08),A:a(-149,-13,7)}],
  [1.42,{y:.74,x:-.02,z:-.01,r:[19,-21,0],s:[24,-26,2],h:[-30,44,0],RH:g(-.42,.70,-.12),A:a(-153,-24,9),LF:f(.20,-.10,.20),lp:18,lw:8}],
  [1.66,{y:.80,x:-.02,z:-.04,r:[13,-25,0],s:[20,-29,3],h:[-22,49,0],RH:g(-.36,.75,-.12),A:a(-156,-31,10),LF:f(.21,.30),lp:0,lw:4,RF:f(-.20,.0,.17),rp:8,rw:-24}],[1.95,HOME]]},
 // ================ both hands under it, and a heave: the hilt comes up first, the point stays in the snow as long as it can
 pickup_two:{len:1.30,pick:.34,flow:.98,again:.98,at:[-.10,.42],keys:[
  [0,{...EL,y:.92,x:0,z:0,r:[6,0,0],s:[20,0,0],h:[-10,0,0],RH:g(-.16,.80,.26),A:a(-60,-30,10),LF:f(.17,.08),RF:f(-.18,-.02)}],
  [.16,{y:.66,z:-.08,r:[30,-4,0],s:[44,-6,0],h:[-30,4,0],RH:g(-.13,.36,.34),A:a(-68,-8,4),RF:[-.19,.15,-.08,1],rp:14}],
  [.31,{y:.45,z:-.10,r:[42,-6,0],s:[66,-8,0],h:[-40,6,0],RH:g(-.10,.10,.42),A:a(-70,-2,0),RF:[-.19,.175,-.10,1],rp:28}],
  [.42,{y:.45,z:-.12,r:[41,-6,0],s:[65,-8,0],h:[-34,6,0],RH:g(-.10,.11,.41),A:a(-70,-3,0)}],
  [.60,{y:.60,z:-.18,r:[24,-12,0],s:[46,-16,2],h:[-32,16,0],RH:g(-.18,.40,.34),A:a(-76,-15,6),RF:f(-.21,-.16,.17),rp:8}],
  [.78,{y:.74,z:-.14,r:[10,-22,0],s:[22,-26,3],h:[-20,36,0],RH:g(-.34,.82,.10),A:a(-104,-30,10),RF:f(-.23,-.27),rp:0,LF:f(.20,.22,.19)}],
  [.98,{y:.77,x:-.02,z:-.08,r:[16,-27,0],s:[30,-31,3],h:[-28,52,0],RH:g(-.36,.74,-.09),A:a(-148,-31,10),LF:f(.21,.30),rw:-38,lw:4}],
  [1.30,HOME]]}};
export const twohand=(THREE,node,names,S,arm,idle,put,CLIPS)=>{
 const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Qn=()=>new THREE.Quaternion(),D=Math.PI/180,TAU=2*Math.PI,cl=(x,p=0,q=1)=>Math.max(p,Math.min(q,x)),ss=(p,q,x)=>{x=cl((x-p)/(q-p));return x*x*(3-2*x)},wp=n=>V().setFromMatrixPosition(node[n].matrixWorld),wq=n=>node[n].getWorldQuaternion(Qn());
 const bind=[];node.root.traverse(b=>bind.push([b,b.position.clone(),b.quaternion.clone()]));const back=()=>{for(const [b,p,q] of bind){b.position.copy(p);b.quaternion.copy(q);}node.root.updateMatrixWorld(true)};back();
 const ARMS=['RightArm','RightForeArm','RightHand','LeftArm','LeftForeArm','LeftHand'],I=ARMS.map(n=>names.indexOf(n)),REST=node.hand_r.quaternion.clone(),Y=V(0,1,0),frame=n=>wq(n);
 // arms round the hilt: c where the right fist is, az el roll the blade in the world. The body stays as it stands
 const say={};const round=(c,[az,el,roll],mem,name)=>{const z=az*D,b=V(Math.sin(z)*Math.cos(el*D),Math.sin(el*D),Math.cos(z)*Math.cos(el*D));c=c.clone();c.y=Math.max(c.y,.10);const low=.05;if(c.y+b.y*TIP<low){const y=(low-c.y)/TIP,r=Math.hypot(b.x,b.z)||1,q=Math.sqrt(1-y*y)/r;b.set(b.x*q,y,b.z*q);}
  const cF=wq('Spine2').multiply(B.clone().invert()),el_=(s,v)=>wp(s+'Arm').add(V(...v).applyQuaternion(cF)),r=arm('Right','hand_r',c,b,mem.r??={},el_('Right',[-.6,-.5,-.1])),x=V(Math.cos(z),0,-Math.sin(z));x.addScaledVector(b,-x.dot(b)).normalize().applyAxisAngle(b,roll*D);const sq=wq('RightHand').invert().multiply(Qn().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,b,x.clone().cross(b)))),l=arm('Left','hand_l',wp('hand_r').addScaledVector(b,-LEFT),b,mem.l??={},el_('Left',[.6,-.5,-.1]));const q=say[name]??=[0,0,0];q[0]=Math.max(q[0],r.miss);q[1]=Math.max(q[1],l.miss);q[2]=Math.max(q[2],r.wrist,l.wrist);return sq};
 const B=wq('Spine2'),out={},take=(h,sq)=>({q:names.map(n=>node[n].quaternion.clone()),h:h.clone(),sq});
 // how he carries it. Standing: set by hand (STAND). Walking and running: the legs and the back of gait.mjs, and here the arms. The fists hang low behind his right hip and ride on his step, a little late, for it is heavy; the point runs behind him along the ground
 const M0=grabbed(THREE,node,names,S,arm,idle,Object.fromEntries(Object.entries(STAND).map(([n,m])=>[n,{...m,two:LEFT,long:TIP,fps:30}]))),I0=M0.two_idle,home=I0.frames[0];back();
 const carry={two_walk:ph=>{const u=Math.sin(ph*2*TAU-1.2),w=Math.sin(ph*TAU-.5);return[[-.36+.02*w,.75+.022*u,-.17+.035*w],[-160+5*w,-32+2.0*u,8]]},two_run:ph=>{const u=Math.sin(ph*2*TAU-1.3),w=Math.sin(ph*TAU-.6);return[[-.37+.025*w,.74+.034*u,-.20+.05*w],[-164+6*w,-30+3.4*u,8]]},two_sprint:ph=>{const u=Math.sin(ph*2*TAU-1.3),w=Math.sin(ph*TAU-.6);return[[-.40+.03*w,.74+.04*u,-.10+.09*w],[-172+8*w,-17+5*u,8]]}},anchor=()=>wp('Spine2').lerp(wp('Hips'),.45);
 out.two_idle={at:t=>I0.frames[Math.round(t/I0.len*(I0.frames.length-1))],len:I0.len,fps:30,loop:1,torch:0,own:[],extra:{}};
 for(const n of ['two_walk','two_run','two_sprint']){const c=CLIPS[n],fps=c.fps,N=Math.round(c.len*fps),l=[],mem={},m0=V();for(let j=0;j<N;j++){put({...c.at(j/N*c.len),sq:null});m0.add(anchor())}m0.divideScalar(N);for(let j=-10;j<N;j++){const ph=((j/N)%1+1)%1,p=c.at(ph*c.len);put({...p,sq:null});const [o,d]=carry[n](ph),v=anchor().sub(m0).multiplyScalar(.7).add(V(...o)),sq=round(v,d,mem,n);if(j>=0)l.push(take(p.h,sq));back()}l.push(l[0]);
  out[n]={...c,at:t=>l[Math.round(t/c.len*N)],torch:0,extra:{}};}
 // his hands where he stands with it, for what begins or ends there
 const at0=()=>[V(...HOME.RH),HOME.A.slice(0,3)];
 // in the middle of something else. roll: he goes over it as over an axle, the blade trails beside him. hit: it is knocked aside and he holds on. The rest: something stronger has him, one hand lets go; when and when it comes back
 
 const loose={seized:[[0,1],[.10,1],[.2,0]],held:[[0,0]],thrown:[[0,0]],knocked_flying:[[0,1],[.10,1],[.24,0]],land_hard:[[0,0]],rise:[[0,0],[1.10,0],[1.42,1]],pulled:[[0,0]],crushed:[[0,0]],death:[[0,1],[.30,1],[.55,0]],drop_land:[[0,0],[1.45,0],[1.86,1]],flung_land:[[0,0]],torn_land:[[0,0],[.62,0],[1.02,1]]},step=(L,t)=>{let v=L[0][1];for(let k=1;k<L.length;k++)v+= (L[k][1]-L[k-1][1])*ss(L[k-1][0],L[k][0],t);return v};
 for(const n of ['roll','hit',...Object.keys(loose)]){const c=CLIPS[n];if(!c)continue;const fps=c.fps||30,N=Math.round(c.len*fps),l=[],mem={},m2={};for(let j=0;j<=N;j++){const t=j/N*c.len,p=c.at(Math.min(t,c.len-1e-4));put({...p,sq:null});let sq=REST.clone();
   if(n==='roll'){const f=t/c.len,ch=wp('Spine2'),hp=wp('Hips'),m=ch.clone().lerp(hp,.35),fw=V(0,0,1).applyQuaternion(wq('Spine2').multiply(B.clone().invert())),k=ss(0,.36,f)*(1-ss(.60,1,f)),[hc,hd]=at0(),g=m.addScaledVector(fw,.26).add(V(-.30,0,0));g.y=Math.max(g.y,.20);g.lerp(hc,1-k);sq=round(g,[hd[0]+(-126-hd[0])*k,hd[1]+(3-hd[1])*k,hd[2]*(1-k)],mem,n);}
   else if(n==='hit'){const k=ss(0,.09,t)*(1-ss(.18,.48,t)),[g,d]=at0(),m=wp('Spine2');sq=round(V(m.x-.30,.88+.12*k,m.z-.06).lerp(g,.3),[d[0]+26*k,d[1]+20*k,d[2]],mem,n);}
   else{const b=Y.clone().applyQuaternion(wq('hand_r')),g=wp('hand_r'),el=Math.asin(cl(b.y,-1,1))/D,az=Math.atan2(b.x,b.z)/D,own=take(p.h,REST.clone());const w=step(loose[n],t);/* longer than his longsword: the point is kept out of the ground here as well */if(g.y+b.y*TIP<.04){const y=(.04-g.y)/TIP,r=Math.hypot(b.x,b.z)||1,q=Math.sqrt(1-Math.min(.98,y*y))/r;const e=V(b.x*q,y,b.z*q).normalize();arm('Right','hand_r',g,e,mem.o??={},wp('RightForeArm'));for(const i of I)own.q[i].copy(node[names[i]].quaternion);}
    if(w>0){const [hg,hd]=at0();if(n==='rise'||n==='death'&&t<.3||n==='seized'&&t<.02){sq=round(hg,hd,m2,n);}else{const l1=arm('Left','hand_l',wp('hand_r').addScaledVector(Y.clone().applyQuaternion(wq('hand_r')),-LEFT),Y.clone().applyQuaternion(wq('hand_r')),m2.l??={},wp('LeftForeArm'));if(l1.miss>.03)say[n]=[0,l1.miss,l1.wrist];}
     const full=take(p.h,sq);for(const i of I)own.q[i].slerp(full.q[i],w);own.sq.slerp(full.sq,w);}l.push(own);back();continue;}
   l.push(take(p.h,sq));back();}
  out['two_'+n]={at:t=>l[Math.min(N,Math.round(t/c.len*N))],len:c.len,fps,loop:c.loop,torch:0,only:[...ARMS,'hand_r'],own:[],extra:{part:true,...(loose[n]?{left:loose[n]}:{})}};}
 for(const [n,[r,l,w]] of Object.entries(say))console.log('two hands on it, '+n+': right misses',(r*100).toFixed(1),'left',(l*100).toFixed(1),'cm, wrist up to',(w/D).toFixed(0));
 // the strikes. They begin and end as he stands
 const M=Object.fromEntries(Object.entries(THORN).map(([n,m])=>[n,{...m,two:LEFT,long:TIP,fps:120,events:[]}])),made=grabbed(THREE,node,names,S,arm,idle,M);
 for(const [n,m] of Object.entries(THORN)){const N=Math.round(m.len*120),d=.16,l=made[n].frames.map((p,i)=>{const w=ss(m.len-d,m.len-1/120,i/120);return{q:p.q.map((q,k)=>q.clone().slerp(home.q[k],w)),h:p.h.clone().lerp(home.h,w),sq:p.sq.clone().slerp(home.sq,w)}});
  const az=t=>{const k=m.keys,i=Math.max(0,k.findIndex(x=>x[0]>=t)-1),a=k.slice(0,i+1).findLast(x=>x[1].A)[1].A,n=k.slice(i+1).find(x=>x[1].A),h=([z,e])=>Math.cos(e*D)<0?z+180:z;return Math.round(h(a)+(h(n[1].A)-h(a))*cl((t-k[i][0])/(n[0]-k[i][0])))},chest=t=>{const k=m.keys,v=k.map(x=>x[1]),y=(j,q)=>{for(;j>=0;j--)if(v[j][q])return v[j][q][1];return 0},i=Math.max(1,k.findIndex(x=>x[0]>=t)),u=cl((t-k[i-1][0])/(k[i][0]-k[i-1][0])),w=j=>y(j,'r')+y(j,'s');return Math.round(w(i-1)+(w(i)-w(i-1))*u)},hitat=m.buries||m.hit;
  out[n]={at:t=>l[Math.round(t/m.len*N)],len:m.len,fps:120,torch:0,fade:m.pick?.10:m.guard?.05:.13,raise:[m.len-.10,m.len-.02],own:m.mute?[]:m.pick?[{t:m.pick,name:'takes',side:'right'}]:[...(m.guard||m.relic?[]:[{t:m.hit,name:'strike_hits',side:'right'}]),...[['left',m.l],['right',m.r]].flatMap(([side,q])=>q.filter(([t])=>t>0).map(([t])=>({t,name:'foot_down',side}))),{t:hitat,name:'impact',side:m.side||'right',strength:m.power,hold:m.hold,on:m.air?'air':m.ground?'ground':'body'},...(m.buries?[{t:m.buries,name:'buries',side:'right'},...(m.frees<m.len?[{t:m.frees,name:'frees',side:'right'}]:[])]:[])].sort((a,b)=>a.t-b.t),timing:m.pick?{takes:m.pick,free:m.flow,end:m.len}:{wind:m.surge?.[0]??.03,hit:m.hit,cut:m.cut,...(m.buries?{buries:m.buries,frees:m.frees}:{}),dodge:+((m.frees??m.cut)+.05).toFixed(3),move:+(m.again+.10).toFixed(3),chain:m.again,end:m.len},lunge:m.lunge&&{from:m.lunge[0],to:m.lunge[1],metres:m.lunge[2]},
   extra:{hand:'both',...(m.left?{left:m.left}:{}),...(m.pick?{}:{flare:m.button==='r'?2.6:1.9,side:[az(.12),az(m.flow)],turned:[chest(.12),chest(m.flow)],...(m.gone?{gone:m.gone}:{}),surge:m.surge,plant:{l:m.l,r:m.r},...(m.mute?{}:{impact:{t:hitat,hold:m.hold,strength:m.power,on:m.air?'air':m.ground?'ground':'body'}})}),weapon:m.pick?null:'thornblade',...(m.pick?{at:m.at}:{button:m.button,step:m.step}),flow_from:m.flow,again_from:m.again}};}
 back();return out};
