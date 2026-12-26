// The painted game's hero (game/hero/, read only) as a standard skinned, animated glTF.
//   game/vista/assets/hero/hero.glb   for the browser: WebP textures
//   unreal/Source/hero/hero.glb       for Unreal: PNG textures, same skeleton and clips
// node build.mjs [web] [unreal]     needs @gltf-transform/core, @gltf-transform/extensions, sharp, three (tools/vista/package.json); HERO_MODULES may name another folder that has them
import './modules.mjs';import fs from 'node:fs';import {fileURLToPath} from 'node:url';import path from 'node:path';
const {Document,NodeIO}=await import('@gltf-transform/core'),{EXTTextureWebP}=await import('@gltf-transform/extensions'),{default:sharp}=await import('sharp'),THREE=await import('three'),{Cape,LIMBS}=await import('../../../game/vista/js/cape.js'),{maps}=await import('./maps.mjs'),{Grip,renormal}=await import('./grip.mjs'),{recorder}=await import('./record.mjs'),{holder}=await import('./hold.mjs');
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Qn=()=>new THREE.Quaternion(),M4=()=>new THREE.Matrix4(),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const D=JSON.parse(fs.readFileSync(path.join(root,'game/hero/hero.json'))),raw=s=>{const b=Buffer.from(s,'base64');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)};
const S=1.8/1.9;// the sculpt stands 1.90 high; he shall be 1.80 to the tip of the hood

// ---- skeleton. Bone names stay as they are in the painted game (Mixamo's names). root sits at the feet
const node={};const bone=(name,parent,p,q)=>{const b=new THREE.Bone();b.name=name;b.position.copy(p);b.quaternion.copy(q);if(parent)node[parent].add(b);node[name]=b;return b};
const joints=[];const joint=(...a)=>{joints.push(a[0]);return bone(...a)};
joint('root',null,V(),Qn());D.bones.forEach(b=>joint(b.n,b.p<0?'root':D.bones[b.p].n,V(...b.t).multiplyScalar(S),Qn().fromArray(b.q).normalize()));node.root.updateMatrixWorld(true);
const wp=n=>V().setFromMatrixPosition(node[n].matrixWorld),wq=n=>node[n].getWorldQuaternion(Qn());
// a bone that carries things: given in the world of the bind pose, stored under its parent
const carry=(name,parent,m)=>{const l=node[parent].matrixWorld.clone().invert().multiply(m),p=V(),q=Qn(),s=V();l.decompose(p,q,s);joint(name,parent,p,q);node.root.updateMatrixWorld(true)};
// hands: +Y runs along whatever they hold, out past the thumb. The sword points where it does in the painted game, only a few centimetres over, where the closed hand is
const RAW=part(D.G.body),bi=n=>D.bones.findIndex(b=>b.n===n),share=(a,i,l)=>{let s=0;for(let k=0;k<4;k++)if(l.includes(a.J[i*4+k]))s+=a.W[i*4+k];return s/255},GRIP=[['hand_r','Right',1],['hand_l','Left',-1]].map(([name,s,th])=>{const own=[bi(s+'Hand'),bi(s+'HandMiddle4')],g=new Grip(RAW.P.map(v=>v*S),RAW.n,i=>share(RAW,i,own),wp(s+'ForeArm'),wp(s+'Hand'),wp(s+'HandMiddle4'),th);g.hand=own;g.arm=[...own,bi(s+'ForeArm')];carry(name,s+'Hand',M4().makeBasis(g.X,g.Y,g.Z).setPosition(g.at));console.log(name,'turned',(g.turn*57.3).toFixed(0)+' degrees');return g});
const close=(m,g)=>{const a=part(g),v=V(),moved=new Uint8Array(m.n);for(let i=0;i<m.n;i++)for(const q of GRIP){v.fromArray(m.P,i*3);if(q.move(v,share(a,i,q.arm)>.5&&v.x*q.e.x>0?1:0,share(a,i,q.hand))){v.toArray(m.P,i*3);moved[i]=1;}}renormal(m,moved);return m};
// where the blade begins above the guard, and its point: for trails and for what the blade meets
const POINT=Math.max(...part(D.G.sword).P.filter((v,i)=>i%3===1).map(y=>-(y-1.67)*.7*S));joint('sword_base','hand_r',V(0,.25,0),Qn());joint('sword_tip','hand_r',V(0,POINT,0),Qn());node.root.updateMatrixWorld(true);
carry('halo','Head',M4().makeTranslation(...wp('Head').add(V(0,.13,-.17).multiplyScalar(S))));
const LAMP=lampSpot();carry('belt_lantern','Hips',M4().makeTranslation(LAMP.x,LAMP.y,LAMP.z));

// ---- cape: the painted game's 13 x 13 sheet, every second point is a bone. Seven chains, cape_<across>_<down>
const cape=new Cape({C:D.cloth.C,R:D.cloth.R,rest:D.cloth.rest.map(v=>v*S)}),CB=[];for(let c=0;c<7;c++)for(let r=0;r<7;r++){CB.push([c,r]);carry(`cape_${c}_${r}`,r?`cape_${c}_${r-1}`:'Spine2',cape.at(c*2,r*2,M4(),true));}
const ji=Object.fromEntries(joints.map((n,i)=>[n,i])),IBM=new Float32Array(joints.length*16);joints.forEach((n,i)=>node[n].matrixWorld.clone().invert().toArray(IBM,i*16));

// ---- meshes
function part(g){const p=new Int16Array(raw(g.p)),q=new Int8Array(raw(g.nm)),u=new Uint16Array(raw(g.uv)),n=g.n,P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2),v=V();for(let i=0;i<n;i++){for(let a=0;a<3;a++)P[i*3+a]=p[i*4+a]/32767*2.2;v.set(q[i*4],q[i*4+1],q[i*4+2]).normalize().toArray(N,i*3);U[i*2]=u[i*2]/65535;U[i*2+1]=u[i*2+1]/65535;}const I=n<65536?new Uint16Array(raw(g.i)):new Uint32Array(raw(g.i));return{n,P,N,U,I:Uint32Array.from(I),J:g.j&&new Uint8Array(raw(g.j)),W:g.w&&new Uint8Array(raw(g.w)),g}}
function lampSpot(){// the middle of the little lantern the sculptor put on his belt
 const {P,n}=part(D.G.body),b=new THREE.Box3();for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];if(x>.10&&x<.20&&y>.90&&y<1.03&&z>.08)b.expandByPoint(V(x,y,z));}return b.getCenter(V()).multiplyScalar(S)}
const skinOf=(m,i,list)=>{const L=list.filter(a=>a[1]>1e-4).sort((a,b)=>b[1]-a[1]).slice(0,4),s=L.reduce((t,a)=>t+a[1],0);for(let k=0;k<4;k++){m.j[i*4+k]=L[k]?L[k][0]:0;m.w[i*4+k]=L[k]?L[k][1]/s:0;}};
const mk=(g,f,uvk=1)=>{const a=part(g),m={P:a.P.map(v=>v*S),N:a.N,U:a.U.map(v=>v*uvk),U1:new Float32Array(a.n*2),I:a.I,j:new Uint16Array(a.n*4),w:new Float32Array(a.n*4),n:a.n};for(let i=0;i<a.n;i++)f(m,i,a);return m};
const own=(a,i)=>[0,1,2,3].map(k=>[a.J[i*4+k]+1,a.W[i*4+k]/255]);// +1: root comes first
const colour=await sharp(path.join(root,'game/hero/body_c.webp')).removeAlpha().raw().toBuffer(),px=(u,v)=>{const x=cl(u*2048|0,0,2047),y=cl(v*2048|0,0,2047),o=(y*2048+x)*3;return[colour[o],colour[o+1],colour[o+2]]};
const body=mk(D.G.body,(m,i,a)=>{skinOf(m,i,own(a,i));
 // TEXCOORD_1: x how far the wind may move this point, y phase. The hood and its mantle, the tabard and what hangs below the belt
 const x=a.P[i*3],y=a.P[i*3+1],z=a.P[i*3+2],[r,g,b]=px(a.U[i*2],a.U[i*2+1]),red=r>g*1.7&&r>40,pale=r>120&&r-b<110&&r-b>15,ax=Math.abs(x);let s=0;
 if(y>1.36&&ax<.36){const back=ss(.10,-.12,z),low=ss(1.62,1.44,y);s=(red?1:.35)*Math.max(.9*low*ss(.10,.26,Math.hypot(x,z*1.25)),.55*back*ss(1.55,1.75,y));}
 else if(y<.98&&ax<.30&&(pale||red))s=ss(.95,.42,y)*(pale?.8:.7);
 m.U1[i*2]=s;m.U1[i*2+1]=(x*1.7+y*2.3+z)%1;});
smoothSway(body);close(body,D.G.body);
const sleeve=mk(D.G.sleeve,(m,i,a)=>skinOf(m,i,own(a,i)),4);close(sleeve,D.G.sleeve);
const cloak=mk(D.G.cloak,(m,i,a)=>{const cu=a.cu||=new Float32Array(raw(a.g.cu)),co=a.co||=new Int16Array(raw(a.g.co)),w=co[i*4+3]/32767,c=cl(cu[i*2]/2,0,5.999),r=cl(cu[i*2+1]/2,0,5.999),C=c|0,R=r|0,f=c-C,h=r-R,L=new Map();for(const [j,k] of own(a,i))L.set(j,(L.get(j)||0)+k*(1-w));for(const [q,k] of [[[C,R],(1-f)*(1-h)],[[C+1,R],f*(1-h)],[[C,R+1],(1-f)*h],[[C+1,R+1],f*h]]){const j=ji[`cape_${q[0]}_${q[1]}`];L.set(j,(L.get(j)||0)+k*w);}skinOf(m,i,[...L]);
 m.U1[i*2]=.25*ss(4,12,cu[i*2+1]);m.U1[i*2+1]=cu[i*2]/12;});
const rigid=(m,j)=>{const M=node[j].matrixWorld,q=wq(j),v=V();for(let i=0;i<m.n;i++){v.fromArray(m.P,i*3).applyMatrix4(M).toArray(m.P,i*3);v.fromArray(m.N,i*3).applyQuaternion(q).toArray(m.N,i*3);m.j[i*4]=ji[j];m.w[i*4]=1;}return m};
// the blade points down -Y in the source and the grip sits at 1.67; half a turn puts it along the hand's +Y. x and y change sign together, so faces keep their side
const sword=rigid(mk(D.G.sword,(m,i,a)=>{const k=.7*S;m.P[i*3]=-a.P[i*3]*k;m.P[i*3+1]=-(a.P[i*3+1]-1.67)*k;m.P[i*3+2]=a.P[i*3+2]*k;m.N[i*3]*=-1;m.N[i*3+1]*=-1;}),'hand_r');
// the broken halo: a forged ring in two pieces with rays, round bars instead of the painted game's thin five-sided ones
const halo=rigid((()=>{const gs=[],seg=(a0,a1)=>new THREE.TorusGeometry(.225,.0062,12,Math.round((a1-a0)*40),a1-a0).rotateZ(a0),end=a=>new THREE.SphereGeometry(.0062,12,8).translate(.225*Math.cos(a),.225*Math.sin(a),0);gs.push(seg(-.95,2.15),seg(2.42,4.35),...[-.95,2.15,2.42,4.35].map(end));[-.75,-.3,.15,.6,1.05,1.5,1.95,2.55,3,3.45,3.9].forEach((a,i)=>{const L=i%2?.055:.095;gs.push(new THREE.ConeGeometry(.0085,L,10,3).scale(1,1,.72).translate(0,.229+L/2,0).rotateZ(a-Math.PI/2))});
 const P=[],N=[],U=[],I=[];for(const g of gs){const o=P.length/3;P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);const p=g.attributes.position;for(let i=0;i<p.count;i++)U.push(Math.atan2(p.getY(i),p.getX(i))*2,Math.hypot(p.getX(i),p.getY(i))*5+p.getZ(i)*8);I.push(...[...g.index.array].map(k=>k+o));}const n=P.length/3;return{P:Float32Array.from(P,v=>v*S),N:Float32Array.from(N),U:Float32Array.from(U),U1:new Float32Array(n*2),I:Uint32Array.from(I),j:new Uint16Array(n*4),w:new Float32Array(n*4),n}})(),'halo');
function smoothSway(m){const key=i=>[0,1,2].map(a=>Math.round(m.P[i*3+a]*2000)).join(),id=new Map(),w=new Int32Array(m.n);for(let i=0;i<m.n;i++){const k=key(i);if(!id.has(k))id.set(k,id.size);w[i]=id.get(k);}let s=new Float32Array(id.size),c=new Float32Array(id.size);for(let i=0;i<m.n;i++){s[w[i]]+=m.U1[i*2];c[w[i]]++;}s=s.map((v,i)=>v/c[i]);
 for(let it=0;it<10;it++){const a=new Float32Array(id.size),b=new Float32Array(id.size);for(let t=0;t<m.I.length;t+=3)for(let e=0;e<3;e++){const p=w[m.I[t+e]],q=w[m.I[t+(e+1)%3]];a[p]+=s[q];b[p]++;a[q]+=s[p];b[q]++;}s=s.map((v,i)=>v*.4+.6*a[i]/(b[i]||1));}for(let i=0;i<m.n;i++)m.U1[i*2]=s[w[i]];}

// ---- clips at 30 a second. He is moved by the game, so travel is taken out and only the sway stays, as game/js/hero.js does it
const nb=D.bones.length,HIP=D.bones[0].w,names=D.bones.map(b=>b.n),arm=['RightArm','RightForeArm','RightHand'].map(n=>names.indexOf(n));
const src={};for(const [k,c] of Object.entries(D.clips)){const q=new Int16Array(raw(c.q)),h=new Float32Array(raw(c.h)),Q=Float32Array.from(q,v=>v/32767);if(k==='roll')for(let f=0;f<c.f;f++){h[f*3]=HIP[0];h[f*3+2]=HIP[2];}
 else if(k==='slash'||k==='dead'){const f0=k==='slash'?10:0,x=h[f0*3],z=h[f0*3+2];for(let f=0;f<c.f;f++){h[f*3]+=HIP[0]-x;h[f*3+2]+=HIP[2]-z;}}
 else{const o=h.slice();for(let f=0;f<c.f;f++)for(const a of [0,2]){let m=0,w=0;for(let g=0;g<c.f;g++){const e=Math.exp(-(((g-f)/9)**2)/2);m+=o[g*3+a]*e;w+=e;}h[f*3+a]=HIP[a]+(o[f*3+a]-m/w)*.8;}}src[k]={f:c.f,Q,h};}
const pose=(k,t,loop)=>{const c=src[k],n=c.f-(loop?1:0);let x=t*30;x=loop?((x%n)+n)%n:cl(x,0,c.f-1.001);const i=x|0,j=loop?(i+1)%n:i+1,f=x-i,q=[];for(let b=0;b<nb;b++)q.push(Qn().fromArray(c.Q,(i*nb+b)*4).normalize().slerp(Qn().fromArray(c.Q,(j*nb+b)*4).normalize(),f));return{q,h:V(...c.h.slice(i*3,i*3+3)).lerp(V(...c.h.slice(j*3,j*3+3)),f)}};
const BIND=[];node.root.traverse(b=>BIND.push([b,b.position.clone(),b.quaternion.clone()]));const REST={p:node.hand_r.position.clone(),q:node.hand_r.quaternion.clone()};
const put=p=>{names.forEach((n,i)=>node[n].quaternion.copy(p.q[i]));node.hand_r.position.copy(p.sp||REST.p);node.hand_r.quaternion.copy(p.sq||REST.q);node.Hips.position.copy(p.h).multiplyScalar(S);node.root.updateMatrixWorld(true)};
// the sword arm trails instead of pumping
const calm=pose('idle',0,true),trail=k=>p=>{for(const [i,w] of arm.map((b,i)=>[b,[.68,.75,.8][i]*k]))p.q[i].slerp(calm.q[i],w);return p};
// the attack as the painted game times it: slow into the coil, whip through the cut, let the weight die away
const SW={attack:{clip:'slash',wind:.13,cut:.245,rest:.42,end:.94,c:[.33,.455,.67,.81,1.22],pow:1.35},attack_back:{clip:'combo',wind:.115,cut:.235,rest:.40,end:.52,c:[1.80,1.865,2.118,2.146,2.152],pow:1.25,flat:[['Spine1',.20],['RightArm',.42]]}};
const swing=(w,t)=>{const c=w.c;return t<w.wind?c[0]+(c[1]-c[0])*(1-(1-t/w.wind)**2.6):t<w.cut?c[1]+(c[2]-c[1])*((t-w.wind)/(w.cut-w.wind))**w.pow:t<w.rest?c[2]+(c[3]-c[2])*(1-(1-(t-w.cut)/(w.rest-w.cut))**3):c[3]+(c[4]-c[3])*ss(0,1,(t-w.rest)/(w.end-w.rest))};
const strike=w=>t=>{const p=pose(w.clip,swing(w,t));if(w.flat){put(p);const e=ss(.02,.11,t);for(const [n,a] of w.flat){const b=node[n],P=b.parent.getWorldQuaternion(Qn());b.quaternion.premultiply(P.clone().invert().multiply(Qn().setFromAxisAngle(V(0,0,1),-a*e)).multiply(P));p.q[names.indexOf(n)].copy(b.quaternion);node.root.updateMatrixWorld(true);}}return p};
const len=k=>(src[k].f-1)/30;
// the combos and stances of the other weapons, recorded from the running code of the painted game; the closed hands are then put round the longsword (hold.mjs)
const REC=await recorder(),hold=holder(THREE,node,names,REST,S,put),K=S/REC.SIZE,film=(frames,sec,two)=>{const l=hold(frames,two);return{at:t=>l[Math.round(t/sec*(l.length-1))],exact:1,len:sec}};
// the ends of a recorded stance are laid over each other, so that it repeats
const round=(l,n)=>{const m=l.length-n,o=l.slice(0,m).map(p=>({...p}));for(let f=0;f<n;f++){const k=ss(0,1,f/n),a=l[m-1+f],b=l[f];o[f]={q:a.q.map((q,i)=>q.clone().slerp(b.q[i],k)),h:a.h.clone().lerp(b.h,k),grip:a.grip.clone().lerp(b.grip,k),blade:a.blade.clone().lerp(b.blade,k).normalize(),edge:a.edge.clone().lerp(b.edge,k).normalize()};}o[m-1]=o[0];return o};
const step=(kind,n,o={})=>{const M=REC.MOVES[kind],w=o.move||M[n-1],before=o.after?o.after.map(i=>[M[i-1],M[i-1].again]):M.slice(0,n-1).map(w=>[w,w.again]),g={iris:.26,dusk:.69,blood:.78}[kind],from=w.wind*(kind==='iris'&&n===3?.68:g);
 return{...film(REC.combo(kind,[...before,[w]]),w.end,kind!=='iris'),fps:60,torch:1,hit:w.hit,timing:{wind:w.wind,hit:w.hit,dodge:w.dodge,chain:w.again,end:w.end},lunge:{from:+from.toFixed(3),to:w.hit,metres:+(w.travel*K).toFixed(2)}}};
const guard=kind=>{const sec=2*Math.PI/3,l=REC.guard(kind,sec),n=Math.round(sec*30)+1;return{...film(round(l,l.length-n),(n-1)/30,kind!=='iris'),loop:1,torch:1}};
const cut=(w,g)=>({at:strike(w),len:w.end,fps:60,torch:1,hit:g.hit,timing:{wind:g.wind,hit:+g.hit.toFixed(4),dodge:g.dodge,chain:g.again,move:g.move,end:g.end},lunge:{from:0,to:g.step,metres:+(1.7*K).toFixed(2)}});
// speed: metres per second he covers in the clip, air: what the cape feels of it, torch: how far the arm with the torch stays raised beside him, hit: the blade meets what stands before him
const CLIPS={idle:{at:t=>pose('idle',t,true),len:len('idle'),loop:1,torch:1},walk:{at:t=>trail(.75)(pose('walk',t,true)),len:len('walk'),loop:1,travel:1,torch:1},run:{at:t=>trail(1)(pose('run',t,true)),len:len('run'),loop:1,travel:1,torch:1},
 attack:cut(SW.attack,REC.SWING.slash),attack_back:cut(SW.attack_back,REC.SWING.back),
 heavy_1:step('blood',1),heavy_2:step('blood',2),heavy_3:step('blood',3),rupture:step('blood',4,{move:REC.RUPTURE,after:[]}),rupture_back:step('blood',4,{move:REC.RUPTURE,after:[1]}),
 thrust_1:step('iris',1),thrust_2:step('iris',2),thrust_3:step('iris',3),reap_1:step('dusk',1),reap_2:step('dusk',2),reap_3:step('dusk',3),
 heavy_guard:guard('blood'),thrust_guard:guard('iris'),reap_guard:guard('dusk'),
 // the painted game shows .04 to .96 of the recording in its .44 seconds of rolling, .1 to .9 s of the blow in .5, and the fall in 2.6
 roll:{at:t=>pose('roll',len('roll')*(.04+.92*t/.44)),len:.44,fps:60,air:6,torch:0,timing:{unhurt:.42,chain:.36,end:.44},lunge:{from:0,to:.44,metres:+(12.5*.44*.75*K).toFixed(2)}},
 hit:{at:t=>pose('hit',.1+.8*t/.5),len:.5,fps:60,torch:.85,timing:{dodge:.20,chain:.30,free:.42,end:.5},lunge:{from:0,to:.3,metres:+(-7.5*.15*K).toFixed(2)}},death:{at:t=>pose('dead',2.9*t/2.6),len:2.6,torch:0},
 cast:{...film(REC.cast(.2).map(p=>({q:p.q,h:p.h})),38/60),fps:60,torch:0,only:['LeftShoulder','LeftArm','LeftForeArm','LeftHand']},combo:{at:t=>pose('combo',t),len:len('combo'),torch:1,raw:1}};
for(const [b,p,q] of BIND){b.position.copy(p);b.quaternion.copy(q);}node.root.updateMatrixWorld(true);
const FEET=[['LeftFoot','LeftToeBase'],['RightFoot','RightToeBase']],inv=n=>node[n].matrixWorld.clone().invert();node.root.traverse(b=>{b.userData.p=b.position.clone();b.userData.q=b.quaternion.clone()});
const bindInv={Spine2:inv('Spine2'),Hips:inv('Hips')},restToe=wp('LeftToeBase').y;const info={};const anims={};
for(const [name,c] of Object.entries(CLIPS)){const fps=c.fps||30,F=Math.round(c.len*fps)+1,T=Float32Array.from({length:F},(_,f)=>f/(F-1)*c.len),frames=[];
 for(const t of T)frames.push(c.at(Math.min(t,c.len-(c.loop?0:1e-4))));
 // the recordings float or sink by a few centimetres: set the lower foot on the ground
 let low=[];for(const p of frames){put(p);low.push(Math.min(wp('LeftToeBase').y,wp('RightToeBase').y));}const sorted=[...low].sort((a,b)=>a-b),lift=['roll','death','cast'].includes(name)?0:restToe-sorted[Math.floor(F*.3)];for(const p of frames)p.h.y+=lift/S;
 // how fast the ground runs away under a planted foot, and when each foot stands
 const ev=[],low2=FEET.map(()=>[]);for(const p of frames){put(p);FEET.forEach(([a,b],i)=>low2[i].push(wp(b).y));}
 if(!c.only)low2.forEach((l,i)=>{let up=!!c.loop&&false;for(let f=0;f<F;f++){if(l[f]>restToe+.045)up=true;else if(up&&l[f]<restToe+.022){up=false;ev.push({t:T[f],name:'foot_down',side:i?'right':'left'});}}});
 if(c.hit)ev.push({t:c.hit,name:'strike_hits'});if(name==='roll'){for(let i=ev.length;i--;)if(ev[i].name==='foot_down')ev.splice(i,1);ev.push({t:0,name:'roll_start'},{t:c.len,name:'roll_end'});}
 if(name==='death'){const h=frames.map(p=>(put(p),wp('Hips').y)),m=Math.min(...h);ev.push({t:T[h.findIndex(y=>y<m+.05)],name:'body_down'});}
 if(c.raw){const v=frames.map((p,f)=>{put(p);const a=wp('sword_tip');put(frames[Math.max(0,f-1)]);return a.distanceTo(wp('sword_tip'))*fps});c.peak=v;for(let f=2;f<F-2;f++)if(v[f]>9&&v[f]===Math.max(...v.slice(Math.max(0,f-9),f+10)))ev.push({t:T[f],name:'strike_hits'});}
 if(c.travel){const z=FEET.map(()=>[]);for(const p of frames){put(p);FEET.forEach(([a,b],i)=>z[i].push([wp(b).z,wp(b).y]));}const v=[];for(const l of z)for(let f=0;f<F-1;f++)if(l[f][1]<restToe+.012&&l[f+1][1]<restToe+.012)v.push((l[f][0]-l[f+1][0])*fps);v.sort((a,b)=>a-b);c.speed=v[v.length>>1];c.stand=z.map(l=>l.map(p=>p[1]<restToe+.022?1:0).join(''));ev.length=0;c.stand.forEach((s,i)=>{const n=F-1;for(let f=0;f<n;f++)if(s[f]==='1'&&s[(f+n-1)%n]==='0')ev.push({t:T[f],name:'foot_down',side:i?'right':'left'})});}
 // the cape, simulated along; a loop is let run until it repeats, then its ends are laid over each other
 const pre=c.loop?4:0,rec=[],air=c.speed||c.air||0,W={wx:.35,wz:-.55-air,gust:.12,yaw:0,ground:()=>0};cape.on=false;const feed=p=>{put(p);cape.M.multiplyMatrices(node.Spine2.matrixWorld,bindInv.Spine2);cape.H.multiplyMatrices(node.Hips.matrixWorld,bindInv.Hips);cape.A.copy(wp('Hips'));cape.B.copy(wp('Spine2'));LIMBS.forEach((n,i)=>cape.limb[i].copy(wp(n)))};
 let time=0;const go=(p,dt)=>{feed(p);time+=dt;cape.step(dt,{...W,t:time})};for(let i=0;i<90;i++)go(frames[0],1/60);const per=2*Math.PI/5.5;
 for(let l=0;l<pre;l++)for(let f=0;f<F-1;f++)go(frames[f],1/fps);const shot=()=>CB.map(([c,r])=>cape.at(c*2,r*2,M4()));for(let f=0;f<F;f++){if(f||!c.loop)go(frames[f],f?1/fps:1e-3);else go(frames[0],1/fps);rec.push(shot());}
 if(c.loop){const n=Math.min(12,F>>1),tail=[];for(let f=1;f<=n;f++){go(frames[f],1/fps);tail.push(shot());}const mix=(a,b,k)=>{const p=V(),q=Qn(),s=V(),p2=V(),q2=Qn();a.decompose(p,q,s);b.decompose(p2,q2,s);return M4().compose(p.lerp(p2,k),q.slerp(q2,k),V(1,1,1))};for(let f=0;f<n;f++){const src=f?tail[f-1]:rec[F-1];rec[f]=rec[f].map((m,i)=>mix(src[i],m,f/n));}rec[F-1]=rec[0];}
 const A=anims[name]={T,r:Object.fromEntries(names.map(n=>[n,new Float32Array(F*4)])),t:{Hips:new Float32Array(F*3)},hand:[new Float32Array(F*3),new Float32Array(F*4)],cape:CB.map(()=>[new Float32Array(F*3),new Float32Array(F*4)])};
 frames.forEach((p,f)=>{put(p);names.forEach((n,i)=>{const q=p.q[i],o=A.r[n];if(f&&q.x*o[f*4-4]+q.y*o[f*4-3]+q.z*o[f*4-2]+q.w*o[f*4-1]<0)q.set(-q.x,-q.y,-q.z,-q.w);q.toArray(o,f*4)});node.Hips.position.toArray(A.t.Hips,f*3);{const q=node.hand_r.quaternion.clone(),o=A.hand[1];if(f&&q.x*o[f*4-4]+q.y*o[f*4-3]+q.z*o[f*4-2]+q.w*o[f*4-1]<0)q.set(-q.x,-q.y,-q.z,-q.w);q.toArray(o,f*4);node.hand_r.position.toArray(A.hand[0],f*3);}
  CB.forEach(([c,r],i)=>{const m=(r?rec[f][i-1]:node.Spine2.matrixWorld).clone().invert().multiply(rec[f][i]),P=V(),Q=Qn(),s=V();m.decompose(P,Q,s);const o=A.cape[i][1];if(f&&Q.x*o[f*4-4]+Q.y*o[f*4-3]+Q.z*o[f*4-2]+Q.w*o[f*4-1]<0)Q.set(-Q.x,-Q.y,-Q.z,-Q.w);P.toArray(A.cape[i][0],f*3);Q.toArray(o,f*4)});});
 info[name]={seconds:+c.len.toFixed(3),frames:F,loop:!!c.loop,...(c.speed?{speed:+c.speed.toFixed(3),plantedFrames:c.stand}:{}),lift:+lift.toFixed(3),torch:c.torch??1,events:ev.sort((a,b)=>a.t-b.t).map(e=>({...e,t:+e.t.toFixed(4)})),...(c.only?{only:c.only}:{}),...(c.timing?{timing:c.timing}:{}),...(c.lunge?{lunge:c.lunge}:{})};}
node.root.traverse(b=>{if(b.userData.p){b.position.copy(b.userData.p);b.quaternion.copy(b.userData.q)}});node.root.updateMatrixWorld(true);

// ---- write
const glass=(()=>{const t=[];const P=part(D.G.body).P;for(let i=0;i<body.I.length;i+=3){const v=[body.I[i],body.I[i+1],body.I[i+2]],c=[0,1,2].map(a=>(P[v[0]*3+a]+P[v[1]*3+a]+P[v[2]*3+a])/3);if(c[0]>.075&&c[0]<.225&&c[1]>.875&&c[1]<1.055&&c[2]>.02)t.push(v.flatMap(k=>[body.U[k*2],body.U[k*2+1]]));}return t})();
const which=process.argv.slice(2),all=!which.length;for(const kind of ['web','unreal'])if(all||which.includes(kind)){const web=kind==='web',doc=new Document(),buf=doc.createBuffer(),scene=doc.createScene('hero');doc.getRoot().getAsset().generator='tools/vista/hero/build.mjs';if(web)doc.createExtension(EXTTextureWebP).setRequired(true);
 const tex=await maps(sharp,path.join(root,'game/hero')+'/',glass,web),mat=(name,t,o={})=>{const m=doc.createMaterial(name).setDoubleSided(!!o.two).setMetallicFactor(o.metal??1).setRoughnessFactor(o.rough??1);if(o.color)m.setBaseColorFactor(o.color);const im=(k)=>t?.[k]&&doc.createTexture(`${name}_${k}`).setImage(t[k]).setMimeType(web?'image/webp':'image/png');if(t){m.setBaseColorTexture(im('color')).setNormalTexture(im('normal'));const r=im('orm');m.setMetallicRoughnessTexture(r);if(t.glow)m.setEmissiveTexture(im('glow')).setEmissiveFactor([1,1,1]);}return m};
 const mats={cloth:mat('hero_cloth',tex.body,{two:true}),leather:mat('hero_sleeves',tex.sleeve),steel:mat('hero_sword',tex.sword),gold:mat('hero_halo',tex.halo)};mats.cape=mats.cloth;
 const N={},mk=n=>{const b=node[n],o=N[n]=doc.createNode(n).setTranslation(b.position.toArray()).setRotation(b.quaternion.toArray());for(const c of b.children)if(joints.includes(c.name))o.addChild(mk(c.name));return o};scene.addChild(mk('root'));const mesh=doc.createMesh('hero');
 const acc=(t,a,n)=>doc.createAccessor(n).setType(t).setArray(a).setBuffer(buf),skin=doc.createSkin('hero').setSkeleton(N.root).setInverseBindMatrices(acc('MAT4',IBM));joints.forEach(n=>skin.addJoint(N[n]));
 for(const [name,m,mt] of [['hero_body',body,mats.cloth],['hero_sleeves',sleeve,mats.leather],['hero_cape',cloak,mats.cape],['hero_sword',sword,mats.steel],['hero_halo',halo,mats.gold]]){const W=new Uint16Array(m.n*4);for(let i=0;i<m.n;i++){let s=0;for(let k=1;k<4;k++)s+=W[i*4+k]=Math.round(m.w[i*4+k]*65535);W[i*4]=65535-s;}
  const pr=doc.createPrimitive().setMaterial(mt).setIndices(acc('SCALAR',m.n<65536?Uint16Array.from(m.I):m.I)).setAttribute('POSITION',acc('VEC3',m.P)).setAttribute('NORMAL',acc('VEC3',m.N)).setAttribute('TEXCOORD_0',acc('VEC2',m.U)).setAttribute('TEXCOORD_1',acc('VEC2',m.U1)).setAttribute('JOINTS_0',acc('VEC4',Uint8Array.from(m.j))).setAttribute('WEIGHTS_0',acc('VEC4',W).setNormalized(true));pr.setName(name);mesh.addPrimitive(pr);info.parts=(info.parts||{});info.parts[name]={vertices:m.n,triangles:m.I.length/3};}
 scene.addChild(doc.createNode('hero').setMesh(mesh).setSkin(skin));
 for(const [name,a] of Object.entries(anims)){const an=doc.createAnimation(name),t=acc('SCALAR',a.T);const ch=(n,p,arr,ty)=>{const s=doc.createAnimationSampler().setInput(t).setOutput(acc(ty,arr)).setInterpolation('LINEAR');an.addSampler(s).addChannel(doc.createAnimationChannel().setTargetNode(N[n]).setTargetPath(p).setSampler(s))};for(const n of names)ch(n,'rotation',a.r[n],'VEC4');ch('Hips','translation',a.t.Hips,'VEC3');ch('hand_r','translation',a.hand[0],'VEC3');ch('hand_r','rotation',a.hand[1],'VEC4');CB.forEach(([c,r],i)=>{ch(`cape_${c}_${r}`,'translation',a.cape[i][0],'VEC3');ch(`cape_${c}_${r}`,'rotation',a.cape[i][1],'VEC4');});}
 const out=path.join(root,web?'game/vista/assets/hero/hero.glb':'unreal/Source/hero/hero.glb');fs.mkdirSync(path.dirname(out),{recursive:true});const io=new NodeIO().registerExtensions([EXTTextureWebP]);fs.writeFileSync(out,await io.writeBinary(doc));console.log(path.relative(root,out),(fs.statSync(out).size/1e6).toFixed(1)+' MB');}
// what hero.js needs besides the model
const parts=info.parts;delete info.parts;const data={parts,note:'Written by tools/vista/hero/build.mjs. Metres, he faces +Z.',height:1.8,sockets:{hand_r:'sword: grip at the origin, blade along +Y',hand_l:'torch: grip at the origin, shaft along +Y',belt_lantern:'middle of the lantern on his belt',sword_base:'where the blade begins',sword_tip:'its point, '+(POINT-.25).toFixed(3)+' m further',halo:'middle of the broken ring behind the hood'},cape:{C:D.cloth.C,R:D.cloth.R,rest:Array.from(cape.rest,v=>+v.toFixed(4))},clips:info};
fs.writeFileSync(path.join(root,'game/vista/assets/hero/hero.json'),JSON.stringify(data));fs.writeFileSync(path.join(root,'unreal/Source/hero/hero.json'),JSON.stringify({...data,cape:undefined},null,1));console.log(JSON.stringify(info,null,0));
// the tables in Unreal's README
const readme=path.join(root,'unreal/Source/hero/README.md');if(fs.existsSync(readme)){const t=fs.readFileSync(readme,'utf8'),row=([n,c])=>'| `'+n+'` | '+c.seconds+' | '+(c.loop?'yes':'')+' | '+(c.events.map(e=>'`'+e.name+'`'+(e.side?' '+e.side:'')+' '+e.t.toFixed(3)).join(', ')||'-')+' | '+(c.timing?.chain??'')+' | '+(c.timing?.dodge??'')+' | '+(c.lunge?c.lunge.metres+' m, '+c.lunge.from+' to '+c.lunge.to+' s':'')+' |';fs.writeFileSync(readme,t.replace(/(<!-- clips -->)[\s\S]*?(<!-- \/clips -->)/,(m,a,b)=>a+'\n| Clip | Seconds | Loop | Events, seconds from the start | Next move from | Roll from | The game moves him |\n|---|---|---|---|---|---|---|\n'+Object.entries(info).map(row).join('\n')+'\n'+b));}
