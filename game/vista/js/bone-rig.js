// WHAT IS LEFT OF HIM, AS PLAIN NUMBERS: from what is already broken and where the blow lands to the loose bones thrown.js throws.
//   pieces are written in the resting model (metres, his left +X); assemble() puts them where his bones are now
import {snap} from './bone-cut.js';import {SIZE} from './skeleton-rig.js';
const M=([x,y,z],k)=>[x*k,y,z],S=[['Left',1],['Right',-1]];
const P={hip:[.100,.909,-.035],knee:[.111,.529,-.042],ankle:[.128,.088,-.052],arm:[.174,1.397,.016],elbow:[.298,1.149,-.021],wrist:[.439,.918,-.021],loin:[0,1.03,-.070],neck:[0,1.55,0],collar:[0,1.42,.050]};
// one piece: bones and frags it is drawn of (frags with a dot or a name of the cage), points [bone it hangs on, where, radius, weight]
export const RIBS=['LeftHigh','LeftLow','RightHigh','RightLow'];
const rib=n=>{const k=n.startsWith('Left')?1:-1;return n.endsWith('High')?[[[.050,1.420,-.070],.016,.5],[[.130,1.330,0],.018,.5],[[.048,1.335,.080],.016,.5]].map(p=>[M(p[0],k),p[1],p[2]]):[[[.050,1.255,-.092],.016,.45],[[.143,1.215,-.010],.018,.45],[[.062,1.170,.062],.016,.4]].map(p=>[M(p[0],k),p[1],p[2]])};
export const RIB=rib;
/* all the ribs of one side, still hanging together */export const CLUTCH=s=>[...rib(s+'High').slice(0,2),...rib(s+'Low').slice(1)];
export const HAND=s=>[s+'Hand',s+'Thumb',s+'Fingers',s+'FingerTips'];
export const JAW=[[[.052,1.572,.050],.012,.12],[[-.052,1.572,.050],.012,.12],[[0,1.490,.120],.014,.14]];
export const FARARM=s=>{const k=s==='Left'?1:-1;return[[snap(s,'ForeArm'),.016,.35],[M(P.wrist,k),.018,.35],[M([.500,.835,-.020],k),.012,.25]]};
/* from the elbow down */export const ARM=s=>{const k=s==='Left'?1:-1;return[[M(P.elbow,k),.020,.45],[M(P.wrist,k),.018,.40],[M([.500,.835,-.020],k),.012,.25]]};
// has: Set of what is gone already (names of bones and frags). off: Set of ribs that leave now, cut: Set of long bones that break in two now, jaw: does it come off, whole: his bones hang together as they fall
// joints: [name of the joint, how well it holds]
export function pieces({has,off=new Set(),cut=new Set(),jaw=false}){const L=[],J=[],add=(id,bones,pts)=>{L.push({id,bones:bones.filter(b=>!has.has(b)),pts});return id},join=(a,b,at,hold)=>J.push({a,b,at,hold});
 add('Hips',['Hips'],[[P.loin,.045,2.4],[P.hip,.050,2.3],[M(P.hip,-1),.050,2.3],[[0,1,-.13],.03,1]]);
 const stay=RIBS.filter(r=>!has.has(r)&&!off.has(r)),breast=stay.some(r=>/High/.test(r));
 add('Chest',['Spine','Spine1','Neck','core',...stay,...(breast?['breast']:[])],[[P.loin,.040,1.8],[P.neck,.030,.9],[P.collar,.025,.9],[[0,1.20,-.112],.020,1.4],...(stay.some(r=>/^L/.test(r))?[[[.128,1.26,0],.02,1]]:[]),...(stay.some(r=>/^R/.test(r))?[[[-.128,1.26,0],.02,1]]:[])]);join('Hips','Chest',P.loin,1.2);
 for(const r of RIBS)if(!has.has(r)&&off.has(r))add(r,[r],rib(r));if(!breast&&!has.has('breast'))add('breast',['breast'],[[[0,1.41,.06],.012,.2],[[.02,1.25,.10],.012,.2],[[-.02,1.17,.10],.012,.2]]);
 add('Head',['Head',...(jaw?[]:['Jaw'])],[[P.neck,.020,.3],[[0,1.735,.030],.018,.42],[[0,1.640,-.060],.018,.42],[[.074,1.640,.030],.018,.42],[[-.074,1.640,.030],.018,.42],[[0,1.580,.130],.018,.42]]);join('Chest','Head',P.neck,.5);if(jaw&&!has.has('Jaw'))add('Jaw',['Jaw'],JAW);
 for(const [s,k] of S){const q=n=>M(P[n],k),two=(bone,a,b,r,m,up,hold)=>{const n=s+bone;if(has.has(n+'.near')&&has.has(n+'.far'))return null;if(has.has(n+'.far')){add(n,[n+'.near'],[[q(a),r,m],[snap(s,bone),r*.8,m*.6]]);join(up,n,q(a),hold);return null}if(cut.has(n)){add(n,[n+'.near'],[[q(a),r,m],[snap(s,bone),r*.8,m*.6]]);add(n+'.far',[n+'.far'],[[snap(s,bone),r*.8,m*.6],[q(b),r,m]]);join(up,n,q(a),hold);return n+'.far'}add(n,[n],[[q(a),r,m],[q(b),r,m]]);join(up,n,q(a),hold);return n};
  const sh=add(s+'Shoulder',[s+'Shoulder'],[[P.collar,.015,.35],[q('arm'),.022,.5],[M([.100,1.330,-.090],k),.018,.35]]);join('Chest',sh,P.collar,.7);const a=two('Arm','arm','elbow',.024,.6,sh,.6);if(a){const f=two('ForeArm','elbow','wrist',.020,.45,a,.7);if(f){const h=add(s+'Hand',HAND(s),[[q('wrist'),.014,.18],[M([.505,.835,-.018],k),.010,.12],[M([.455,.830,.005],k),.010,.12]]);join(f,h,q('wrist'),.45)}}
  const u=two('UpLeg','hip','knee',.035,1.5,'Hips',.9),l=u&&two('Leg','knee','ankle',.030,1,u,.8);if(l){const f=add(s+'Foot',[s+'Foot',s+'ToeBase'],[[q('ankle'),.024,.3],[M([.132,.022,-.100],k),.014,.2],[M([.145,.018,.090],k),.012,.25]]);join(l,f,q('ankle'),.5)}}
 return{L,J}}
// the rig thrown.js wants. place(bone,at) gives where a spot of the resting model is now, on that bone
/* which of his bones a spot hangs on: a joint on the bone that turns in it, everything else on the bone the piece is of */const HANGS={loin:'Spine',neck:'Head',collar:'Spine2',arm:'Arm',elbow:'ForeArm',wrist:'Hand',hip:'UpLeg',knee:'Leg',ankle:'Foot'},OWN={Chest:'Spine2',breast:'Spine2',LeftHigh:'Spine2',LeftLow:'Spine2',RightHigh:'Spine2',RightLow:'Spine2'};
export const hangs=(id,x)=>{for(const k in HANGS)if(P[k].every((v,i)=>Math.abs((i?x[i]:Math.abs(x[i]))-v)<1e-6))return(x[0]>0?'Left':x[0]<0?'Right':'')+HANGS[k];return OWN[id]||id.replace(/\.(near|far)$/,'')};
export function assemble({L,J=[]},place){const r=[],m=[],seg=[],sticks=[],points=[],parts=[],at=new Map();L.forEach((p,s)=>{const from=r.length;at.set(p.id,{from,p});p.pts.forEach(([x,R,w],i)=>{r.push(R*SIZE);m.push(w);seg.push(s);points.push(...place(hangs(p.id,x),x));for(let j=0;j<i;j++)sticks.push([from+j,from+i])});parts.push({id:p.id,bones:p.bones,at:from,n:p.pts.length})});
 const find=(id,x)=>{const {from,p}=at.get(id),i=p.pts.findIndex(q=>q[0].every((v,k)=>Math.abs(v-x[k])<1e-6));if(i<0)throw Error('bone-rig: '+id+' has no such joint');return from+i},joints=J.map(j=>[find(j.a,j.at),find(j.b,j.at),j.hold]);return{rig:{r,m,seg,sticks,joints,parts},points,parts}}
