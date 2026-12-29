// The three moves, right hand, as key poses. t: seconds in the clip. Between two keys every number goes evenly from one to the other (solve.mjs: line).
//   y x z   his hips     r s h  turn of hips, chest, head [forward, to his left about his own spine, to his right side], each against the world, none on top of the other
//   arm     where the fist is, seen from the right shoulder [azimuth, height, how far the arm is stretched, 1 all the way]       blade [azimuth, height]; azimuths run on past 180, so that the way round is said
//           In a cut the blade comes fifty degrees behind the arm: a sword in a fist stands across the forearm, in line with it the wrist would break
//   L R     his feet [x, z, ankle above its rest, turned out]: only seen when he does not walk under it
const L=[.17,.36,0,12],R=[-.24,-.28,.03,-38],k=(t,y,z,r,s,h,arm,blade,o={})=>[t,{x:0,y,z,r,s,h,arm,blade,L,R,...o}];
export const MOVES={
 // SPRINT CUT. Out of full flight: the blade is dragged back behind his right hip, his shoulder dips, then one flat cut from behind him right round to his left side, and he runs on out of it
 sprint_cut:{len:.85,wind:.24,hit:.265,cut:.385,dodge:.41,flow:.47,move:.55,again:.57,reach:1.95,grip:[90,-78],keys:[
  k(0,  .84,-.05,[28,-12,0],[70,-10,2],[14,0,0],  [-116,-34,.82],[-150,4]),
  k(.06,.80,-.04,[30,-22,2],[64,-28,5],[13,2,0],  [-126,-34,.88],[-158,2]),
  k(.12,.75,-.03,[32,-32,4],[60,-42,8],[12,2,0],  [-138,-34,.93],[-172,-10]),
  k(.185,.715,-.01,[33,-38,5],[58,-50,10],[10,4,0], [-142,-36,.96],[-186,-31]),
  k(.235,.71, .02,[32,-38,5],[57,-52,10],[10,4,0], [-138,-31,.97],[-194,-31]),
  k(.265,.72,.05,[29,-20,4],[52,-34,6],[10,2,0], [-104,-22,.97],[-170,-14]),
  k(.305,.75,.09,[24,12,0],[45,10,-2],[10,0,0], [-42,-9,.98],[-108,-8]),
  k(.345,.78,.11,[20,34,-4],[39,50,-8],[9,-2,0], [24,-2,.98],[-32,-3]),
  k(.385,.805,.11,[19,44,-5],[37,70,-10],[9,-4,0], [78,5,.97],[42,8]),
  k(.42, .82,.10,[19,46,-5],[37,78,-10],[9,-4,0], [102,6,.93],[96,48]),
  k(.46, .835,.08,[20,44,-5],[38,76,-9],[10,-4,0], [112,5,.88],[168,46]),
  k(.55, .855,.05,[22,34,-3],[43,62,-6],[12,-2,0], [112,6,.84],[200,22]),
  k(.69, .86,.00,[25,8,0],[52,20,0],[14,0,0], [52,-18,.74],[128,28]),
  k(.85, .86,-.05,[26,-10,0],[58,-8,2],[14,0,0], [-60,-48,.74],[20,0])]},
 // ROLL CUT. The roll leaves the blade low at his left side. He comes up from there out of his legs, and it goes up across whoever stands before him to his right shoulder, his whole body unfolding under it
 roll_cut:{len:.76,dir:-1,wind:.14,hit:.16,cut:.28,dodge:.32,flow:.37,move:.43,again:.47,reach:1.9,grip:[-45,16],keys:[
  k(0,  .46,.03,[24,50,-10],[40,48,-8],[14,6,0],   [-34,-58,.84],[86,-13]),
  k(.07,.52,.03,[38,36,-7],[58,56,-10],[0,-2,0],  [26,-52,.76],[132,-15]),
  k(.13,.54,.04,[38,40,-8],[56,68,-12],[-2,-4,0], [50,-48,.78],[162,-12]),
  k(.165,.64,.08,[28,20,-5],[40,42,-8],[-4,-2,0], [38,-44,.88],[120,-22]),
  k(.205,.82,.12,[10,-6,0],[14,2,0],[-8,0,0], [-4,-18,.96],[52,-6]),
  k(.245,.97,.13,[-8,-22,4],[-12,-26,8],[-14,-2,0], [-34,26,.97],[14,24]),
  k(.285,1.02,.12,[-14,-32,6],[-22,-42,12],[-20,-4,0], [-62,56,.96],[0,60]),
  k(.33, 1.03,.09,[-15,-35,6],[-24,-50,12],[-20,-4,0], [-82,62,.93],[-60,86]),
  k(.41, 1.00,.05,[-9,-32,4],[-14,-48,8],[-10,-3,0], [-100,46,.88],[-160,62]),
  k(.57, .92,.00,[6,-14,1],[14,-14,2],[4,0,0], [-86,-8,.78],[-90,34]),
  k(.76, .88,-.02,[8,-8,0],[20,-4,0],[8,0,0], [-58,-60,.80],[-28,-4])]},
 // TURNING CUT. The clip has the arm and the blade against his own front; that his front goes once round is the fight's (js/hero-moves.js: spin). His hip leads, the blade trails at the full length of his arm, and comes through when he stands again
 turning_cut:{len:.90,wind:.15,hit:.175,cut:.61,dodge:.63,flow:.67,move:.71,again:.75,reach:0,spin:[.10,.55],grip:[14,14],keys:[
  k(0,  .87,.00,[10,-12,0],[26,-10,2],[8,0,0],   [-70,-50,.80],[-60,-10]),
  k(.085,.78,.00,[15,-24,4],[30,-24,8],[8,0,0],  [-112,0,.86],[-146,30]),
  k(.15,.73,.00,[16,-30,6],[30,-32,10],[8,4,0], [-126,6,.92],[-182,20]),
  k(.21,.73,.00,[15,-18,5],[25,-24,12],[8,16,0], [-102,0,.96],[-160,4]),
  k(.30,.74,.00,[14,-6,4],[22,-16,13],[8,28,0], [-80,-5,.97],[-136,-5]),
  k(.42,.76,.00,[14,4,3],[20,-4,11],[8,22,0], [-62,-5,.97],[-118,-5]),
  k(.50,.77,.02,[13,18,0],[19,22,4],[8,10,0], [-26,-3,.97],[-84,-4]),
  k(.58,.79,.03,[13,34,-3],[21,56,-5],[8,0,0], [48,3,.97],[-4,2]),
  k(.62,.81,.03,[12,38,-3],[21,66,-6],[8,-1,0], [88,4,.92],[50,40]),
  k(.67,.83,.02,[12,36,-3],[22,68,-6],[8,-2,0], [106,4,.86],[152,54]),
  k(.76,.86,.00,[11,22,-1],[24,42,-3],[8,0,0], [88,2,.82],[164,30]),
  k(.90,.87,.00,[10,-8,0],[24,-4,0],[8,0,0], [-40,-50,.80],[24,0])]}};
