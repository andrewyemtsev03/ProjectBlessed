// The Giant's Bone: both his arms are huge, of bone and sinew, and what he holds is as long as a wagon. His body stays a man's. How he bears it when it comes (bone_grow), how he stands under it (bone_idle), and the slow crushing blows.
// The poses are made for the GIANT's arm (its lengths and its fist from game/vista/assets/relics/bone, hold.giant), written onto the turns of his own bones: whoever hangs the giant's arm on those turns has the fist and the blade exactly where they are set here. His own thin arm would not reach them; it is not seen while the bone holds him.
// Every blow: the body goes first and winds itself up, the blade follows late, crosses in three or four pictures, and takes him with it.
//   A    the blade [azimuth (+ his left), height, 0, 1] in the world. Behind him and over his head it goes on past 90: [180,150] is the same as [0,30]
//   size how grown the arm is at a time of the clip (wear.js: grow)
import {grabbed} from './grabbed.mjs';
// how far the point is from the fist, grown and his own (assets/relics/bone: extras.tip)
const TT=.26,HB=.29,HF=.2,HK=.5;
export const TIP=5.87,LEFT={torch:[3.52,.514],dagger:[2.67,.358]};
const g=(x,y,z)=>[x,y,z,1],a=(az,el)=>[az,el,0,1],f=(x,z,y=.135)=>[x,y,z,1],cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)};
const ARMS={dw:1,LD:1,Re:[-.35,-.35,-.6],Le:[.35,-.35,-.6]};
// wide and low, the arms spread, the left foot in front; the blade is held out to his right, off the ground, the torch up on the left
const HOME={...ARMS,y:.72,x:.02,z:-.03,r:[13,-20,0],s:[20,-12,2],h:[-22,30,0],RH:g(-1.42,.93,-.22),A:a(-104,-3.5),LH:g(1.22,1.42,.38),Ld:[.52,.85,.08],LF:f(.44,.34),RF:f(-.44,-.38),lp:0,rp:0,lw:10,rw:-40};
const over=k=>({...k,A:a(k.A[0]+180,180-k.A[1])});
// Where a blow leaves him, and the next one takes him up. H: as he stands. S: the sweep has thrown him round. G: the blade lies in the ground before him. T: the torch does. U: the torch's swing has thrown him round the other way. W: both lie in the ground.
// where the sweep has thrown him: the blade far round on his left, he twisted after it, the right foot has had to come along
const SWEPT={y:.70,x:.10,z:.10,r:[16,46,-4],s:[20,40,-6],h:[-14,-42,0],RH:g(.98,1.08,1.02),A:a(128,3),LH:g(.55,1.35,-1.22),Ld:[.25,.85,-.45],LF:f(.42,.42),RF:f(-.26,.30),lp:0,rp:0,lw:26,rw:14,Re:[-.15,-.7,.7],Le:[.3,-.5,-.4]};
const b=(az,el)=>[az,el,0,1],B0=[0,0,0,0];
// the blade in the ground, a little to his right and pointing in again: from behind it is seen beside him, and it still falls on what he faces
const GROUND={y:.60,x:-.02,z:.17,r:[31,-6,2],s:[36,-6,2],h:[-28,8,0],Re:[-1,.1,-.2],RH:g(-1.0,.66,1.42),A:a(6,-5.8),LH:g(1.28,.95,-.12),Ld:[.75,.65,-.12],Le:[.35,-.35,-.6],LF:f(.34,-.34),lw:18,RF:f(-.30,.52),rw:14,lp:0,rp:0};
// the torch in the ground before him, the sword held out behind his right side against it
const SMASHED={y:.61,x:.04,z:.16,r:[29,4,-2],s:[35,8,-2],h:[-28,-8,0],Le:[1,.1,-.2],LH:g(.92,.68,1.36),B:b(-5,-6.5),RH:g(-1.32,.90,.06),A:a(-112,-3),Re:[-.35,-.35,-.6],LF:f(.36,.56),lw:0,RF:f(-.44,-.38),rw:-40,lp:0,rp:0};
// the torch's swing at its end: he is twisted to his right after it, the sword behind him
const SWUNG={y:.70,x:-.08,z:.08,r:[16,-44,4],s:[20,-38,6],h:[-14,40,0],LH:g(-.90,1.08,1.06),B:b(-104,2),Le:[.15,-.7,.7],RH:g(-.86,1.12,-1.10),A:a(-158,-1),Re:[-.3,-.5,-.4],LF:f(.36,.56),lw:-8,RF:f(-.44,-.38),rw:-40,lp:0,rp:0};
// both in the ground
const BOTH={y:.55,x:0,z:.18,r:[36,0,0],s:[38,0,0],h:[-30,0,0],Re:[-1,.1,-.2],Le:[1,.1,-.2],RH:g(-.98,.62,1.42),A:a(4,-5.4),LH:g(.92,.66,1.38),B:b(-2,-6),LF:f(.44,.34),lw:10,RF:f(-.40,.30),rw:-14,lp:0,rp:0};
const at=(d,K)=>K.map(([t,k])=>[+(t+d).toFixed(3),k]);
export const BONE={
 bone_idle:{len:3.4,loop:1,fade:.2,events:[],keys:[[0,HOME],
  [.95,{y:.70,s:[23,-13,2],h:[-25,31,0],RH:g(-1.42,.87,-.21),A:a(-104.5,-3.9),LH:g(1.22,1.36,.38)}],
  [1.75,{y:.724,s:[18,-12,2],h:[-20,30,0],RH:g(-1.42,.94,-.22),A:a(-104,-3.2),LH:g(1.22,1.43,.38)}],
  // it sinks, and he heaves it up again
  [2.25,{y:.685,x:.0,r:[15,-19,-2],s:[25,-10,0],h:[-28,27,0],RH:g(-1.42,.76,-.19),A:a(-103,-4.6),LH:g(1.22,1.40,.37)}],
  [2.62,{y:.735,x:.03,r:[12,-21,1],s:[17,-14,4],h:[-19,32,0],RH:g(-1.40,1.00,-.23),A:a(-104.5,-2.4),LH:g(1.23,1.45,.38)}],[3.4,'first']]},
 // the arms tear out of him, the weight comes at once and pulls him down between them; then his legs take it
 bone_grow:{len:1.2,fade:.08,size:t=>cl((t-.10)/.54),grow:[.10,.64],grown:.90,events:[[.22,'foot_down','right'],[.36,'foot_down','left'],[.60,'weight_down']],keys:[
  [0,{...ARMS,dw:1,LD:0,RH:[-.40,.95,.25,0],LH:[.45,1.25,.35,0],A:a(-16,-21),LF:f(.08,.30),RF:f(-.06,-.24)}],
  [.13,{y:.90,r:[-4,-4,0],s:[-8,0,0],h:[-18,0,0],RH:[-.52,1.12,.26,1],A:a(-34,-12),LH:[.50,1.22,.30,1],LD:1,Ld:[.3,.95,.1],RF:f(-.25,-.32,.21),rp:10}],
  [.22,{y:.84,z:-.04,r:[2,-8,0],s:[-12,-4,0],h:[-30,4,0],RH:g(-.62,1.16,.14),A:a(-58,-8),LH:g(.62,1.26,.20),RF:f(-.44,-.38),rp:0,rw:-40}],
  [.32,{y:.80,r:[10,-10,0],s:[6,-6,0],h:[-28,8,0],RH:g(-.66,1.02,.10),A:a(-74,-7),LH:g(.66,1.15,.24),Ld:[.6,.8,.1],LF:f(.26,.34,.21),lw:10}],
  [.42,{y:.70,z:.02,r:[24,-12,0],s:[28,-8,0],h:[-14,10,0],RH:g(-.90,.70,.14),A:a(-84,-6),LH:g(.88,.78,.32),Ld:[.85,.5,.12],LF:f(.44,.34)}],
  [.58,{y:.585,z:.06,r:[34,-12,2],s:[40,-6,0],h:[4,8,0],RH:g(-1.24,.40,.12),A:a(-92,-3.6),LH:g(1.22,.44,.42),Ld:[.93,.32,.15]}],
  [.68,{y:.575,r:[34,-13,2],s:[42,-7,0],h:[-8,12,0],RH:g(-1.27,.385,.08),A:a(-95,-3.4),LH:g(1.24,.42,.42)}],
  [.86,{y:.70,z:-.02,r:[18,-19,-1],s:[24,-12,2],h:[-32,28,0],RH:g(-1.40,.78,-.12),A:a(-102,-5.4),LH:g(1.25,1.02,.42),Ld:[.70,.70,.12]}],
  [1.0,{y:.755,z:-.04,r:[10,-22,1],s:[13,-14,4],h:[-22,34,0],RH:g(-1.40,1.06,-.26),A:a(-105,-1.6),LH:g(1.22,1.52,.36),Ld:[.48,.87,.08]}],[1.2,HOME]]},
 // and it crumbles: it pulls him down once more, then there is nothing left to hold up. His own way of standing takes over at the end
 bone_crumble:{len:1.0,fade:.12,idle:.24,raise:[.74,.97],size:t=>1-cl((t-.14)/.54),grow:[.68,.14],events:[[.30,'weight_down'],[.66,'foot_down','left'],[.86,'foot_down','right']],keys:[[0,HOME],
  [.14,{y:.655,z:.0,r:[20,-16,0],s:[31,-8,0],h:[-14,20,0],RH:g(-1.36,.64,-.08),A:a(-102,-5.4),LH:g(1.20,.96,.42),Ld:[.70,.62,.1]}],
  [.34,{y:.63,z:.03,r:[25,-12,0],s:[35,-5,0],h:[-4,10,0],RH:g(-.84,.64,.14),A:a(-90,-4.5),LH:g(.86,.80,.36),Ld:[.6,.7,.1]}],
  [.50,{y:.72,z:.0,r:[16,-8,0],s:[28,-3,0],h:[6,6,0],RH:g(-.50,.78,.20),A:a(-62,-12),LH:g(.52,.98,.34),Ld:[.35,.9,.1],LF:f(.44,.34)}],
  [.58,{_:1,LF:f(.24,.35,.20)}],
  [.66,{y:.86,r:[8,-4,0],s:[16,0,0],h:[4,2,0],RH:g(-.43,.88,.24),A:a(-34,-18),LH:g(.46,1.18,.35),Ld:[.2,.95,.1],LF:f(.08,.30),lw:0,RF:f(-.44,-.38)}],
  [.76,{_:1,RF:f(-.23,-.32,.20)}],
  [.86,{y:.955,z:.02,r:[2,0,0],s:[6,0,0],h:[-2,0,0],RH:g(-.41,.93,.25),A:a(-20,-21),LH:g(.45,1.25,.35),RF:f(-.06,-.24),rw:0}],[1.0,{y:.97}]]},
 // ---- the blows. from: how each begins out of where the one before has left him (H S G T U W); d: how much later its own part comes then
 // the right hand, first: all the way round, breast-high
 bone_sweep_r:{hand:'r',to:'S',len:2.15,wind:.10,hit:.645,cut:.74,flow:1.0,again:.88,late:1.16,home:1.86,free:.50,power:.9,on:'body',from:{H:[0,[[0,HOME],
  [.20,{y:.70,x:-.06,z:-.10,r:[16,-42,2],s:[20,-30,4],h:[-20,56,0],RH:g(-1.40,.92,-.55),A:a(-128,-2.5),LH:g(.82,1.34,1.14),Ld:[.35,.92,.15]}],
  [.42,{y:.665,x:-.12,z:-.16,r:[16,-58,4],s:[20,-46,6],h:[-18,74,0],RH:g(-1.16,1.02,-1.08),A:a(-166,-1),LH:g(.30,1.28,1.36),Ld:[.2,.95,.2],LF:f(.36,.36,.24),lp:-8}]]],
  // he turns and drags it out of the ground and round behind him, the point through the earth
  G:[.17,[[0,GROUND],[.20,{y:.64,x:-.04,z:.06,r:[22,-26,3],s:[29,-20,4],h:[-24,36,0],RH:g(-1.30,.76,.92),A:a(-34,-6.6),Re:[-.6,-.2,-.4],LH:g(1.16,1.18,.52),Ld:[.6,.78,.1],RF:f(-.36,.10,.20),rw:-14}],
   [.33,{_:1,RF:f(-.44,-.38),rw:-40}],
   [.41,{y:.66,x:-.09,z:-.10,r:[18,-50,4],s:[23,-40,6],h:[-20,66,0],RH:g(-1.38,.90,-.40),A:a(-116,-7),Re:[-.35,-.35,-.6],LH:g(.62,1.28,1.26),Ld:[.3,.92,.18],RF:f(-.44,-.38),rw:-40,LF:f(.34,-.30)}],
   [.58,{y:.665,x:-.12,z:-.15,r:[16,-56,4],s:[20,-47,6],h:[-18,74,0],RH:g(-1.18,1.02,-1.04),A:a(-164,-1.5),LH:g(.32,1.28,1.36),Ld:[.2,.95,.2],LF:f(.38,.20,.25),lp:-8}]]],
  T:[.10,[[0,SMASHED],[.22,{y:.68,x:-.04,z:-.02,r:[20,-34,2],s:[26,-24,4],h:[-24,48,0],RH:g(-1.38,.94,-.62),A:a(-134,-2.5),LH:g(.98,1.06,1.20),B:b(-8,34),Le:[.35,-.35,-.6]}],
   [.48,{y:.665,x:-.12,z:-.16,r:[16,-58,4],s:[20,-46,6],h:[-18,74,0],RH:g(-1.16,1.02,-1.08),A:a(-166,-1),LH:g(.30,1.28,1.36),Ld:[.2,.95,.2],B:[20,70,0,0],LF:f(.40,.50,.24),lp:-8,lw:10}]]],
  // twisted to the right as he is, he has only to let go
  U:[.06,[[0,SWUNG],[.24,{y:.68,x:-.10,z:-.10,r:[16,-54,4],s:[20,-44,6],h:[-16,68,0],RH:g(-1.10,1.04,-1.08),A:a(-166,-1),LH:g(-.28,1.26,1.44),B:b(-50,38),Le:[.3,-.6,.2]}],
   [.45,{y:.655,x:-.10,z:-.06,r:[16,-54,4],s:[20,-46,6],h:[-18,72,0],LH:g(.32,1.28,1.38),B:[20,70,0,0],Ld:[.2,.95,.2],Le:[.35,-.35,-.6],LF:f(.40,.52,.24),lp:-8,lw:10}]]],
  W:[.17,[[0,BOTH],[.20,{y:.64,x:-.04,z:.04,r:[24,-26,3],s:[30,-20,4],h:[-24,36,0],RH:g(-1.30,.76,.92),A:a(-34,-6.6),Re:[-.6,-.2,-.4],LH:g(1.02,1.02,1.20),B:b(4,30),Le:[.5,-.3,-.4],RF:f(-.40,.0,.20),rw:-24}],
   [.33,{_:1,RF:f(-.44,-.38),rw:-40}],
   [.41,{y:.66,x:-.09,z:-.10,r:[18,-50,4],s:[23,-40,6],h:[-20,66,0],RH:g(-1.38,.90,-.40),A:a(-116,-7),Re:[-.35,-.35,-.6],LH:g(.62,1.24,1.32),B:b(16,62),Le:[.35,-.35,-.6],RF:f(-.44,-.38),rw:-40,LF:f(.44,.34)}],
   [.58,{y:.665,x:-.12,z:-.15,r:[16,-56,4],s:[20,-47,6],h:[-18,74,0],RH:g(-1.18,1.02,-1.04),A:a(-164,-1.5),LH:g(.32,1.28,1.36),Ld:[.2,.95,.2],B:[20,70,0,0],LF:f(.38,.40,.24),lp:-8}]]]},
 keys:[
  [.49,{y:.655,x:-.08,z:-.08,r:[18,-36,3],s:[20,-46,5],h:[-20,62,0],RH:g(-1.28,1.02,-.86),A:a(-161,-1),LH:g(.46,1.30,1.36),LF:f(.42,.48,.20)}],
  [.55,{y:.64,x:0,z:.03,r:[20,-10,0],s:[20,-34,2],h:[-22,34,0],RH:g(-1.44,.98,-.08),A:a(-130,-1),LH:g(.98,1.32,.96),Ld:[.4,.9,-.1],LF:f(.42,.42),lp:0,lw:26}],
  [.60,{y:.64,x:.03,z:.10,r:[20,12,-1],s:[22,-10,-2],h:[-22,4,0],RH:g(-1.12,.96,.92),A:a(-74,-1),LH:g(1.24,1.34,.06)}],
  [.645,{y:.645,x:.05,z:.13,r:[20,26,-2],s:[22,8,-3],h:[-22,-16,0],RH:g(-.42,.97,1.42),A:a(-14,-1),LH:g(1.12,1.34,-.60),Ld:[.35,.9,-.25]}],
  [.69,{Re:[-.3,-.6,.5],y:.65,x:.07,z:.14,r:[19,37,-3],s:[22,24,-4],h:[-20,-30,0],RH:g(.42,1.0,1.42),A:a(47,0),LH:g(.80,1.34,-1.02),RF:f(-.44,-.38)}],
  [.75,{y:.665,r:[18,44,-4],s:[21,36,-6],h:[-16,-40,0],RH:g(.86,1.04,1.16),A:a(100,1.5),LH:g(.62,1.34,-1.16),RF:f(-.41,-.22,.19),rp:24,rw:-20}],
  [.82,{_:1,RF:f(-.29,.24,.185),rp:4}],
  [.88,SWEPT],
  [1.02,{y:.72,r:[14,50,-4],s:[18,42,-5],RH:g(.98,1.14,1.02),A:a(136,5)}],
  // and he has to bring it home, over in front of him
  [1.28,{y:.76,x:.05,z:-.02,r:[10,34,-2],s:[14,24,0],h:[-16,-24,0],RH:g(.72,1.24,1.28),A:a(82,24),Re:[-.5,-.6,.2],LH:g(1.00,1.30,-.70),Ld:[.4,.9,-.2],RF:f(-.26,.30),LF:f(.42,.42),lw:26}],
  [1.50,{y:.775,x:.02,z:-.05,r:[10,12,0],s:[14,6,2],h:[-18,0,0],RH:g(-.18,1.26,1.42),A:a(24,29),LH:g(1.18,1.34,-.20),RF:f(-.36,-.02,.22),rw:-14}],
  [1.61,{_:1,RF:f(-.43,-.32,.18)}],[1.66,{_:1,RF:f(-.44,-.38),rw:-40}],
  [1.72,{y:.75,x:.0,z:-.04,r:[12,-6,0],s:[18,-4,2],h:[-20,16,0],RH:g(-.98,1.16,1.02),A:a(-38,17),LH:g(1.24,1.36,.14),LF:f(.42,.42)}],
  [1.82,{_:1,LF:f(.43,.38,.18)}],
  [1.94,{y:.725,x:.01,z:-.03,r:[14,-17,0],s:[22,-10,2],h:[-23,27,0],RH:g(-1.38,.96,.20),A:a(-84,2),LH:g(1.23,1.40,.32),LF:f(.44,.34),lw:10}],[2.15,HOME]]},
 // and out of its swing, up over his head and down: the ground breaks. The blade comes down beside him
 bone_slam_r:{hand:'r',to:'G',len:1.95,wind:.06,hit:.685,cut:.69,flow:1.04,again:1.04,late:1.24,home:1.66,free:.54,power:1,on:'ground',low:-.16,from:{S:[0,[[0,SWEPT],
  [.18,{y:.80,x:.08,z:.06,r:[4,34,-3],s:[4,28,-2],h:[-16,-34,0],Re:[-.8,-.2,.5],RH:g(.68,1.62,1.26),A:a(150,24),LH:g(.98,1.05,-.95),Ld:[.75,.55,-.35],LF:f(.40,.10,.22),RF:f(-.26,.30)}],
  [.36,{y:.89,x:.06,z:-.08,r:[-8,2,-4],s:[-14,-4,-6],h:[2,0,0],RH:g(-.70,2.42,.18),A:a(176,48),LH:g(1.32,1.02,-.10),Ld:[.85,.5,0],Re:[-1,.1,-.3],LF:f(.34,-.30,.17),lw:18,RF:f(-.26,.32,.17)}],
  [.40,{_:1,LF:f(.34,-.34)}]]]},keys:[
  [.50,{LF:f(.34,-.34),y:.90,x:.05,z:-.10,r:[-13,-14,-2],s:[-20,-14,-3],h:[8,20,0],RH:g(-.84,2.36,-.20),A:a(182,36),LH:g(1.34,1.10,.10),RF:f(-.28,.36,.34),rp:-12}],
  [.57,{y:.86,z:.0,r:[0,-10,-1],s:[-10,-10,-2],h:[-2,16,0],RH:g(-.88,2.42,.42),A:a(184,64),LH:g(1.32,1.12,.10),RF:f(-.29,.48,.32),rp:-8}],
  [.63,{y:.76,x:.02,z:.13,r:[17,-6,1],s:[12,-7,1],h:[-14,10,0],RH:g(-.94,1.80,1.26),A:a(186,121),LH:g(1.28,1.16,-.05),RF:f(-.30,.52,.21),rp:0,rw:14}],
  [.685,{y:.60,x:-.01,z:.19,r:[34,-3,2],s:[34,-4,2],h:[-28,6,0],Re:[-1,-.1,.3],RH:g(-1.0,.68,1.54),A:a(186,187.2),LH:g(1.22,1.18,-.42),Ld:[.7,.65,-.3],RF:f(-.30,.52)}],
  // it is not over with the blow: he goes on after it with all his weight, the iron springs in the ground and throws him back, he falls into it once more, the torch swinging through. No picture of it stands still, and at .again he is where the next blow takes him up
  [.73,{y:.565,x:.0,z:.20,r:[38,-1,2],s:[45,2,2],h:[-30,4,0],RH:g(-1.0,.60,1.55),A:a(186,187.0),LH:g(1.27,.98,-.16),Ld:[.75,.62,-.2]}],
  [.80,{y:.66,x:-.02,z:.16,r:[25,-9,2],s:[20,-15,2],h:[-34,14,0],RH:g(-1.0,.88,1.46),A:a(185,182.4),LH:g(1.33,.80,.12),Ld:[.82,.55,-.05]}],
  [.90,{y:.555,x:-.01,z:.20,r:[36,-4,2],s:[42,-2,2],h:[-22,4,0],RH:g(-1.0,.60,1.48),A:a(186,186.8),LH:g(1.33,.84,.10),Ld:[.82,.56,-.05]}],
  [1.04,over(GROUND)],
  // he gets under it, puts his back into it and drags it round through the earth; only then does it come up, he straightens too far, and the weight pulls him down into how he stands
  [1.18,{y:.575,x:-.05,z:.12,r:[31,-11,1],s:[39,-14,1],h:[-26,16,0],RH:g(-1.06,.71,1.25),A:a(173,186.6),LH:g(1.30,1.0,-.02)}],
  [1.34,{y:.66,x:-.04,z:.03,r:[22,-17,0],s:[30,-19,1],h:[-28,28,0],RH:g(-1.22,.80,.92),A:a(152,187.2),Re:[-.6,-.2,-.4],LH:g(1.32,1.06,.16),Ld:[.74,.67,.0],RF:f(-.30,.52)}],
  [1.52,{y:.70,x:-.01,z:-.03,r:[15,-22,0],s:[23,-19,2],h:[-25,34,0],RH:g(-1.36,.93,.42),A:a(116,187.4),LH:g(1.28,1.20,.30),Ld:[.6,.8,.05],LF:f(.34,-.34),RF:f(-.38,.04,.22),rw:-26}],[1.62,{_:1,RF:f(-.43,-.32,.18)}],
  [1.68,{y:.755,x:.02,z:-.05,r:[10,-23,0],s:[13,-15,4],h:[-20,34,0],RF:f(-.44,-.38),rw:-40,LF:f(.36,-.14,.19),lw:12,LH:g(1.23,1.42,.38),Ld:[.52,.85,.08],RH:g(-1.42,1.08,-.02),A:a(86,183),Re:[-.35,-.35,-.6]}],[1.79,{_:1,LF:f(.43,.24,.19)}],
  [1.83,{y:.705,x:.03,z:-.03,r:[14,-20,-1],s:[23,-11,1],h:[-25,29,0],RH:g(-1.42,.90,-.20),A:a(75,184.4),LH:g(1.22,1.38,.38)}],[1.86,{_:1,LF:f(.44,.34),lw:10}],[1.95,over(HOME)]]},
 // ---- the left hand. The torch goes up behind his shoulder and down before him like a tree
 bone_smash_l:{hand:'l',to:'T',len:1.75,wind:.08,hit:.60,cut:.605,flow:.96,again:.96,late:1.14,home:1.50,free:.46,power:.9,on:'ground',lowL:.24,from:{
  H:[0,[[0,{...HOME,B:b(81,58)}],[.22,{y:.77,x:.05,z:-.08,r:[2,8,-3],s:[0,14,-4],h:[-12,-14,0],LH:g(1.12,1.98,-.10),B:b(120,62),Le:[1,-.1,-.3],RH:g(-1.40,.96,.02),A:a(-96,-3)}]]],
  // out of the sweep: the sword has to come home first, over in front of him, and pulls him the way the torch then goes
  S:[.32,[[0,{...SWEPT,B:b(155,57)}],[.24,{y:.77,x:.04,z:.0,r:[8,32,-3],s:[10,24,-2],h:[-14,-26,0],RH:g(.66,1.28,1.26),A:a(74,27),Re:[-.5,-.6,.2],LH:g(1.02,1.40,-.86),B:b(140,55),LF:f(.42,.42),RF:f(-.30,.20,.20),rw:-10}],
   [.40,{_:1,RF:f(-.44,-.38),rw:-40}],
   [.44,{y:.78,x:.04,z:-.06,r:[6,16,-3],s:[4,18,-3],h:[-14,-18,0],RH:g(-.62,1.26,1.32),A:a(-10,27),LH:g(1.14,1.86,-.52),B:b(140,54),Le:[1,-.1,-.3],LF:f(.42,.42),lw:26,RF:f(-.44,-.38)}],
   [.60,{y:.77,x:.04,z:-.09,r:[1,8,-3],s:[-2,12,-4],h:[-10,-12,0],RH:g(-1.28,1.10,.46),A:a(-72,9),LH:g(1.02,2.16,-.24),B:b(150,52)}]]],
  G:[.16,[[0,{...GROUND,B:b(99,40)}],[.20,{y:.68,x:-.02,z:.06,r:[18,-8,1],s:[22,-4,0],h:[-22,8,0],RH:g(-1.26,.82,.96),A:a(-32,-6),Re:[-.6,-.2,-.4],LH:g(1.20,1.52,-.20),B:b(112,56),RF:f(-.36,.10,.20),rw:-14}],[.34,{_:1,RF:f(-.44,-.38),rw:-40}],
   [.40,{y:.77,x:.03,z:-.06,r:[4,6,-2],s:[2,10,-4],h:[-12,-10,0],RH:g(-1.40,.96,.12),A:a(-84,-5),Re:[-.35,-.35,-.6],LH:g(1.08,2.08,-.18),B:b(130,58),Le:[1,-.1,-.3],LF:f(.34,-.34),RF:f(-.44,-.38),rw:-40}]]],
  // the torch lies far round on his right: up and over
  U:[.18,[[0,{...SWUNG,B:b(256,2)}],[.22,{y:.70,x:-.02,z:.06,r:[8,-18,2],s:[10,-14,2],h:[-14,18,0],LH:g(-.02,1.72,1.24),B:b(274,56),Le:[.7,-.4,.4],RH:g(-1.24,1.02,-.70),A:a(-140,-2)}],
   [.42,{y:.70,x:.04,z:.03,r:[2,6,-3],s:[0,12,-4],h:[-10,-12,0],LH:g(.92,2.22,.10),B:b(240,84),Le:[1,-.1,-.3],RH:g(-1.40,.96,-.20),A:a(-106,-3)}]]],
  W:[.18,[[0,{...BOTH,B:b(178,186)}],[.22,{y:.70,x:-.01,z:.04,r:[16,-4,0],s:[18,2,0],h:[-20,2,0],RH:g(-1.28,.82,.92),A:a(-32,-6),Re:[-.6,-.2,-.4],LH:g(1.06,1.46,1.14),B:b(180,138),RF:f(-.42,.0,.20),rw:-24}],[.34,{_:1,RF:f(-.44,-.38),rw:-40}],
   [.44,{y:.78,x:.03,z:-.06,r:[4,6,-2],s:[2,10,-4],h:[-12,-10,0],RH:g(-1.40,.96,.10),A:a(-84,-5),Re:[-.35,-.35,-.6],LH:g(1.04,2.22,.22),B:b(180,92),Le:[1,-.1,-.3],LF:f(.44,.34),RF:f(-.44,-.38),rw:-40}]]]},keys:[
  [.42,{y:.82,x:.05,z:-.11,r:[-6,10,-3],s:[-14,14,-5],h:[4,-18,0],LH:g(.94,2.30,-.30),B:b(178,48),Le:[1,-.1,-.3],RH:g(-1.40,1.0,-.02),A:a(-98,-2),Re:[-.35,-.35,-.6],LF:f(.42,.36,.24),lp:-10,lw:4}],
  [.49,{y:.78,x:.05,z:-.03,r:[6,8,-3],s:[-4,12,-4],h:[-4,-14,0],LH:g(.94,2.32,.36),B:b(176,78),RH:g(-1.41,.98,.0),A:a(-100,-3),LF:f(.40,.50,.24),lp:-6}],
  [.55,{y:.70,x:.05,z:.08,r:[20,5,-2],s:[16,9,-2],h:[-16,-10,0],LH:g(.94,1.62,1.14),B:b(175,132),RH:g(-1.38,.93,.04),A:a(-104,-3),LF:f(.36,.56,.18),lp:0,lw:0}],
  [.60,{y:.61,x:.04,z:.17,r:[33,4,-2],s:[33,8,-2],h:[-28,-8,0],LH:g(.92,.72,1.46),B:b(175,187.4),RH:g(-1.34,.90,.06),A:a(-109,-3),LF:f(.36,.56)}],
  // after it with his weight, thrown back, down on it once more: as with the sword
  [.65,{y:.575,s:[39,9,-2],LH:g(.92,.64,1.44),B:b(175,186.6)}],
  [.73,{y:.63,z:.14,r:[29,4,-2],s:[29,5,-2],h:[-33,-11,0],LH:g(.92,.72,1.42),B:b(175,186.4)}],
  [.83,{y:.58,z:.165,r:[33,6,-2],s:[40,11,-2],h:[-22,-6,0],LH:g(.92,.65,1.41),B:b(175,186.8),RH:g(-1.37,.84,.16),A:a(-106,-2.6)}],
  [.96,{...SMASHED,B:b(175,186.5)}],
  [1.09,{y:.595,x:.05,z:.11,r:[29,9,-1],s:[38,15,-1],h:[-26,-14,0],LH:g(.97,.73,1.24),B:b(180,185),RH:g(-1.33,.90,.0),A:a(-111,-3)}],
  [1.24,{y:.67,x:.04,z:.02,r:[20,0,0],s:[28,8,0],h:[-26,2,0],LH:g(1.12,.96,1.02),B:b(192,172),Le:[.5,-.3,-.4],RH:g(-1.38,.93,-.06),A:a(-108,-3.5)}],
  [1.42,{y:.725,x:.02,z:.0,r:[13,-13,0],s:[17,-6,2],h:[-22,22,0],LH:g(1.24,1.32,.64),B:b(230,140),Le:[.35,-.35,-.6],RH:g(-1.42,.98,-.20),A:a(-106,-3),LF:f(.36,.56)}],[1.50,{_:1,LF:f(.41,.44,.19)}],
  [1.60,{y:.75,r:[11,-21,0],s:[14,-14,3],h:[-20,32,0],LH:g(1.22,1.48,.42),B:b(260,122),LF:f(.44,.34),lw:10}],[1.75,HOME]]},
 // and torn out of the ground, round to his other side: what is before him is swept away with fire
 bone_swing_l:{hand:'l',to:'U',len:2.0,wind:.06,hit:.66,cut:.76,flow:.92,again:.92,late:1.14,home:1.74,free:.50,power:.9,on:'body',lowL:.24,from:{T:[0,[[0,SMASHED]]]},keys:[
  [.22,{y:.66,x:.07,z:.02,r:[20,28,-3],s:[26,24,-4],h:[-24,-36,0],LH:g(1.32,.86,.72),B:b(52,-7),Le:[.5,-.3,-.3],RH:g(-.98,.98,1.08),A:a(-72,-3)}],
  [.44,{y:.665,x:.11,z:-.03,r:[16,50,-4],s:[20,42,-6],h:[-18,-68,0],LH:g(1.16,1.02,-1.04),B:b(158,-1),Le:[.35,-.35,-.6],RH:g(-.50,1.10,1.28),A:a(-50,-1),RF:f(-.42,-.36,.18)}],
  [.51,{y:.655,x:.08,z:.0,r:[18,34,-3],s:[20,42,-5],h:[-20,-56,0],LH:g(1.28,1.02,-.80),B:b(152,-1),RH:g(-.73,1.08,1.19),A:a(-60,-1.5),RF:f(-.44,-.30,.18)}],
  [.57,{y:.64,x:.0,z:.04,r:[20,8,0],s:[20,30,-2],h:[-22,-30,0],LH:g(1.44,.98,.0),B:b(116,-1),Le:[.2,-1,-.1],RH:g(-1.24,1.03,.78),A:a(-82,-2),RF:f(-.44,-.38),rw:-40}],
  [.62,{y:.64,x:-.03,z:.10,r:[20,-12,1],s:[22,8,2],h:[-22,-2,0],LH:g(1.10,.97,.94),B:b(64,-1),Le:[.3,-1,.1],RH:g(-1.42,1.04,.02),A:a(-106,-2)}],
  [.66,{y:.645,x:-.05,z:.12,r:[20,-24,2],s:[22,-8,3],h:[-22,14,0],LH:g(.44,.98,1.42),B:b(10,-1),RH:g(-1.34,1.06,-.42),A:a(-122,-2),Le:[.3,-.6,.5]}],
  [.71,{y:.65,x:-.07,z:.12,r:[19,-35,3],s:[22,-22,4],h:[-20,28,0],LH:g(-.36,1.0,1.42),B:b(-46,0),RH:g(-1.16,1.08,-.80),A:a(-138,-2)}],
  [.78,{y:.67,r:[18,-42,4],s:[21,-34,6],h:[-16,37,0],LH:g(-.78,1.04,1.18),B:b(-88,1),RH:g(-1.0,1.10,-1.0),A:a(-150,-1.5)}],
  [.92,SWUNG],
  [1.08,{y:.72,r:[14,-44,4],s:[18,-38,5],LH:g(-.88,1.14,1.08),B:b(-108,6),A:a(-158,-1)}],
  [1.34,{y:.71,x:-.02,z:.04,r:[11,-32,2],s:[15,-24,3],h:[-18,38,0],LH:g(-.14,1.32,1.46),B:b(-52,40),Le:[.3,-.6,.2],RH:g(-1.18,1.04,-.84),A:a(-140,-2),Re:[-.35,-.35,-.6],LF:f(.36,.56),lw:-8}],
  [1.44,{_:1,LF:f(.41,.46,.19)}],[1.52,{_:1,LF:f(.44,.34),lw:10}],
  [1.62,{y:.745,x:.0,z:-.04,r:[12,-24,1],s:[17,-16,3],h:[-21,33,0],LH:g(.92,1.40,.98),B:b(28,62),Le:[.35,-.35,-.6],RH:g(-1.38,.96,-.44),A:a(-116,-3),LF:f(.44,.34),lw:10}],[2.0,{...HOME,B:b(81,58)}]]},
 // ---- both at once: everything he has goes up, he stands under it for a breath, and it all comes down
 bone_both:{hand:'both',to:'W',len:2.25,wind:.10,hit:.80,cut:.805,flow:1.20,again:1.20,late:1.40,home:1.95,free:.66,power:1,on:'ground',low:-.16,lowL:.24,from:{
  H:[0,[[0,{...HOME,A:a(-104,-3.5),B:b(-99,122)}],[.18,{y:.63,x:0,z:-.04,r:[22,-8,0],s:[28,-4,0],h:[-26,12,0],RH:g(-1.40,.70,-.36),A:a(-112,-4),LH:g(1.32,1.0,-.10),B:b(-82,140),LF:f(.44,.34)}],[.28,{_:1,LF:f(.40,.22,.20)}],
   [.40,{LF:f(.36,.10),lw:4,y:.80,x:0,z:-.08,r:[6,-2,0],s:[2,0,0],h:[-14,2,0],RH:g(-1.22,1.78,-.44),A:a(-140,26),Re:[-.5,-.1,-1],LH:g(1.18,1.84,-.36),B:b(-40,132),Le:[1,-.1,-.3]}]]],
  S:[.02,[[0,{...SWEPT,A:a(-232,3),B:b(-25,123)}],[.20,{y:.78,x:.06,z:.02,r:[8,30,-3],s:[8,24,-2],h:[-16,-28,0],Re:[-.8,-.2,.5],RH:g(.62,1.62,1.26),A:a(-212,24),LH:g(.92,1.26,-1.02),B:b(-22,156),LF:f(.42,.42),RF:f(-.30,.20,.20),rw:-10}],[.36,{_:1,RF:f(-.44,-.38),rw:-40}],
   [.30,{_:1,LF:f(.42,.42)}],[.37,{_:1,LF:f(.39,.26,.20)}],[.44,{y:.82,x:.03,z:-.06,r:[-4,6,-2],s:[-8,4,-3],h:[-4,-4,0],RH:g(-.66,2.36,.24),A:a(-184,48),Re:[-1,.1,-.3],LH:g(1.12,2.0,-.36),B:b(-20,134),Le:[1,-.1,-.3],LF:f(.36,.10),lw:4,RF:f(-.44,-.38),rw:-40}]]],
  G:[.14,[[0,{...GROUND,A:a(-174,185.8),B:b(-81,140)}],[.24,{y:.68,x:0,z:.06,r:[18,-4,0],s:[24,-4,0],h:[-22,4,0],RH:g(-1.10,1.26,1.28),A:a(-175,152),LH:g(1.28,1.42,-.24),B:b(-62,132),RF:f(-.36,.08,.20),rw:-14}],[.38,{_:1,RF:f(-.44,-.38),rw:-40}],
   [.42,{_:1,LF:f(.34,-.34)}],[.48,{_:1,LF:f(.35,-.12,.20)}],[.55,{y:.82,x:0,z:-.06,r:[0,0,0],s:[-4,0,0],h:[-8,0,0],RH:g(-.92,2.36,.40),A:a(-178,92),Re:[-1,.1,-.3],LH:g(1.12,2.06,-.32),B:b(-25,132),Le:[1,-.1,-.3],LF:f(.36,.10),lw:4,RF:f(-.44,-.38),rw:-40}]]],
  T:[.12,[[0,SMASHED],[.24,{LF:f(.36,.56),y:.68,x:.02,z:.08,r:[16,2,-1],s:[20,4,-1],h:[-22,-2,0],LH:g(1.06,1.40,1.18),B:b(0,42),RH:g(-1.24,1.24,-.32),A:a(-128,12)}],
   [.36,{_:1,LF:f(.36,.34,.22)}],[.50,{LF:f(.36,.10),lw:4,y:.82,x:0,z:-.07,r:[-2,0,0],s:[-6,0,0],h:[-6,0,0],LH:g(.94,2.34,.28),B:b(0,96),Le:[1,-.1,-.3],RH:g(-1.06,2.12,-.40),A:a(-160,40),Re:[-1,-.1,-.3]}]]],
  U:[.14,[[0,SWUNG],[.24,{LF:f(.36,.56),y:.70,x:-.02,z:.06,r:[8,-18,2],s:[10,-14,2],h:[-14,18,0],LH:g(.0,1.72,1.24),B:b(-72,54),Le:[.7,-.4,.4],RH:g(-1.16,1.36,-.76),A:a(-154,14)}],
   [.36,{_:1,LF:f(.36,.34,.22)}],[.50,{LF:f(.36,.10),lw:4,y:.82,x:.0,z:-.07,r:[-2,-2,0],s:[-6,-2,0],h:[-6,2,0],LH:g(.92,2.32,.18),B:b(-20,98),Le:[1,-.1,-.3],RH:g(-1.04,2.14,-.40),A:a(-168,40),Re:[-1,-.1,-.3]}]]],
  W:[.14,[[0,{...BOTH,A:a(-176,185.4)}],[.26,{y:.68,z:.06,r:[18,0,0],s:[24,0,0],h:[-22,0,0],RH:g(-1.08,1.26,1.30),A:a(-177,152),LH:g(1.02,1.28,1.24),B:b(0,30),LF:f(.44,.34),RF:f(-.40,.30)}],[.38,{_:1,LF:f(.40,.24,.19),RF:f(-.42,.0,.20)}],
   [.52,{y:.82,z:-.06,r:[-2,0,0],s:[-6,0,0],h:[-6,0,0],RH:g(-.92,2.38,.36),A:a(-179,92),LH:g(.92,2.36,.30),B:b(0,92),LF:f(.36,.10),lw:4,RF:f(-.44,-.38),rw:-40}]]]},keys:[
  [.60,{LF:f(.36,.10),RF:f(-.44,-.38),y:.83,x:0,z:-.11,r:[-13,0,0],s:[-21,0,0],h:[8,0,0],RH:g(-.92,2.34,-.26),A:a(-180,38),Re:[-1,.1,-.3],LH:g(.90,2.34,-.26),B:b(0,138),Le:[1,-.1,-.3]}],
  [.69,{LF:f(.38,.16,.25),y:.88,z:-.02,r:[0,0,0],s:[-10,0,0],h:[-2,0,0],RH:g(-.92,2.42,.40),A:a(-179,66),LH:g(.90,2.40,.36),B:b(0,112),RF:f(-.42,.10,.26),rw:-20}],
  [.75,{LF:f(.42,.30,.21),lw:8,y:.76,z:.12,r:[20,0,0],s:[14,0,0],h:[-16,0,0],RH:g(-.96,1.74,1.28),A:a(-177,124),LH:g(.92,1.70,1.20),B:b(-1,54),RF:f(-.40,.28,.19),rw:-14}],
  [.80,{y:.57,z:.20,r:[38,0,0],s:[36,0,0],h:[-30,0,0],RH:g(-.98,.68,1.52),A:a(-176,187.2),LH:g(.92,.74,1.46),B:b(-2,-7.4),LF:f(.44,.34),lw:10,RF:f(-.40,.30)}],
  [.85,{y:.51,z:.215,r:[40,0,0],s:[45,0,0],h:[-30,0,0],RH:g(-.98,.60,1.53),A:a(-176,187),LH:g(.92,.64,1.46),B:b(-2,-6.6)}],
  [.93,{y:.64,z:.15,r:[26,0,0],s:[21,0,0],h:[-36,0,0],RH:g(-1.0,.96,1.42),A:a(-177,181.6),LH:g(.94,.98,1.38),B:b(-2,-1.4)}],
  [1.05,{y:.53,z:.19,r:[38,0,0],s:[43,0,0],h:[-22,0,0],RH:g(-.98,.60,1.47),A:a(-176,186.6),LH:g(.92,.65,1.41),B:b(-2,-6.6)}],
  [1.20,{...BOTH,A:a(-176,185.4)}],
  [1.35,{y:.545,x:-.02,z:.12,r:[34,-4,0],s:[41,-5,0],h:[-26,8,0],RH:g(-1.02,.66,1.28),A:a(-184,186),LH:g(.96,.72,1.24),B:b(4,-4)}],
  [1.54,{y:.66,x:-.03,z:.02,r:[22,-12,0],s:[31,-12,1],h:[-26,20,0],RH:g(-1.22,.84,.94),A:a(-212,187),Re:[-.6,-.2,-.4],LH:g(1.14,.98,1.04),B:b(20,14),Le:[.5,-.3,-.4],RF:f(-.40,.30)}],
[1.70,{_:1,RF:f(-.44,-.06,.21),rw:-30}],[1.82,{_:1,RF:f(-.44,-.38),rw:-40}],
  [1.92,{y:.755,x:.0,z:-.05,r:[10,-21,0],s:[13,-14,3],h:[-20,32,0],RH:g(-1.41,1.06,.08),A:a(-264,184),Re:[-.35,-.35,-.6],LH:g(1.24,1.42,.58),B:b(66,50),Le:[.35,-.35,-.6]}],[2.25,{...HOME,A:a(-284,183.5),B:b(81,58)}]]},
};
// the bare fist's blows go into a file of their own (bone-fist.mjs)
if(process.env.HERO_FIST)Object.assign(BONE,(await import('./bone-fist.mjs')).fists(BONE));
// Forearm and elbow of so long an arm cannot be found from one picture to the next: it ends in a corner and has to whip out of it. So they are planned over the whole move: what each picture costs by itself (the bend of the wrist, the edge that should go first), and what it costs to get from one to the next.
// A move begins with the arms as the one before leaves them (like: the clip and the picture), and ends with them as he stands
const EVERY=4,planned=giant=>{const D=Math.PI/180,seen={},got={},every={},key=(n,s)=>n+s;return{got,every,
 ask:(s,k,c,b,mem,pole,G,edge,n,i)=>{if(i%(every[n]||EVERY)===0)giant(s,k,c,b,{ask:cost=>{const T=[];for(let f=-120;f<=120;f+=15)for(let p=-75;p<=75;p+=15)T.push(cost(f*D,p*D));(seen[key(n,s)]??=[])[i/(every[n]||EVERY)]=T;}},pole,G,edge);return{wrist:0,miss:0}},
 solve(M){const F=17,P=11,at=(f,p)=>f*P+p,far=.16;for(const n in M)for(const s of ['Right','Left']){const T=seen[key(n,s)],N=T.length,all=Math.round(M[n].len*M[n].fps)+1,like=M[n].like,home=got[key('bone_idle',s)]?.[0],first=like?got[key(like[0],s)][like[1]]:M[n].loop||M[n].free_start?null:home,last=M[n].loop||M[n].free_end?null:home,pin=(x,q)=>q?2*(((x[0]-q[0])/15)**2+((x[1]-q[1])/15)**2):0,xy=j=>[(j/P|0)*15-120,j%P*15-75];
   if(M[n].loop){/* he only breathes: one place for all of it */let b=0,v=1e9;for(let j=0;j<F*P;j++){const c=T.reduce((a,t)=>a+t[j],0);if(c<v){v=c;b=j}};console.log('giant arm',n,s,xy(b).join(' '));got[key(n,s)]=Array.from({length:all},()=>xy(b));continue}
   let V=T[0].map((c,j)=>c+pin(xy(j),first));const back=[];for(let i=1;i<N;i++){const W=new Array(F*P),B=new Int16Array(F*P);for(let f=0;f<F;f++)for(let p=0;p<P;p++){let v=1e9,b=0;for(let a=Math.max(0,f-3);a<=Math.min(F-1,f+3);a++)for(let e=Math.max(0,p-3);e<=Math.min(P-1,p+3);e++){const c=V[at(a,e)]+far*((a-f)**2+(e-p)**2);if(c<v){v=c;b=at(a,e)}}W[at(f,p)]=v+T[i][at(f,p)];B[at(f,p)]=b;}V=W;back[i]=B;}
   let j=0,v=1e9;V.forEach((c,i)=>{const d=c+pin(xy(i),last);if(d<v){v=d;j=i}});const way=[];for(let i=N-1;i>=0;i--){way[i]=xy(j);if(i)j=back[i][j];}
   /* the steps of the grid are smoothed out */let w=Array.from({length:all},(_,i)=>{const q=Math.min(i/(every[n]||EVERY),N-1),a=Math.min(q|0,Math.max(0,N-2)),f=q-a;return[0,1].map(k=>way[a][k]*(1-f)+(way[a+1]||way[a])[k]*f)});if(first)w[0]=first;if(last)w[all-1]=last;for(let r=0;r<90;r++)w=w.map((x,i)=>i&&i<all-1?[0,1].map(k=>(w[i-1][k]+2*x[k]+w[i+1][k])/4):x);got[key(n,s)]=w;}},
 arm:(s,k,c,b,mem,pole,G,edge,n,i)=>giant(s,k,c,b,{fix:got[key(n,s)][i].map(v=>v*D)},pole,G,edge)}};
// every blow as often as there are ways into it: bone_sweep_r out of standing, bone_sweep_r_G out of the ground, ...
const ways=()=>{const out={};for(const [n,m] of Object.entries(BONE)){if(!m.from){out[n]=m;continue}for(const [w,[d,pre]] of Object.entries(m.from)){const t0=pre.at(-1)[0],keys=[...pre,...at(d,m.keys).filter(([t])=>t>t0+1e-6)],sh=v=>v===undefined?v:+(v+d).toFixed(3),len=sh(m.len);/* a foot stands from one moment to the next where both have it on the same spot of the ground */const plant={};for(const [k,c] of [['LF','l'],['RF','r']]){let now=null;const q=[];for(const [t,x] of keys){if(x[k])now=x[k];if(!x._||x[k])q.push([t,now])}const P=plant[c]=[];for(let i=1;i<q.length;i++){const [t0,a]=q[i-1],[t1,b]=q[i];if(a[1]<.14&&a.every((v,j)=>v===b[j])){if(P.at(-1)?.[1]===t0)P.at(-1)[1]=t1;else P.push([t0,t1])}}}
   out[w==='H'?n:n+'_'+w]={...m,base:n,starts:w,keys,plant,len,...Object.fromEntries(['hit','cut','flow','again','late','home','free'].map(k=>[k,sh(m[k])]))};}}
 for(const [n,m] of Object.entries(out))if(m.starts&&m.starts!=='H'){const o=Object.keys(out).find(k=>out[k].to===m.starts);m.like=[o,Math.round(out[o].again*120)];}
 // whose arms are asked for has to be there before
 const order=[],put=n=>{if(order.includes(n))return;if(out[n].like)put(out[n].like[0]);order.push(n)};Object.keys(out).forEach(put);return Object.fromEntries(order.map(n=>[n,out[n]]))};
export const bone=(THREE,node,names,S,hold,idle,only,CLIPS,put,back)=>{let W=ways();if(only){const need=new Set(),add=n=>{need.add(n);if(W[n].like)add(W[n].like[0])};add('bone_idle');for(const n in W)if(new RegExp(only).test(n))add(n);W=Object.fromEntries(Object.entries(W).filter(([n])=>need.has(n)))}const grown=([tip,was])=>G=>was+(tip-was)*ss((G-.5)/.5),M=Object.fromEntries(Object.entries(W).map(([n,m])=>[n,{events:[],...m,az:1,long:grown([TIP,1.118]),longL:grown(LEFT.torch),low:m.low??.04,lowL:m.lowL??.26,fps:m.loop?60:120,size:m.size||(()=>1),free_start:/grow/.test(n),free_end:/crumble/.test(n)}])),out={},plan=planned(hold.giant),said=console.log;
 // twice: once to learn what every moment asks of the arms, then with the turns that serve the whole move best
 console.log=()=>{};grabbed(THREE,node,names,S,plan.ask,idle,M);console.log=said;plan.solve(M);const made=grabbed(THREE,node,names,S,plan.arm,idle,M);
 for(const [n,m] of Object.entries(W)){const c=made[n];if(m.hit===undefined){out[n]={...c,torch:0,extra:{hand:'both',whole:true,giant:1,...(m.raise?{raise:m.raise}:{}),...(m.size?{part:false,...(m.grown?{grown:m.grown}:{}),grow:m.grow}:{})}};continue}
  const sides=m.hand==='both'?['right','left']:[m.hand==='l'?'left':'right'];
  out[n]={...c,torch:0,own:[...sides.map(side=>({t:m.hit,name:'strike_hits',side})),...[['left',m.plant.l],['right',m.plant.r]].flatMap(([side,q])=>q.filter(([t])=>t>0).map(([t])=>({t,name:'foot_down',side}))),...sides.map(side=>({t:m.hit,name:'impact',side,strength:m.power,hold:.09,on:m.on}))].sort((a,b)=>a.t-b.t),timing:{wind:m.wind,hit:m.hit,cut:m.cut,dodge:m.flow,free:m.free,chain:m.again,late:m.late,home:m.home,end:m.len},
   extra:{hand:m.hand,whole:true,giant:1,base:m.base,starts:m.starts,leaves:m.to,plant:m.plant,flow_from:m.flow,again_from:m.again,impact:{t:m.hit,hold:.09,strength:m.power,on:m.on}}}}
 // whatever else becomes of him while the bone has him (he rolls, is struck, seized, thrown): his body does what it always does, the arms go out to both sides of it and what they hold trails beside him, off the ground. So he rolls between them as under a yoke, and nothing passes through him
 if(CLIPS){const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),UP=V(0,1),wp=n=>V().setFromMatrixPosition(node[n].matrixWorld),bindQ=node.Spine2.getWorldQuaternion(new THREE.Quaternion()).invert(),ARM=['RightArm','RightForeArm','RightHand','LeftArm','LeftForeArm','LeftHand'],own=node.hand_r.quaternion.clone();
  for(const n of ['roll','hit','seized','held','thrown','knocked_flying','land_hard','rise','pulled','crushed','death','drop_land','flung_land','torn_land']){const c=CLIPS[n];if(!c)continue;const N='bone_'+n,fps=c.fps||30,F=Math.round(c.len*fps),l=[];plan.every[N]=fps>60?4:fps>30?2:1;
   for(const pass of [0,1]){let was=null;for(let i=0;i<=F;i++){const p=c.at(Math.min(i/F*c.len,c.len-1e-4));put({...p,sq:null});const x=V(1).applyQuaternion(node.Spine2.getWorldQuaternion(new THREE.Quaternion()).multiply(bindQ)).setY(0);if(n==='roll')/* over his shoulder: only the body goes over */x.set(1,0,0);else if(x.length()<.25)x.copy(was||V(1));x.normalize();if(was)x.lerp(was,.6).normalize();was=x.clone();const z=x.clone().cross(UP),roll=n==='roll';
     for(const [S_,k,w] of [['Right','hand_r',-1],['Left','hand_l',1]]){const a=wp(S_+'Arm'),y=Math.max(roll?.65:.55,a.y-.28),c_=a.clone().addScaledVector(x,w*(/* never quite straight: a straight arm turns with his shoulder */roll?w<0?1.26:1.27:1.24)).addScaledVector(z,-.18).setY(y),L=w<0?TIP:LEFT.torch[0],air=Math.max(0,y-1.2),e=w<0?((.30+air*.85)-y)/L:roll?.02:Math.min(.42,.25+air*.1),d=x.clone().multiplyScalar(w).addScaledVector(z,w<0?-.42:-.25).normalize().multiplyScalar(Math.sqrt(1-e*e)).setY(e),pole=a.clone().addScaledVector(x,w*(.5)).addScaledVector(z,roll?-1:-.5).setY(a.y+(roll?w<0?.3:.6:-.2));
      if(pass)plan.arm(S_,k,c_,d,{},pole,1,null,N,i);else plan.ask(S_,k,c_,d,{},pole,1,null,N,i);}
     if(pass)l.push({h:p.h,q:names.map(n=>node[n].quaternion.clone()),sq:own});back();}
    if(!pass)plan.solve({[N]:{len:c.len,fps,loop:c.loop}});}
   out[N]={at:t=>l[Math.min(F,Math.round(t/c.len*F))],len:c.len,fps,loop:c.loop,torch:0,only:ARM,own:[],frames:l,extra:{part:true}};}
  // the roll. Out of a blow the arms have a long way to where he rolls between them: they turn from how it has left them (its own last picture), what lies on the far side comes over in front of him. At the end they begin to go home
  const R=out.bone_roll;if(R){const all=q=>ARM.map(n=>node[n].getWorldQuaternion(new THREE.Quaternion())),seen=c=>{const p=c;put({...p,sq:null});const q=all();back();return q},of=(n,t)=>out[n]&&seen(out[n].at(t)),L={S:['bone_sweep_r'],G:['bone_slam_r_S'],T:['bone_smash_l'],U:['bone_swing_l_T'],W:['bone_both']};for(const k in L)L[k]=of(L[k][0],BONE[L[k][0].replace(/_[ST]$/,'')].flow+(k==='G'||k==='U'?.0:0));
   const home=of('bone_idle',0);/* hero.js lets the arms down past this when he is struck or rolls in the middle of a blow */out.bone_idle.extra.arms=home.map(q=>q.toArray().map(v=>+v.toFixed(5)));const body=i=>CLIPS.roll.at(Math.min(i/(R.frames.length-1)*R.len,R.len-1e-4)),base=R.frames.map((p,i)=>{const b=body(i);put({...b,sq:null});ARM.forEach(n=>node[n].quaternion.copy(p.q[names.indexOf(n)]));node.Hips.updateWorldMatrix(true,true);const q=all();back();return q}),bend=(a,m,b,t)=>m?a.clone().slerp(m,t).slerp(m.clone().slerp(b,t),t):a.clone().slerp(b,t);
   for(const k of ['',...Object.keys(L)]){const from=L[k],m=k==='S'?L.G&&[...L.G.slice(0,3),...home.slice(3)]:k==='U'?L.T&&[...home.slice(0,3),...L.T.slice(3)]:null;if(k&&(!from||(k==='S'||k==='U')&&!m))continue;const l=base.map((q,i)=>{const T=i/60,b=body(i);put({...b,sq:null});ARM.forEach((n,j)=>{let w=q[j].clone();if(from)w=bend(from[j],m?.[j],w,ss(T/((k==='U'?j<3:k==='S'&&j>2)?.15:TT)));w.slerp(home[j],HK*ss((T-HB)/HF));const o=node[n];o.quaternion.copy(o.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(w)).normalize();o.updateWorldMatrix(false,true)});const p={h:b.h,q:names.map(n=>node[n].quaternion.clone()),sq:own};back();return p});
    out['bone_roll'+(k&&'_'+k)]={...R,at:t=>l[Math.min(l.length-1,Math.round(t*60))],frames:l}}}}
 return out};
