// THE BONES of the frozen dead, as plain numbers: the names in his file (assets/skeleton/README.md), how his clips are used, and which points of him fly, land and break when he is thrown (thrown.js). No three.js in here, so that tools/vista/force/test.mjs can throw him in Node.
// Another model needs the same: metres, 1.75 m tall, origin on the ground between his feet, Y up, looking along +Z, his left hand at +X, no bone turned at rest, and in mesh.userData.parts which triangles belong to which bone
const LR=(...n)=>['Left','Right'].flatMap(s=>n.map(k=>s+k));
export const BONES=['Hips','Spine','Spine1','Spine2','Neck','Head','Jaw',...LR('Shoulder','Arm','ForeArm','Hand','Thumb','Fingers','FingerTips','UpLeg','Leg','Foot','ToeBase')];
// what the fight calls his clips, and how each is made of one in the file. file: its name there. fast: so much faster. to: ends at this second of the file's. back: played from there to its beginning
//  len    how long it then lasts, seconds     goes  metres in one round of it     hit  the moment his hand is farthest out
const clip=(file,all,{fast=1,to=all,...o}={})=>({file,fast,to,len:to/fast,...o});
export const CLIPS={idle:clip('idle',4.80,{loop:true}),shamble:clip('walk',1.8333,{loop:true,goes:.474*1.8333}),shamble_l:clip('walk',1.8333,{loop:true,goes:.474*1.8333,mirror:true})/* who limps with the other leg (skeleton-alive.js) */,rise:clip('rise',4.3667,{fast:1.5,to:3.75}),swipe:clip('claw',2.3667,{fast:1.35,to:2.10,hit:1.17/1.35}),swipe_l:clip('claw',2.3667,{fast:1.35,to:2.10,hit:1.17/1.35,mirror:true}),flinch:clip('flinch',.90),
 sink:clip('rise',4.3667,{fast:2.1,to:3.5,back:true})};// the way back down is the way up
export const TALL=1.75;
const both=(o,L)=>{for(const [n,[x,y,z]] of Object.entries(L)){o['Left'+n]=[x,y,z];o['Right'+n]=[-x,y,z]}return o};
// where those of his joints are that the points below hang on, for Node. On the page they are read from his file
export const REST=both({Hips:[0,.990,-.060],Spine:[0,1.024,-.066],Spine2:[0,1.191,-.066],Neck:[0,1.474,-.018],Head:[0,1.562,.018]},{Arm:[.174,1.397,.016],ForeArm:[.298,1.149,-.021],Hand:[.439,.918,-.021],UpLeg:[.100,.909,-.035],Leg:[.111,.529,-.042],Foot:[.128,.088,-.052]});

/* ---- what of him flies: eleven pieces, their points, and what holds them together ---- */
// a point: [bone it hangs on, offset from that joint in the resting model, radius, weight]. with: the bones that go with that one
const PIECES=[
 {bone:'Hips',with:[],points:[['Spine',[0,0,0],.05,3],['LeftUpLeg',[.02,0,0],.075,3],['RightUpLeg',[-.02,0,0],.075,3]]},
 {bone:'Spine2',with:['Spine','Spine1','Neck',...LR('Shoulder')],points:[['Spine',[0,0,0],.045,2],['LeftArm',[-.01,.02,0],.05,2.4],['RightArm',[.01,.02,0],.05,2.4],['Neck',[0,0,0],.045,1.6],['Spine2',[0,.06,.14],.04,2],['Spine2',[0,.12,-.015],.045,2]]},
 {bone:'Head',with:['Jaw'],points:[['Neck',[0,0,0],.04,.8],['Head',[0,.10,0],.084,1.6],['Head',[0,-.045,.085],.035,.8]]},
 ...['Left','Right'].flatMap(s=>[{bone:s+'Arm',with:[],points:[[s+'Arm',[0,0,0],.03,1],[s+'ForeArm',[0,0,0],.028,.9]]},{bone:s+'ForeArm',with:[s+'Hand',s+'Thumb',s+'Fingers',s+'FingerTips'],points:[[s+'ForeArm',[0,0,0],.028,.8],[s+'Hand',[s==='Left'?.05:-.05,-.155,-.005],.022,.7]]}]),
 ...['Left','Right'].flatMap(s=>[{bone:s+'UpLeg',with:[],points:[[s+'UpLeg',[0,0,0],.045,2],[s+'Leg',[0,0,0],.045,1.8]]},{bone:s+'Leg',with:[s+'Foot',s+'ToeBase'],points:[[s+'Leg',[0,0,0],.042,1.5],[s+'Foot',[0,0,0],.036,1.1],[s+'Foot',[s==='Left'?.015:-.015,-.062,.16],.018,.5]]}])];
/* HOW BIG THEY ARE, against the model: one number for all of it. Each one's own size varies a little round it (fight-dead.js: q.size, bone and picture), and what is measured in metres on him goes by it: how thick his bones are to the ground, how wide and high he is met, how far he reaches */export const SIZE=1.1;
export const POINTS=[],SEG=[],PARTS=[];// PARTS: {bone, with, at:[first point, how many]}
PIECES.forEach((q,s)=>{PARTS.push({bone:q.bone,with:q.with,at:POINTS.length,n:q.points.length});for(const p of q.points){POINTS.push({bone:p[0],off:p[1]});SEG.push(s)}});
const at=(bone,i)=>PARTS.find(p=>p.bone===bone).at+i,sticks=[];PARTS.forEach(p=>{for(let i=0;i<p.n;i++)for(let j=0;j<i;j++)sticks.push([p.at+j,p.at+i])});
const joints=[[at('Hips',0),at('Spine2',0),1.7],[at('Spine2',3),at('Head',0),.75]],keep=[[at('Head',1),at('Hips',0),.46],[at('LeftLeg',0),at('RightLeg',0),.11],[at('Head',1),at('Hips',1),.4]];
for(const [i,s] of [[0,'Left'],[1,'Right']])joints.push([at('Spine2',1+i),at(s+'Arm',0),.8],[at(s+'Arm',1),at(s+'ForeArm',0),.9],[at('Hips',1+i),at(s+'UpLeg',0),1.15],[at(s+'UpLeg',1),at(s+'Leg',0),1]),keep.push([at(s+'Leg',0),at('Spine2',4),.26],[at(s+'Leg',1),at('Hips',1+i),.24],[at(s+'ForeArm',1),at('Spine2',1+i),.20],[at(s+'ForeArm',1),at('Spine2',4),.12],[at('Head',1),at('Spine2',1+i),.17]);
export const RIG={r:PIECES.flatMap(q=>q.points.map(p=>p[2]*SIZE)),m:PIECES.flatMap(q=>q.points.map(p=>p[3])),sticks,joints,keep:keep.map(([a,b,d])=>[a,b,d*SIZE]),seg:SEG};
// him standing at x, y, z and looking along yaw, as points
export const standing=(x=0,y=0,z=0,yaw=0)=>{const s=Math.sin(yaw),c=Math.cos(yaw);return POINTS.flatMap(p=>{const [a,b,d]=REST[p.bone].map((v,i)=>(v+p.off[i])*SIZE);return[x+a*c+d*s,y+b,z-a*s+d*c]})};
