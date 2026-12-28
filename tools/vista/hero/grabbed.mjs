// What happens to him when something far stronger takes hold of him: seized, held, thrown, struck away, landing, getting up, pulled, crushed. Set by hand as moments, joined by curves that do not swing past them.
// Metres, seconds, degrees. He faces +Z, his left is +X. No way over the ground is in the clips (the game moves him), the height above it is: it rises, flies and lands by itself.
//   y, x, z      his hips. down: 1 = he lies or kneels with his whole weight, his height is then whatever part of him is lowest; also in the air nothing of him goes below the ground
//   r            hips [pitch (+ forward), yaw, roll]; tw: turned about his own length
//   s, h         back against the hips, head against the chest [pitch, yaw, roll]
//   R, L         a hand from its shoulder, in the frame of the chest; Rd, Ld: where blade and torch point; Re, Le: where the elbow goes. dw: 1 = Rd is meant in the world, LD the same for the torch
//   lf, rf       an ankle from its hip joint, in the frame of the hips; lk, rk: where the knee points; lp, rp: pitch of the foot
//   RH           the right hand in the world [x,y,z,how much]
//   LH           the left hand in the world, the same. With a weapon in both hands it is how far it has let go of the hilt, and Ld (LD 1) says how the fist lies
//   A            only for a weapon in both hands (a move with two: how far down the hilt the left fist sits, metres; low: how deep the point may go): [azimuth (+ his left), height, roll of the blade about itself, 1], degrees in the world; roll 0 has its flat up
//   LF, RF       an ankle in the world [x,y,z,how much], then lp, rp are in the world as well
//   lw, rw       how far a foot that stands in the world is turned (+ to his left)
// what a key does not name stays as it was; with _:1 it goes on its way as if the key were not there
const D=Math.PI/180,G=9.8;
const START={y:.99,x:0,z:0,down:0,r:[0,0,0],tw:0,s:[0,0,0],h:[0,0,0],R:[-.14,-.48,.10],Rd:[-.25,-.35,.85],Re:[-.5,-.4,-.4],dw:0,L:[.30,-.20,.36],Ld:[.15,1,.1],Le:[.4,-.6,-.1],LD:0,lf:[.05,-.78,.04],rf:[-.05,-.78,-.02],lk:[.12,0,1],rk:[-.12,0,1],lp:0,rp:0,lw:0,rw:0,LF:[.15,.135,.10,0],RF:[-.17,.135,-.02,0],RH:[0,0,0,0],LH:[0,0,0,0],A:[0,0,0,0]};
// the moment his shoulders meet the ground: head first on his way, on his back, legs still flying
const HITS={down:1,x:0,z:0,r:[-104,0,8],tw:-8,s:[14,6,0],h:[26,0,-6],R:[-.44,.18,.10],Rd:[-.75,.35,.35],Re:[-.6,-.2,-.2],dw:0,L:[.42,.22,.12],Ld:[.65,.55,.45],Le:[.6,-.2,-.2],LD:0,lf:[.12,-.52,.50],rf:[-.10,-.66,.26],lk:[.2,.4,1],rk:[-.2,.3,1],lp:25,rp:35,LF:[.15,.135,.30,0],RF:[-.17,.135,.1,0]};
// where he comes to lie
const LIES={down:1,y:.18,x:0,z:-.42,r:[-86,-7,0],tw:9,s:[8,6,4],h:[8,24,0],R:[-.45,-.16,-.13],Rd:[-.80,.02,.55],Re:[-.7,-.3,-.3],dw:1,L:[.44,-.12,.05],Ld:[.86,.16,-.35],Le:[.5,-.5,-.5],LD:1,lf:[.12,-.44,.36],rf:[-.10,-.79,.03],lk:[.25,.1,1],rk:[-.35,0,1],lp:32,rp:22,LF:[.17,.135,.28,0],RF:[-.16,.135,.05,0]};
const HELD={y:1.46,down:0,x:0,z:0,r:[-10,0,5],tw:0,s:[-12,14,6],h:[-20,-12,4],R:[-.42,-.10,.20],Rd:[-.55,.35,.75],Re:[-.7,-.5,-.1],dw:0,L:[.44,.12,.14],Ld:[.45,.85,.2],Le:[.6,-.4,-.3],LD:0,lf:[.10,-.56,.36],rf:[-.08,-.72,-.20],lk:[.2,.1,1],rk:[-.15,0,1],lp:20,rp:38,LF:[.15,.135,.1,0],RF:[-.17,.135,0,0]};
export const MOVES={
 // the grip closes on his chest and he is off his feet
 seized:{len:.42,fade:.05,next:'held',events:[[.0,'gripped'],[.12,'lift_off']],keys:[[0,{y:.98,r:[-3,0,0],s:[4,0,0],h:[10,0,0],LF:[.15,.135,.10,1],RF:[-.17,.135,-.02,1]}],
  [.06,{y:.98,z:-.05,r:[-16,4,0],s:[-20,8,0],h:[40,0,0],R:[-.26,-.18,.42],Rd:[-.35,.25,.9],L:[.26,-.02,.46],Ld:[.1,.75,.65],LF:[.15,.15,.11,1],RF:[-.17,.17,.0,1],lp:-14,rp:10}],
  [.12,{y:1.10,z:-.03,r:[-24,8,5],s:[-14,-12,-6],h:[4,8,0],R:[-.48,.05,.24],Rd:[-.6,.6,.5],L:[.48,.16,.16],Ld:[.7,.7,.1],LF:[.15,.24,.16,0],RF:[-.17,.26,.02,0],lf:[.08,-.72,.32],rf:[-.08,-.76,.02],lp:10,rp:30}],
  [.22,{y:1.36,z:0,r:[-20,4,8],s:[-24,-20,-8],h:[-38,10,4],R:[-.44,.22,.04],Rd:[-.7,.65,-.2],L:[.42,.30,-.04],Ld:[.75,.55,-.35],lf:[.12,-.42,.52],rf:[-.09,-.74,.20],lp:15,rp:40}],
  [.32,{y:1.49,r:[-14,-2,2],s:[-4,4,2],h:[-14,-4,0],R:[-.46,.06,.18],Rd:[-.75,.45,.45],L:[.46,.20,.08],Ld:[.6,.75,.1],lf:[.11,-.46,.46],rf:[-.09,-.62,-.32],lp:15,rp:45}],[.42,HELD]]},
 // he fights the grip: it squeezes four times in one turn (the Bottled Hand's .107 and .417, twice); he hacks at it with an arm that has no room, pushes with the other, his legs find nothing
 held:{len:1.24,loop:1,fade:.08,events:[],keys:[[0,HELD],
  [.12,{y:1.45,r:[-4,-4,-2],s:[16,-10,-4],h:[-42,6,0],R:[-.34,-.16,.32],Rd:[-.2,.35,.95],L:[.40,.02,.28],Ld:[.35,.9,.35],lf:[.09,-.66,.10],rf:[-.08,-.50,.34],lp:35,rp:15}],
  [.27,{y:1.47,r:[-14,-6,-7],s:[-16,-20,-8],h:[-6,20,-4],R:[-.46,.12,.12],Rd:[-.65,.75,.1],L:[.46,.16,.02],Ld:[.8,.55,-.1],lf:[.10,-.70,-.28],rf:[-.10,-.44,.48],lp:42,rp:10}],
  [.43,{y:1.445,r:[-3,2,3],s:[18,6,4],h:[-46,-8,0],R:[-.32,.02,.40],Rd:[-.05,.1,1],L:[.36,.08,.34],Ld:[.1,.85,.5],lf:[.08,-.56,.24],rf:[-.09,-.66,.12],lp:25,rp:32}],
  [.60,{y:1.465,r:[-13,6,8],s:[-14,22,9],h:[0,-24,5],R:[-.44,-.20,.16],Rd:[-.9,-.1,.4],L:[.40,.28,.10],Ld:[.35,.9,-.25],lf:[.11,-.40,.50],rf:[-.09,-.68,-.34],lp:8,rp:48}],
  [.74,{y:1.44,r:[-2,-2,0],s:[20,-6,-6],h:[-38,10,0],R:[-.36,-.02,.34],Rd:[-.3,.55,.8],L:[.46,-.06,.18],Ld:[.75,.6,.3],lf:[.10,-.62,.20],rf:[-.09,-.56,.10],lp:28,rp:26}],
  [.90,{y:1.47,r:[-15,-5,-8],s:[-18,-18,-6],h:[-10,16,-6],R:[-.40,.26,.04],Rd:[-.5,.8,-.35],L:[.44,.08,.16],Ld:[.65,.75,.15],lf:[.10,-.74,-.22],rf:[-.11,-.40,.46],lp:45,rp:5}],
  [1.05,{y:1.445,r:[-4,3,2],s:[17,8,5],h:[-44,-6,2],R:[-.28,.04,.42],Rd:[.1,-.05,1],L:[.38,.18,.28],Ld:[.2,.95,.2],lf:[.09,-.54,.30],rf:[-.08,-.70,.08],lp:22,rp:36}],[1.24,HELD]]},
 // let go and flung away over his heels, once round and a quarter
 thrown:{len:.64,fade:.06,next:'land_hard',events:[[0,'released']],travel:{way:-1,metres:4.2},fly:[1.46,0],keys:[[0,{...HELD,r:[-6,0,5]}],
  [.08,{r:[-42,-8,14],tw:-6,s:[26,-10,-8],h:[30,0,0],R:[-.30,-.06,.44],Rd:[-.3,.2,.95],L:[.26,.02,.48],Ld:[.1,.5,.85],lf:[.10,-.56,.50],rf:[-.09,-.66,.36],lp:25,rp:35}],
  [.22,{r:[-158,-14,20],tw:-24,s:[-22,14,-10],h:[-24,10,0],R:[-.50,.18,-.08],Rd:[-.8,.5,-.3],L:[.50,.12,-.10],Ld:[.85,.35,-.4],lf:[.18,-.70,-.20],rf:[-.14,-.50,.42],lp:40,rp:20}],
  [.38,{r:[-272,-6,-10],tw:16,s:[18,-16,10],h:[16,-12,0],R:[-.44,-.18,.24],Rd:[-.7,-.4,.6],L:[.40,.26,.20],Ld:[.5,.8,.3],lf:[.10,-.40,.44],rf:[-.16,-.70,-.10],lp:15,rp:45}],
  [.52,{r:[-380,2,-6],tw:6,s:[24,8,0],h:[24,0,0],R:[-.42,.06,.32],Rd:[-.6,.3,.7],L:[.46,.08,.22],Ld:[.7,.6,.4],lf:[.10,-.38,.52],rf:[-.09,-.46,.40],lp:10,rp:20}],[.64,{...HITS,r:[-464,0,8]}]]},
 // struck at full speed by something that does not stop: he folds round the blow, then it takes him flat through the air
 knocked_flying:{len:.60,fade:.04,next:'land_hard',events:[[0,'struck'],[.04,'lift_off']],travel:{way:-1,metres:6},fly:[1.10,.05],keys:[[0,{y:.99,r:[2,0,0],s:[10,0,0],h:[14,0,0],R:[-.24,-.30,.38],Rd:[-.3,.05,.95],L:[.24,-.12,.46],Ld:[.1,.75,.6],LF:[.15,.135,.12,0],RF:[-.17,.135,.02,0]}],
  [.05,{y:1.10,z:-.10,r:[16,10,-6],s:[44,10,-6],h:[34,0,0],R:[-.12,-.06,.54],Rd:[-.15,-.1,1],Re:[-.7,-.3,.1],L:[.10,.02,.55],Ld:[.2,.35,.9],lf:[.08,-.62,.46],rf:[-.09,-.68,.36],lp:10,rp:20}],
  [.15,{z:-.06,r:[-14,22,-14],tw:-10,s:[38,12,-8],h:[22,8,0],R:[-.20,.04,.52],Rd:[-.4,.3,.85],L:[.22,.10,.50],Ld:[.4,.5,.75],lf:[.10,-.56,.54],rf:[-.09,-.64,.44],lp:15,rp:30}],
  [.32,{z:0,r:[-62,20,-10],tw:-30,s:[-14,14,-6],h:[-26,10,-4],R:[-.46,.26,.04],Re:[-.6,-.2,-.2],Rd:[-.7,.65,.1],L:[.50,.16,-.04],Ld:[.85,.45,-.2],lf:[.16,-.68,.30],rf:[-.12,-.76,.08],lp:30,rp:45}],
  [.47,{r:[-88,8,4],tw:-22,s:[-6,8,0],h:[4,4,-4],R:[-.42,.34,.06],Rd:[-.6,.75,.2],L:[.44,.28,.06],Ld:[.7,.65,.2],lf:[.14,-.50,.50],rf:[-.12,-.70,.24],lp:20,rp:40}],[.60,HITS]]},
 // shoulders, hips, heels; then he slides on his back, turning, until the snow has stopped him
 land_hard:{len:1.10,fade:.03,next:'rise',events:[[0,'body_down'],[.24,'body_down'],[.30,'slides'],[.95,'stops']],travel:{way:-1,metres:1.6,to:.95},keys:[[0,HITS],
  [.07,{r:[-122,-4,4],tw:-14,s:[34,4,4],h:[38,0,-4],R:[-.46,.02,.24],Rd:[-.8,.0,.6],L:[.46,.06,.26],Ld:[.8,.3,.5],lf:[.12,-.36,.58],rf:[-.10,-.46,.52],lp:10,rp:15}],
  [.16,{down:.55,y:.40,z:-.03,r:[-101,-8,-6],tw:4,s:[-14,8,0],h:[-14,0,0],R:[-.48,.16,.12],Rd:[-.8,.4,.4],L:[.48,.18,.08],Ld:[.8,.5,.2],lf:[.13,-.62,.34],rf:[-.11,-.74,.18],lp:28,rp:36}],
  [.25,{down:1,z:-.06,r:[-88,-12,-6],tw:20,s:[4,10,0],h:[22,10,0],R:[-.50,.02,-.04],Rd:[-.85,.1,.45],dw:1,L:[.50,.02,-.02],Ld:[.9,.14,-.2],LD:1,lf:[.13,-.76,.10],rf:[-.13,-.79,.04],lp:30,rp:34}],
  [.36,{z:-.12,r:[-91,-16,-4],tw:34,s:[14,14,6],h:[4,18,0],R:[-.40,.26,.12],Rd:[-.7,.12,-.4],L:[.44,.12,.06],Ld:[.85,.16,-.45],lf:[.13,-.58,.38],rf:[-.12,-.74,.18],lp:18,rp:30}],
  [.58,{z:-.24,r:[-87,-20,0],tw:4,s:[4,10,8],h:[16,20,0],R:[-.47,.06,-.10],Rd:[-.9,.1,.1],L:[.46,.02,.02],Ld:[.86,.14,-.45],lf:[.12,-.66,.24],rf:[-.11,-.78,.06],lp:30,rp:28}],
  [.86,{z:-.36,r:[-87,-11,0],tw:-2,s:[4,8,4],h:[2,24,0],R:[-.47,-.08,-.12],Rd:[-.85,.02,.4],lf:[.12,-.56,.28],rf:[-.10,-.79,.04]}],[1.10,LIES]]},
 // onto the left elbow, a foot under him, the sword into the snow, and up
 rise:{len:1.70,raise:[1.02,1.42],fade:.08,torch:0,idle:.30,events:[[.34,'hand_down'],[.62,'foot_down','left'],[1.24,'foot_down','right']],timing:{free:1.35,end:1.70},keys:[[0,LIES],
  [.30,{y:.20,z:-.44,r:[-72,-12,0],tw:26,s:[34,10,-6],h:[18,-14,0],R:[-.34,-.18,.34],Rd:[-.7,.12,.7],L:[.34,-.38,-.18],Ld:[.85,.25,.2],Le:[.3,-.2,-.9],lf:[.10,-.46,.42],rf:[-.10,-.74,.16],lp:20,rp:20}],
  [.56,{down:0,y:.30,z:-.40,r:[-34,-14,4],tw:12,s:[38,4,-10],h:[-4,4,4],R:[-.26,-.22,.40],Rd:[-.45,-.2,.85],L:[.32,-.44,-.20],Ld:[.7,.5,.3],LF:[.17,.135,.14,1],RF:[-.17,.13,.12,.0],rf:[-.12,-.52,.40],lp:0,rp:30}],
  [.84,{y:.47,z:-.16,r:[6,-12,4],tw:0,s:[34,2,-4],h:[-10,6,2],R:[-.16,-.26,.42],Rd:[-.12,-.93,.30],Re:[-.8,-.1,-.3],L:[.40,-.32,.10],Ld:[.5,.85,.1],Le:[.6,-.3,-.4],lf:[.08,-.40,.40],rf:[-.08,-.40,-.10],rk:[-.2,-.5,.8],RF:[-.17,.14,-.50,1],rp:58}],
  [1.04,{y:.50,z:-.10,r:[24,-8,2],s:[30,0,0],h:[-22,4,0],R:[-.14,-.30,.40],Rd:[-.10,-.95,.28],L:[.42,-.24,.16],Ld:[.4,.9,.1],RF:[-.17,.15,-.46,1],rp:64}],
  [1.26,{down:0,y:.72,z:-.10,r:[26,-4,0],s:[24,0,0],h:[-20,0,0],R:[-.20,-.40,.30],Rd:[-.25,-.75,.6],L:[.40,-.18,.24],Ld:[.25,.95,.1],Le:[.4,-.6,-.1],RF:[-.17,.16,-.05,1],rk:[-.12,0,1],rp:8}],
  [1.46,{y:.90,z:-.03,r:[10,0,0],s:[10,0,0],h:[-6,0,0],R:[-.18,-.46,.18],Rd:[-.25,-.45,.85],L:[.34,-.19,.33],Ld:[.17,.98,.1],RF:[-.17,.135,-.02,1],rp:0}],[1.70,{y:.98,z:0,r:[0,0,0],s:[2,0,0],h:[0,0,0],R:[-.14,-.48,.10]}]]},
 // something draws him towards it and he cannot stand against it: he hangs back, heels in the snow, they slip and catch, the sword cuts a line behind him
 pulled:{len:.80,loop:1,fade:.09,events:[[0,'skids'],[.22,'foot_down','right'],[.62,'foot_down','left']],travel:{way:1,metres:5},keys:[[0,{y:.74,z:-.24,r:[-24,10,3],s:[14,-14,0],h:[14,4,0],R:[-.42,-.18,-.20],Rd:[-.35,-.55,-.8],Re:[-.7,-.3,-.4],dw:1,L:[.24,.02,.52],Ld:[.1,.72,.7],Le:[.6,-.5,0],LF:[.20,.15,.46,1],RF:[-.20,.17,.20,1],lp:-20,rp:-8}],
  [.12,{y:.70,z:-.16,r:[-12,16,6],s:[28,-20,-4],h:[-8,2,0],R:[-.46,-.08,-.18],L:[.18,.06,.54],Ld:[.0,.55,.85],LF:[.20,.15,.38,1],RF:[-.21,.27,.38,1],lp:-14,rp:-4}],
  [.24,{y:.72,z:-.26,r:[-27,4,-3],s:[10,-4,2],h:[18,0,0],R:[-.42,-.20,-.16],L:[.30,.10,.46],Ld:[.3,.85,.45],LF:[.20,.14,.24,1],RF:[-.21,.15,.52,1],lp:-2,rp:-24}],
  [.40,{y:.78,z:-.24,r:[-24,-8,-3],s:[14,8,0],h:[14,-4,0],R:[-.44,-.26,-.10],L:[.26,.04,.50],Ld:[.1,.75,.65],LF:[.20,.17,.16,1],RF:[-.20,.15,.44,1],lp:-4,rp:-20}],
  [.52,{y:.69,z:-.15,r:[-10,-14,-6],s:[30,16,4],h:[-10,-2,0],R:[-.48,-.04,-.14],L:[.22,-.04,.53],Ld:[.15,.5,.85],LF:[.21,.28,.40,1],RF:[-.20,.15,.36,1],lp:-4,rp:-14}],
  [.64,{y:.71,z:-.26,r:[-28,-2,3],s:[9,2,-2],h:[20,0,0],R:[-.42,-.18,-.16],L:[.32,.08,.45],Ld:[.35,.85,.4],LF:[.21,.15,.54,1],RF:[-.20,.14,.26,1],lp:-24,rp:-2}],[.80,'first']]},
 // two halves close on him: every bone goes to the middle; they let go and he comes down on a knee
 crushed:{len:1.60,raise:[.86,1.30],fade:.09,torch:0,idle:.30,events:[[.04,'crushes'],[.36,'released'],[.56,'knee_down'],[1.16,'foot_down','right']],timing:{free:1.15,end:1.60},keys:[[0,{y:1.00,r:[0,0,0],s:[6,0,0],h:[10,0,0],R:[-.16,-.24,.40],Rd:[-.2,.45,.85],L:[.14,-.16,.44],Ld:[.1,.95,.3],LF:[.14,.135,.08,1],RF:[-.15,.135,0,1]}],
  [.05,{y:1.05,r:[-4,0,3],s:[-14,0,-6],h:[-34,0,8],R:[.02,-.30,.26],Rd:[-.02,.96,.20],Re:[-.5,-.8,.1],L:[-.02,-.22,.30],Ld:[.05,.98,.15],Le:[.5,-.8,.1],LF:[.07,.20,.06,1],RF:[-.08,.21,.02,1],lp:38,rp:42}],
  [.13,{y:1.03,r:[-5,3,-3],s:[-10,-8,6],h:[-28,6,-8]}],[.21,{y:1.055,r:[-5,-3,3],s:[-18,7,-7],h:[-44,-6,8]}],[.29,{y:1.04,r:[-4,2,-2],s:[-14,-5,5],h:[-40,8,-6]}],
  [.37,{y:1.02,r:[2,0,0],s:[8,0,0],h:[-8,0,0],R:[-.12,-.26,.34],Rd:[-.3,.6,.75],L:[.20,-.20,.36],Ld:[.35,.9,.2],LF:[.13,.17,.16,1],RF:[-.12,.17,-.06,1],lp:12,rp:34}],
  [.56,{y:.52,z:-.06,r:[18,0,3],s:[36,4,0],h:[22,0,0],R:[-.14,-.32,.38],Rd:[-.12,-.93,.34],Re:[-.8,-.1,-.3],L:[.40,-.34,.12],Ld:[.5,.85,.1],LF:[.16,.135,.24,1],RF:[-.16,.16,-.44,1],rk:[-.2,-.5,.8],lp:0,rp:62}],
  [.70,{y:.47,r:[24,0,4],s:[44,4,0],h:[26,0,0]}],[.90,{y:.50,r:[20,0,2],s:[34,0,0],h:[-4,0,0]}],
  [1.16,{y:.74,z:-.04,r:[24,0,0],s:[24,0,0],h:[-20,0,0],R:[-.20,-.40,.30],Rd:[-.25,-.75,.6],L:[.40,-.20,.22],Ld:[.25,.95,.1],LF:[.15,.135,.10,1],RF:[-.17,.14,-.03,1],rk:[-.12,0,1],rp:6}],
  [1.36,{y:.90,z:-.02,r:[10,0,0],s:[10,0,0],h:[-6,0,0],R:[-.18,-.46,.18],Rd:[-.25,-.45,.85],L:[.34,-.19,.33],Ld:[.17,.98,.1],RF:[-.17,.135,-.02,1],rp:0}],[1.60,{y:.98,z:0,r:[0,0,0],s:[2,0,0],h:[0,0,0],R:[-.14,-.48,.10]}]]}};
// what of him touches the ground first: joint and how thick he is there (cape and coat between him and the snow are counted in)
const SKIN=[['Hips',.165],['Spine1',.175],['Spine2',.170],['Neck',.12],['Head',.135],['HeadTop_End',.05],['LeftArm',.10],['RightArm',.10],['LeftForeArm',.065],['RightForeArm',.065],['LeftHand',.05],['RightHand',.05],['LeftUpLeg',.13],['RightUpLeg',.13],['LeftLeg',.075],['RightLeg',.075],['LeftFoot',.075],['RightFoot',.075],['LeftToeBase',.031],['RightToeBase',.034],['LeftToe_End',.02],['RightToe_End',.02]];
// curves through the moments of every number, without swinging past them
const curve=(k,loop,len)=>{const n=k.length,m=k.map(([t,v],i)=>{let a,b;if(i>0)a=(v-k[i-1][1])/(t-k[i-1][0]);if(i<n-1)b=(k[i+1][1]-v)/(k[i+1][0]-t);if(loop&&i===0)a=(v-k[n-2][1])/(len-k[n-2][0]);if(loop&&i===n-1)b=(k[1][1]-v)/k[1][0];if(a===undefined)return b*.5;if(b===undefined)return a*.35;return a*b<=0?0:2*a*b/(a+b)});return t=>{let i=0;while(i<n-2&&t>k[i+1][0])i++;const h=k[i+1][0]-k[i][0],u=Math.max(0,Math.min(1,(t-k[i][0])/h));return k[i][1]*(1+2*u)*(1-u)**2+m[i]*h*u*(1-u)**2+k[i+1][1]*u*u*(3-2*u)+m[i+1]*h*u*u*(u-1)}};
export const grabbed=(THREE,node,names,S,arm,idle,moves=MOVES)=>{
 const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Qn=()=>new THREE.Quaternion(),wp=n=>V().setFromMatrixPosition(node[n].matrixWorld),wq=n=>node[n].getWorldQuaternion(Qn()),about=(a,d)=>Qn().setFromAxisAngle(a,d*D),X=V(1),Y=V(0,1),Z=V(0,0,1),turn=(r,tw=0)=>about(Y,r[1]).multiply(about(X,r[0])).multiply(about(Z,r[2])).multiply(about(Y,tw)),ss=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 const bind=[];node.root.traverse(b=>bind.push([b,b.position.clone(),b.quaternion.clone()]));const B={};for(const n of names)B[n]=wq(n);const LONG=wp('hand_r').distanceTo(wp('sword_tip'))+.0,set=(n,q)=>{const b=node[n];b.quaternion.copy(wq(b.parent.name).invert().multiply(q)).normalize();b.updateWorldMatrix(false,true)};
 const frame=n=>wq(n).multiply(B[n].clone().invert()),bend=(n,F,q)=>set(n,F.clone().multiply(q).multiply(F.clone().invert()).multiply(wq(n)));
 const leg=(s,ank,knee,foot)=>{const U=s+'UpLeg',L=s+'Leg',F=s+'Foot',a=wp(U),l1=node[L].position.length(),l2=node[F].position.length(),u=ank.clone().sub(a),l=Math.max(.24,Math.min(u.length(),(l1+l2)*.9985));u.normalize();const p=knee.clone().addScaledVector(u,-knee.dot(u)).normalize(),k=(l*l+l1*l1-l2*l2)/(2*l),e=u.clone().multiplyScalar(k).addScaledVector(p,Math.sqrt(Math.max(0,l1*l1-k*k))),ua=e.clone().normalize(),fa=u.clone().multiplyScalar(l).sub(e).normalize();
  let q=wq('Hips').multiply(node[U].quaternion.clone().copy(bind.find(b=>b[0]===node[U])[2]));q.premultiply(Qn().setFromUnitVectors(node[L].position.clone().normalize().applyQuaternion(q),ua));const f=Z.clone().applyQuaternion(B[U].clone().invert()).applyQuaternion(q);f.addScaledVector(ua,-f.dot(ua)).normalize();q.premultiply(Qn().setFromAxisAngle(ua,Math.atan2(f.clone().cross(p).dot(ua),f.dot(p))));set(U,q);
  set(L,Qn().setFromUnitVectors(wp(F).sub(wp(L)).normalize(),fa).multiply(wq(L)));set(F,foot.clone().multiply(B[F]));set(s+'ToeBase',foot.clone().multiply(B[s+'ToeBase']))};
 const lowest=p=>Math.min(...SKIN.filter(([n])=>!(/Foot|Toe/.test(n)&&(n[0]==='L'?p.LF:p.RF)[3]>.5)).map(([n,r])=>node[n].getWorldPosition(V()).y-r));
 // the hilt turned in the closed fists until the blade lies as asked
 const rolled=(b,az,roll)=>{const x=V(Math.cos(az*D),0,-Math.sin(az*D));x.addScaledVector(b,-x.dot(b)).normalize().applyAxisAngle(b,roll*D);return wq('RightHand').invert().multiply(Qn().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,b,x.clone().cross(b))))};
 const out={};for(const [name,m] of Object.entries(moves)){
  // every number a curve of its own
  let now=structuredClone(START);const at=m.keys.map(([t,k],i)=>{if(k==='first')return null;now={...now,...structuredClone(k)};delete now._;return k._?[t,now,k]:[t,now]});if(at.at(-1)===null)at[at.length-1]=[m.len,at[0][1]];const C={};for(const k in START)C[k]=Array.isArray(START[k])?START[k].map((_,i)=>curve(at.filter(a=>!a[2]||a[2][k]).map(([t,p])=>[t,p[k][i]]),m.loop,m.len)):curve(at.filter(a=>!a[2]||a[2][k]!==undefined).map(([t,p])=>[t,p[k]]),m.loop,m.len);
  const get=t=>Object.fromEntries(Object.entries(C).map(([k,c])=>[k,Array.isArray(c)?c.map(f=>f(t)):c(t)])),fps=m.fps||60,N=Math.round(m.len*fps),memR={},memL={},l=[];let wrist=0,miss=[0,0],hilt=null;const tell={},late=(s,t,d)=>{if(d>.03)(tell[s]??=new Map()).set(t.toFixed(1),Math.max(d,tell[s].get(t.toFixed(1))||0))};
  /* a blade that is swung fast goes edge first */const dir=t=>{const [z,e]=get(Math.max(0,Math.min(m.len,t))).A.map(v=>v*D);return V(Math.sin(z)*Math.cos(e),Math.sin(e),Math.cos(z)*Math.cos(e))},way=t=>dir(t+.012).sub(dir(t-.012)).divideScalar(.024),along=t=>{/* the fist turns for it in good time, and back at leisure */const d=way(t),v=d.length();let k=0;for(let u=-.36;u<=.361;u+=.04)k=Math.max(k,ss((way(t+u).length()-2)/12)*ss((.38-Math.abs(u))/.28));return v>.3&&k>0?[d.normalize(),2.4*k*ss(v/1.5)]:null};
  const one=t=>{for(const [b,p,q] of bind){b.position.copy(p);b.quaternion.copy(q);}node.root.updateMatrixWorld(true);const p=get(t),H=node.Hips;
   if(m.fly&&t>=m.fly[1]){/* thrown weight: only gravity bends his way */const T=m.len-m.fly[1],u=t-m.fly[1],v=(m.lands-m.fly[0]+G/2*T*T)/T;p.y=m.fly[0]+v*u-G/2*u*u;p.down=0;}
   H.position.set(p.x,p.y,p.z);H.quaternion.copy(turn(p.r,p.tw).multiply(B.Hips));H.updateWorldMatrix(false,true);
   const hF=frame('Hips');for(const n of ['Spine','Spine1','Spine2'])bend(n,hF,turn(p.s.map(v=>v/3)));const cF=frame('Spine2');bend('Neck',cF,turn(p.h.map(v=>v*.45)));bend('Head',cF,turn(p.h.map(v=>v*.55)));
   const limbs=()=>{for(const [s,f,F,k,q,fw] of [['Left',p.lf,p.LF,p.lk,p.lp,p.lw],['Right',p.rf,p.RF,p.rk,p.rp,p.rw]]){const w=Math.max(0,Math.min(1,F[3])),x=s==='Left'?1:-1,a=V(...f).applyQuaternion(hF).add(wp(s+'UpLeg')).lerp(V(F[0],F[1],F[2]),w),own=hF.clone().multiply(about(X,q)),std=about(Y,x*8+fw).multiply(about(X,q)),kn=V(...k).applyQuaternion(hF);if(w>0){kn.lerp(fw?V(x*.18,.1,1).applyAxisAngle(Y,fw*D):V(x*.18,.1,1),w*(k[1]<-.3?0:.6));own.slerp(std,w);}leg(s,a,kn,own);if(m.two&&w>.99)late(s,t,wp(s+'Foot').distanceTo(a));}
    for(const [s,k,h,d,e,world,long,mem] of [['Right','hand_r',p.R,p.Rd,p.Re,p.dw,typeof m.long==='function'?m.long(m.size(t)):m.long||LONG,memR],['Left','hand_l',p.L,p.Ld,p.Le,p.LD,.62,memL]]){const a=wp(s+'Arm'),c=V(...h).applyQuaternion(cF).add(a),b=V(...d).normalize();b.lerp(b.clone().applyQuaternion(cF),1-world).normalize();if((m.two||m.az)&&s==='Right'){const [z,e]=p.A.map(v=>v*D);b.set(Math.sin(z)*Math.cos(e),Math.sin(e),Math.cos(z)*Math.cos(e));}const wh=s==='Right'?p.RH:p.LH;if(wh[3]>0)c.lerp(V(...wh),Math.min(1,wh[3]));c.y=Math.max(c.y,.085);const low=m.low??(long<.7?.10:.03);/* neither point nor flame goes into the ground */if(c.y+b.y*long<low){const y=(low-c.y)/long,r=Math.hypot(b.x,b.z)||1,q=Math.sqrt(1-y*y)/r;b.set(b.x*q,y,b.z*q);}if(m.two){if(s==='Right')hilt=b;else{const off=Math.min(1,p.LH[3]),d=b.clone();b.copy(hilt).lerp(d,off).normalize();c.lerpVectors(wp('hand_r').addScaledVector(hilt,-m.two),V(...p.LH),off);}}const o=arm(s,k,c,b,mem,a.clone().add(V(...e).applyQuaternion(cF)),m.size?.(t),s==='Right'&&m.az&&!m.loop?along(t):null,name,Math.round(t*fps));if(o.wrist>wrist){wrist=o.wrist;if(process.env.WRIST&&t>.02)console.log('  wrist',name,s,t.toFixed(3),(wrist/D).toFixed(0));}if(m.two||m.az)late(s+' hand',t,o.miss);miss[s==='Right'?0:1]=Math.max(miss[s==='Right'?0:1],o.miss);}};
   limbs();for(let i=0;i<4;i++){const g=lowest(p),up=g<0?-g*(p.down>.99?1:1):-g*p.down;if(Math.abs(up)<5e-4)break;H.position.y+=up;H.updateWorldMatrix(false,true);limbs();}
   return{q:names.map(n=>node[n].quaternion.clone()),h:H.position.clone().divideScalar(S),y:H.position.y,...(m.two?{sq:rolled(hilt,p.A[0],p.A[2])}:{})}};
  if(m.fly){const f=m.fly;m.fly=null;m.lands=one(m.len).y;m.fly=f;memR.on=memL.on=0;}
  if(m.loop)for(let i=0;i<N;i++)one(i/N*m.len);for(let i=0;i<=N;i++)l.push(one(i/N*m.len));
  if(m.loop)/* what the arms still remember of the turn before is laid over the first moments */{const e=l[N];for(let i=0;i<6;i++){const w=1-ss(i/6);l[i].q.forEach((q,n)=>q.slerp(e.q[n],w));l[i].h.lerp(e.h,w);}}
  if(m.idle){const z=idle(0);for(let i=0;i<=N;i++){const w=ss((i/fps-(m.len-m.idle))/(m.idle-1/60));if(w>0){l[i].q.forEach((q,n)=>q.slerp(z.q[n],w));l[i].h.lerp(z.h,w);}}}
  console.log(name+': lands at',m.lands?.toFixed(2)??'-','wrist up to',(wrist/D).toFixed(0),m.two||m.az?'hands miss '+miss.map(v=>(v*100).toFixed(1)).join(' ')+' cm'+Object.entries(tell).map(([s,q])=>'; '+s+' does not reach: '+[...q].map(([t,d])=>t+' s '+(d*100).toFixed(0)).join(', ')).join(''):'');
  out[name]={at:t=>l[Math.round(t/m.len*N)],len:m.len,loop:m.loop,fps,frames:l,torch:m.torch??0,own:m.events.map(([t,n,side])=>({t,name:n,...(side?{side}:{})})),fade:m.fade,next:m.next,travel:m.travel,raise:m.raise,timing:m.timing};}
 for(const [b,p,q] of bind){b.position.copy(p);b.quaternion.copy(q);}node.root.updateMatrixWorld(true);return out};
