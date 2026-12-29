// The three moves, right hand, as key poses. t: seconds in the clip. Between two keys every number goes evenly from one to the other (solve.mjs: line).
//   y x z   his hips     r s h  turn of hips, chest, head [forward, to his left about his own spine, to his right side], each against the world, none on top of the other
//   arm     where the fist is, seen from the right shoulder [azimuth, height, how far the arm is stretched, 1 all the way]       blade [azimuth, height]; azimuths run on past 180, so that the way round is said
//           In a cut the blade comes fifty degrees behind the arm: a sword in a fist stands across the forearm, in line with it the wrist would break
//   L R     his feet [x, z, ankle above its rest, turned out]: only seen when he does not walk under it
const L=[.17,.36,0,12],R=[-.24,-.28,.03,-38],k=(t,y,z,r,s,h,arm,blade,o={})=>[t,{x:0,y,z,r,s,h,arm,blade,L,R,...o}];
export const MOVES={
 // SPRINT CUT. Out of full flight: the blade is dragged back behind his right hip, his shoulder dips, then one flat cut from behind him right round to his left side, and he runs on out of it
 sprint_cut:{len:.85,wind:.24,hit:.265,cut:.385,dodge:.41,flow:.47,move:.55,again:.57,reach:1.95,grip:[90,-78],keys:[
  k(0,  .86,-.05,[27,-12,0],[70,-10,2],[14,0,0],  [-116,-30,.80],[-150,20]),
  k(.06,.84,-.04,[27,-24,2],[60,-34,5],[13,2,0],  [-120,-28,.82],[-150,36]),
  k(.12,.82,-.03,[27,-34,4],[53,-46,8],[12,2,0],  [-126,-14,.84],[-158,48]),
  k(.185,.80,-.01,[26,-41,6],[48,-54,10],[10,4,0], [-130,-6,.88],[-184,30]),
  k(.235,.80, .01,[25,-42,6],[45,-58,10],[10,4,0], [-128,-8,.90],[-196,8]),
  k(.265,.80,.04,[23,-22,4],[40,-36,6],[10,2,0], [-100,-10,.93],[-168,0]),
  k(.305,.82,.08,[20,10,0],[34,8,-2],[10,0,0], [-42,-8,.94],[-108,-8]),
  k(.345,.83,.10,[18,32,-4],[31,48,-8],[9,-2,0], [22,-3,.94],[-34,-6]),
  k(.385,.84,.10,[18,42,-5],[32,68,-10],[9,-4,0], [76,4,.93],[40,8]),
  k(.42, .845,.09,[19,45,-5],[34,76,-10],[9,-4,0], [100,4,.89],[96,52]),
  k(.46, .85,.08,[20,44,-5],[36,76,-9],[10,-4,0], [112,4,.86],[172,48]),
  k(.55, .86,.05,[22,34,-3],[42,62,-6],[12,-2,0], [112,6,.84],[200,22]),
  k(.69, .86,.00,[25,8,0],[52,20,0],[14,0,0], [52,-18,.74],[128,28]),
  k(.85, .86,-.05,[26,-10,0],[58,-8,2],[14,0,0], [-60,-48,.74],[20,0])]},
 // ROLL CUT. The roll leaves the blade low at his left side. He comes up from there out of his legs, and it goes up across whoever stands before him to his right shoulder, his whole body unfolding under it
 roll_cut:{len:.76,dir:-1,wind:.14,hit:.16,cut:.28,dodge:.32,flow:.37,move:.43,again:.47,reach:1.9,grip:[-45,16],keys:[
  k(0,  .46,.03,[24,50,-10],[40,48,-8],[14,6,0],   [-34,-58,.84],[86,-13]),
  k(.07,.57,.03,[36,34,-7],[56,54,-10],[0,-2,0],  [26,-50,.74],[132,-13]),
  k(.13,.59,.04,[34,38,-8],[52,66,-12],[-2,-4,0], [50,-44,.75],[162,-10]),
  k(.165,.67,.07,[26,18,-5],[38,38,-8],[-4,-2,0], [38,-38,.84],[122,-20]),
  k(.205,.80,.11,[12,-6,0],[18,0,0],[-6,0,0], [-10,-20,.93],[56,-14]),
  k(.245,.91,.13,[-2,-24,4],[-4,-30,8],[-10,-2,0], [-50,14,.94],[2,12]),
  k(.285,.97,.12,[-9,-34,6],[-14,-48,12],[-14,-4,0], [-86,30,.92],[-46,46]),
  k(.33, .985,.09,[-10,-37,6],[-16,-56,12],[-14,-4,0], [-106,36,.86],[-112,76]),
  k(.41, .97,.05,[-5,-32,4],[-8,-50,8],[-7,-3,0], [-110,32,.82],[-164,52]),
  k(.57, .92,.00,[6,-14,1],[14,-14,2],[4,0,0], [-86,-8,.78],[-90,34]),
  k(.76, .88,-.02,[8,-8,0],[20,-4,0],[8,0,0], [-58,-60,.80],[-28,-4])]},
 // TURNING CUT. The clip has the arm and the blade against his own front; that his front goes once round is the fight's (js/hero-moves.js: spin). His hip leads, the blade trails at the full length of his arm, and comes through when he stands again
 turning_cut:{len:.90,wind:.15,hit:.175,cut:.61,dodge:.63,flow:.67,move:.71,again:.75,reach:0,spin:[.10,.55],grip:[14,14],keys:[
  k(0,  .87,.00,[10,-12,0],[26,-10,2],[8,0,0],   [-70,-50,.80],[-60,-10]),
  k(.085,.80,.00,[14,-34,4],[30,-38,8],[8,14,0],  [-116,0,.84],[-150,34]),
  k(.15,.77,.00,[14,-42,6],[30,-52,10],[8,30,0], [-132,10,.88],[-190,26]),
  k(.21,.77,.00,[13,-24,5],[24,-36,12],[8,38,0], [-104,2,.92],[-162,8]),
  k(.30,.78,.00,[12,-8,4],[20,-22,13],[8,40,0], [-82,-4,.94],[-138,-4]),
  k(.42,.79,.00,[12,4,3],[18,-6,11],[8,26,0], [-62,-4,.94],[-118,-4]),
  k(.50,.80,.02,[12,18,0],[18,22,4],[8,10,0], [-26,-3,.94],[-84,-4]),
  k(.58,.82,.03,[12,34,-3],[20,56,-5],[8,0,0], [48,3,.94],[-4,2]),
  k(.62,.83,.03,[12,38,-3],[21,66,-6],[8,-1,0], [88,4,.90],[50,40]),
  k(.67,.84,.02,[12,36,-3],[22,68,-6],[8,-2,0], [106,4,.86],[152,54]),
  k(.76,.86,.00,[11,22,-1],[24,42,-3],[8,0,0], [88,2,.82],[164,30]),
  k(.90,.87,.00,[10,-8,0],[24,-4,0],[8,0,0], [-40,-50,.80],[24,0])]}};
