// THE BONES of the frozen dead, as plain numbers: the names every model of him has to bring, where his joints are, and which points of him fly, land and break when he is thrown (thrown.js). No three.js in here, so that tools/vista/force/test.mjs can throw him in Node.
// THE MODEL (assets/skeleton/skeleton.glb, skeleton.js: MODEL) needs: metres, 1.75 m tall, origin on the ground between his feet, Y up, looking along +Z (the way every enemy here looks at rotation 0), his left hand at +X. A skin over these bones; a prefix like "mixamorig:" does no harm, more bones (fingers, toes, jaw, a third spine) go with the nearest of these above them:
export const BONES=['Hips','Spine','Chest','Neck','Head','LeftArm','LeftForeArm','LeftHand','RightArm','RightForeArm','RightHand','LeftUpLeg','LeftLeg','LeftFoot','RightUpLeg','RightLeg','RightFoot'];
// other names for the same, as rigging tools write them
export const ALSO={Spine1:'Chest',Spine2:'Chest',UpperChest:'Chest',Pelvis:'Hips',Skull:'Head',Jaw:'Head',LeftUpperArm:'LeftArm',RightUpperArm:'RightArm',LeftLowerArm:'LeftForeArm',RightLowerArm:'RightForeArm',LeftUpperLeg:'LeftUpLeg',RightUpperLeg:'RightUpLeg',LeftLowerLeg:'LeftLeg',RightLowerLeg:'RightLeg',LeftShoulder:'Chest',RightShoulder:'Chest'};
export const UP={Hips:null,Spine:'Hips',Chest:'Spine',Neck:'Chest',Head:'Neck',LeftArm:'Chest',LeftForeArm:'LeftArm',LeftHand:'LeftForeArm',RightArm:'Chest',RightForeArm:'RightArm',RightHand:'RightForeArm',LeftUpLeg:'Hips',LeftLeg:'LeftUpLeg',LeftFoot:'LeftLeg',RightUpLeg:'Hips',RightLeg:'RightUpLeg',RightFoot:'RightLeg'};
// the clips he brings, by name: length in seconds and whether it goes on without end. What is not there is played by the next best (skeleton.js: play)
//  rise    out of the snow: from lying under it (all of him below 0) to standing, his feet stay where they are     swipe  a clawing grab with one arm: `hit` is the moment it reaches out farthest     sink  the way back down
export const CLIPS={idle:{len:3.2,loop:true},shamble:{len:1.5,loop:true,goes:1.3/* metres in one round of it */},rise:{len:1.9},swipe:{len:1.35,hit:.72},flinch:{len:.42},sink:{len:1.6}};
export const TALL=1.75;
const both=(o,L)=>{for(const [n,[x,y,z]] of Object.entries(L)){o['Left'+n]=[x,y,z];o['Right'+n]=[-x,y,z]}return o};
// where the joints of the stand-in are; a model brings its own
export const REST=both({Hips:[0,.95,0],Spine:[0,1.05,-.02],Chest:[0,1.19,-.035],Neck:[0,1.47,-.02],Head:[0,1.555,.005]},{Arm:[.172,1.41,-.025],ForeArm:[.235,1.125,-.035],Hand:[.285,.885,.01],UpLeg:[.092,.915,.0],Leg:[.105,.495,.012],Foot:[.108,.085,-.022]});

/* ---- what of him flies: eleven pieces, their points, and what holds them together ---- */
// a point: [bone it hangs on, offset from that joint in the resting model, radius, weight]
const PIECES=[
 {bone:'Hips',with:[],points:[['Spine',[0,0,0],.05,3],['LeftUpLeg',[.02,0,0],.075,3],['RightUpLeg',[-.02,0,0],.075,3]]},
 {bone:'Chest',with:['Spine','Neck'],points:[['Spine',[0,0,0],.045,2],['LeftArm',[-.01,.02,0],.05,2.4],['RightArm',[.01,.02,0],.05,2.4],['Neck',[0,0,0],.045,1.6],['Chest',[0,.05,.13],.04,2],['Chest',[0,.10,-.07],.045,2]]},
 {bone:'Head',with:[],points:[['Neck',[0,0,0],.04,.8],['Head',[0,.115,-.01],.082,1.6],['Head',[0,.01,.075],.04,.8]]},
 ...['Left','Right'].flatMap(s=>[{bone:s+'Arm',with:[],points:[[s+'Arm',[0,0,0],.03,1],[s+'ForeArm',[0,0,0],.028,.9]]},{bone:s+'ForeArm',with:[s+'Hand'],points:[[s+'ForeArm',[0,0,0],.028,.8],[s+'Hand',[s==='Left'?.025:-.025,-.13,.02],.022,.7]]}]),
 ...['Left','Right'].flatMap(s=>[{bone:s+'UpLeg',with:[],points:[[s+'UpLeg',[0,0,0],.045,2],[s+'Leg',[0,0,0],.045,1.8]]},{bone:s+'Leg',with:[s+'Foot'],points:[[s+'Leg',[0,0,0],.042,1.5],[s+'Foot',[0,0,0],.036,1.1],[s+'Foot',[0,-.06,.15],.018,.5]]}])];
export const POINTS=[],SEG=[],PARTS=[];// PARTS: {bone, with, at:[first point, how many]}
PIECES.forEach((q,s)=>{PARTS.push({bone:q.bone,with:q.with,at:POINTS.length,n:q.points.length});for(const p of q.points){POINTS.push({bone:p[0],off:p[1]});SEG.push(s)}});
const at=(bone,i)=>PARTS.find(p=>p.bone===bone).at+i,sticks=[];PARTS.forEach(p=>{for(let i=0;i<p.n;i++)for(let j=0;j<i;j++)sticks.push([p.at+j,p.at+i])});
const joints=[[at('Hips',0),at('Chest',0),1.7],[at('Chest',3),at('Head',0),.75]],keep=[[at('Head',1),at('Hips',0),.46],[at('LeftLeg',0),at('RightLeg',0),.11],[at('Head',1),at('Hips',1),.4]];
for(const [i,s] of [[0,'Left'],[1,'Right']])joints.push([at('Chest',1+i),at(s+'Arm',0),.8],[at(s+'Arm',1),at(s+'ForeArm',0),.9],[at('Hips',1+i),at(s+'UpLeg',0),1.15],[at(s+'UpLeg',1),at(s+'Leg',0),1]),keep.push([at(s+'Leg',0),at('Chest',4),.26],[at(s+'Leg',1),at('Hips',1+i),.24],[at(s+'ForeArm',1),at('Chest',1+i),.20],[at(s+'ForeArm',1),at('Chest',4),.12],[at('Head',1),at('Chest',1+i),.17]);
export const RIG={r:PIECES.flatMap(q=>q.points.map(p=>p[2])),m:PIECES.flatMap(q=>q.points.map(p=>p[3])),sticks,joints,keep,seg:SEG};
// him standing at x, y, z and looking along yaw, as points
export const standing=(x=0,y=0,z=0,yaw=0)=>{const s=Math.sin(yaw),c=Math.cos(yaw);return POINTS.flatMap(p=>{const [a,b,d]=REST[p.bone].map((v,i)=>v+p.off[i]);return[x+a*c+d*s,y+b,z-a*s+d*c]})};
