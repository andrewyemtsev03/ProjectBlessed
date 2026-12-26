/* THE SHRINE. A frozen mountain shrine on the artists' terrain in assets/shrine/. The only file that knows what stands where (what a place is: place.js).
   terrain, cliffs, rocks   bare stone       snow_ice   drift_* is snow, ice_* is ice       walk   where one may walk       anchors.json   posts, waymarkers, braziers
   props/<name>.glb  the carved pieces and the dressing. Snow, frost, melt water come from the material layer. bounce.bin is the light thrown back by rock and snow (tools/vista/bounce.mjs):
   bake it again after a lamp or anything big has moved. Lamps, candles and posts stand where they stand in the Unreal version, so that the two can be laid side by side. */
import * as THREE from 'three';
import {surface} from './material.js';import {Hanging,Swing,Crows} from './life.js';import {Batch,lathe,at,smooth,n3,rng} from './kit.js';
import {atmosphere,kindle,PROPS,DRESS} from './place.js';
const DIR='assets/shrine/',A=[.848,.530],N=[.530,-.848],YAW=-.5585;// the bridge runs along A, N looks across it to the far side
const FIRE=[-7.45,0,-4.95],ALC=[-10.386,0,-7.289],AR=.3142;// the alcove model: its foot, and how far it is turned
const GAIN=.33,LAMP=[1,.40,.16],WAX=[1,.38,.14];
const ofA=(x,y,z)=>[ALC[0]+x*Math.cos(AR)+z*Math.sin(AR),y,ALC[2]-x*Math.sin(AR)+z*Math.cos(AR)];// from the alcove's own measure
const inA=(x,z)=>{x-=ALC[0];z-=ALC[2];return[x*Math.cos(AR)-z*Math.sin(AR),x*Math.sin(AR)+z*Math.cos(AR)]};
const br=(l,y,s)=>[A[0]*l+N[0]*s,y,A[1]*l+N[1]*s];// along the bridge, up, across
export async function build({assets:Q}){
 const rock={porous:.75,vary:.35,ground:false,glaze:.35},cut={...rock,ground:true,snow:.80,porous:.7,glaze:.5,bump:1.5,tint:[1.5,1.42,1.36],detail:{map:null,scale:9,strength:1.0}};
 const [terrain,cliffs,rocks,ice,walk,J,bounce,sky,snow,rust,coal,...models]=await Promise.all([Q.glb(DIR+'terrain.glb',{porous:.75,vary:.3,snow:.85},{stones:{...cut,detail:{...cut.detail,map:(await Q.set('rock_face_03')).normal}}}),Q.glb(DIR+'cliffs.glb',rock),Q.glb(DIR+'rocks.glb',{...rock,snow:.9}),Q.glb(DIR+'snow_ice.glb'),Q.glb(DIR+'walk.glb'),Q.json(DIR+'anchors.json'),Q.bounce(DIR+'bounce.bin'),
  Q.sky('belfast_sunset_puresky.hdr'),Q.set('snow_02'),Q.set('rust_coarse_01'),Q.set('rock_face_03'),...Object.entries({...PROPS,...DRESS}).map(([n,o])=>Q.glb(DIR+`props/${n}.glb`,o,o.mats))]);
 const F$=Object.fromEntries(await Promise.all(['candles_a','candles_b','candles_c','lantern'].map(async n=>[n,await Q.json(DIR+`props/${n}.json`)])));
 const prop=Object.fromEntries(Object.keys({...PROPS,...DRESS}).map((k,i)=>[k,models[i]])),root=new THREE.Group(),B=new Batch(),R=rng(41);root.add(terrain,cliffs,rocks,ice);root.updateMatrixWorld(true);
 const ray=new THREE.Raycaster();const ground=(x,z,from=3)=>{ray.set(new THREE.Vector3(x,from,z),new THREE.Vector3(0,-1,0));return ray.intersectObject(terrain,true)[0]?.point.y??0};
 const set=(k,p,ry=0,s=1,rx=0,rz=0)=>{const g=prop[k].clone(true);g.position.set(...p);g.rotation.set(rx,ry,rz,'YXZ');g.scale.setScalar(s);g.updateMatrixWorld(true);root.add(g);return g},thin=g=>{g.traverse(m=>{if(m.isMesh)m.userData.thin=true});return g};

 // THE BRIDGE and THE ALCOVE with the kneeling knight
 const bridge=set('bridge',[0,0,0],YAW),alcove=set('alcove',ALC,AR);set('statue',ofA(0,.2,.15),AR);

 // POSTS, in runs of chain. Those of the terrain artist, and two more on the near side of the deck
 const P$=(q,y)=>({p:[q.position[0],y??q.position[1],q.position[2]],a:q.rotationY}),run=Object.fromEntries(J.chains.map(c=>[c.run,c.posts.map(q=>P$(q))])),far=run.far_side,path=run.near_side_path,deck=[run.near_side_landing[0],...[-1.9,1.6].map(l=>({p:br(l,0,-1.30),a:YAW})),path[0]],stair=run.stair;
 const lampAt=[[far[2],[-A[0]-.75*N[0],-A[1]-.75*N[1]]],[far[5],[A[0]*.85-N[0],A[1]*.85-N[1]]],[path[1],[N[0]*.8+A[0]*.5,N[1]*.8+A[1]*.5]]];for(const [q,d] of lampAt)q.a=Math.atan2(d[0],d[1])+Math.PI;// these turn their back to the crook that carries a lantern
 const POST=1.20,posts=[...new Set([...far,...path,...deck,...stair])];for(const q of posts)set('post',q.p,q.a,1,(R()-.5)*.03,(R()-.5)*.03);const rings=q=>[1,-1].map(s=>[q.p[0]+Math.cos(q.a)*.235*s,q.p[1]+.675,q.p[2]-Math.sin(q.a)*.235*s]);

 // chains hang and swing by themselves (life.js), and carry their ribbons and icicles along
 const mIce=surface({ice:true,vary:0,porous:0,snow:.7}),mDrift=surface({drift:true,vary:0,porous:0,tint:[.6,.65,.7]}),mIron=surface({...rust,scale:.4,tint:[.12,.10,.092],metal:.7,rough:.8,normalScale:1.3,snow:.55,glaze:0,vary:.3}),ringOf=(a,b)=>{const g=new THREE.TorusGeometry(.036,.0125,a,b);g.scale(1.55,1,1);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*.3,u.getY(i)*.06);return g};
 const ici=(()=>{const g=lathe([[0,.02],[1.4,.02],[1.2,-.04],...[...Array(9)].map((_,i)=>{const t=(i+1)/10;return[(1-t)**.8*(1+.13*Math.sin(t*19)+.1*Math.sin(t*47)*(1-t)),-t]}),[0,-1]].reverse(),8);return smooth(g)})();
 const hung=new Hanging({link:ringOf(7,16),simple:ringOf(4,9),iron:mIron,cloths:['ribbon_a','ribbon_b','ribbon_c'].map(k=>prop[k]),ice:mIce,icicle:ici});
 const chain=(a,b,sag=.4)=>{const c=hung.chain(a,b,sag);for(let i=0,m=1+(R()*2.4|0);i<m;i++){const t=.18+.64*(i+R()*.7)/m,n=1+(R()*1.7|0);for(let r=0;r<n;r++)hung.ribbon({chain:c,i:Math.round(t*c.n)+r},r?2:R()*1.99|0,.62+R()*.30,R);hung.drop(c,Math.round((t+.09)*c.n),.10+R()*.12,.008);}hung.drop(c,Math.round((.45+R()*.1)*c.n),.16,.010);};
 const hang=(P,Q)=>{let m=[1e9];for(const a of P)for(const b of Q){const d=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);if(d<m[0])m=[d,a,b];}chain(m[1],m[2],Math.min(.46,.16+m[0]*.10))};
 for(const l of [far,path,deck,stair])for(let i=0;i<l.length-1;i++)hang(rings(l[i]),rings(l[i+1]));hang(rings(path[2]),[J.chains.find(c=>c.run==='near_side_path').chain_end.map((v,i)=>v+(i===1?.35:0))]);
 for(const x of [-2.12,2.14])for(let i=0;i<3;i++)hung.ribbon({at:ofA(x+i*.06,3.05-R()*.15,1.16)},i%3,.95+R()*.25,R,.5);

 // icicles along the lip of a carved piece: the lowest outward edges that look down, found in the shape itself. ok(x,y,z) in the piece's own measure
 const icicle=(p,l,r)=>{const pr=[[0,.03],[r*1.5,.025],[r*1.28,-r*.8]];for(let i=1;i<11;i++){const t=i/11;if(l*t<r*1.5)continue;pr.push([r*(1-t)**.8*(1+.13*Math.sin(t*19+l*40)+.10*Math.sin(t*47+l*90)*(1-t)),-l*t]);}pr.push([0,-l]);const g=lathe(pr.reverse(),9),q=g.attributes.position,a=R()*.05,b=R()*6;for(let i=0;i<q.count;i++){const y=-q.getY(i)/l;q.setX(i,q.getX(i)*1.1+Math.cos(b)*a*y*y*l+.12*y*y*l*.4);q.setZ(i,q.getZ(i)*.9+Math.sin(b)*a*y*y*l);}B.add(mIce,at(smooth(g),p[0],p[1],p[2]));};
 const eaves=(o,ok,out,n,len,w,cell=.05)=>{const m=new Map(),v=[0,1,2].map(()=>new THREE.Vector3()),inv=o.matrixWorld.clone().invert();o.traverse(q=>{if(!q.isMesh)return;const p=q.geometry.attributes.position,ix=q.geometry.index,M=inv.clone().multiply(q.matrixWorld),K=ix?ix.count:p.count;for(let i=0;i<K;i+=3){for(let j=0;j<3;j++)v[j].fromBufferAttribute(p,ix?ix.getX(i+j):i+j).applyMatrix4(M);const a=v[1].clone().sub(v[0]),b=v[2].clone().sub(v[0]).cross(a).negate(),l=b.length();if(b.y>-.55*l)continue;const c=v[0].clone().add(v[1]).add(v[2]).divideScalar(3);if(!ok(c.x,c.y,c.z))continue;const k=Math.round(c.x/cell),s=c.z*out,e=m.get(k);if(!e||s>e[0])m.set(k,[s,c]);}});
  const l=[...m.values()];for(let i=0;i<n&&l.length;i++){const c=l[R()*l.length|0][1].clone(),k=.35+.65*n3(c.x*1.7,c.y*2,out*3,77)*1.4,q=Math.pow(R(),1.9);c.z-=out*(.02+R()*.05);c.y+=.02;c.applyMatrix4(o.matrixWorld);icicle(c.toArray(),len*(.12+q*k+.1*R()),w*(.45+.9*q*k+.25*R()));}};
 for(const s of [-1,1]){eaves(bridge,(x,y,z)=>Math.abs(x)<4.4&&z*s>1.2&&y>-.95,s,95,1.35,.034);eaves(bridge,(x,y,z)=>Math.abs(x)<3.4&&z*s>1.0&&y>-2.4&&y<-.6,s,60,1.1,.030);}
 eaves(alcove,(x,y,z)=>y>(Math.abs(x)>1.25?3.0:3.3)&&z>.3&&Math.abs(x)<2.25,1,95,1.0,.030);eaves(alcove,(x,y,z)=>y>1.95&&y<3.45&&z>.2&&Math.abs(x)<1.35,1,34,.55,.020);

 // BRAZIERS: one burns, one went cold long ago and holds snow
 const F=[FIRE[0],J.brazier.position[1],FIRE[2]],D=J.cold_brazier.position,lit=set('brazier',F,.4);root.add(kindle(lit,coal));set('brazier',D,J.cold_brazier.rotationY,1,.03,-.04);B.add(mDrift,at(lathe([[0,.93],[.12,.925],[.24,.89],[.36,.82],[.445,.74],[.45,.70]].reverse(),40),...D));
 const way=J.waymarkers.map((w,i)=>{set('waymarker',w.position,w.rotationY,[1.15,1.2,1.1][i],-.03,.02);return w.position});

 // WARM LIGHTS, set by hand: three iron lanterns that swing on their crooks, candles at the feet of posts and waymarkers and before the knight
 const flames=[],warm=[],swings=[],heats=[];
 // light that gets into the wax from the flame above it
 const shine=(m,L)=>{const g=m.geometry=m.geometry.clone(),p=g.attributes.position,a=new Float32Array(p.count);for(let i=0;i<p.count;i++){let e=0;for(const f of L){const r=Math.hypot(p.getX(i)-f.pos[0],p.getZ(i)-f.pos[2]);if(r>f.candleRadius*1.7)continue;const d=Math.max(0,f.pos[1]-p.getY(i));e=Math.max(e,Math.exp(-d/.024)*(1-.35*Math.min(1,r/f.candleRadius)));}a[i]=e;}g.setAttribute('aGlow',new THREE.BufferAttribute(a,1));};
 for(const [q,d] of lampAt){const l=Math.hypot(...d),u=[d[0]/l,d[1]/l],y=q.p[1],K=1.25,x=q.p[0]+u[0]*.33,z=q.p[2]+u[1]*.33;set('lantern_bracket',[x,y,z],Math.atan2(u[0],u[1])).traverse(m=>{if(m.isMesh){m.userData.thin=true;m.userData.fine=true}});const pv=new THREE.Group();pv.position.set(x+u[0]*.6,y+2.4,z+u[1]*.6);const m=prop.lantern.clone(true);m.scale.setScalar(K);pv.add(m);root.add(pv);pv.updateMatrixWorld(true);const inv=pv.matrixWorld.clone().invert();
  m.traverse(o=>{if(!o.isMesh)return;if(o.userData.glass){o.userData.pivot=pv;o.userData.local=inv.clone().multiply(o.matrixWorld);o.userData.dirt=.8;}else o.userData={dynamic:true,thin:true};if(o.material.userData.o?.glow)shine(o,F$.lantern.flames);});
  swings.push(new Swing(pv,.36*K));for(const f of F$.lantern.flames)flames.push({pos:f.pos.map(v=>v*K),height:.085*K,power:34,on:pv});warm.push({pos:[pv.position.x,pv.position.y-.325*K,pv.position.z],on:pv,at:[0,-.315*K,0],color:LAMP,power:30*GAIN,radius:.016,range:12,kind:'lantern',body:[.08,.12,36],near:.03,wide:true});heats.push({pos:[pv.position.x,ground(pv.position.x,pv.position.z,y+1),pv.position.z],radius:1.35,damp:true});}
 const candles=(k,p,ry,s=1,o={})=>{const g=thin(set(k,p,ry,s)),L=F$[k].flames,c=new THREE.Vector3(),v=new THREE.Vector3();g.traverse(m=>{if(m.isMesh&&m.material.userData.o.glow)shine(m,L)});for(const f of L){v.set(...f.pos).applyMatrix4(g.matrixWorld);c.add(v);flames.push({pos:v.toArray(),height:f.flameHeight*2.1*s,power:19,open:o.open??.7});}c.divideScalar(L.length);
  warm.push({pos:[c.x,c.y+.10,c.z],color:WAX,power:(o.power??1)*6.5*GAIN*(.72+.028*L.length),radius:.07,range:4.2,kind:'candle',near:.03,body:[.05+.007*L.length,.06,20]});heats.push({pos:p,radius:(o.melt??1)*(.40+.024*L.length),damp:!o.pool});};
 const by=(q,dx,dz,k,ry,s=1,o)=>{const p=q.p||q,x=p[0]+dx,z=p[2]+dz;candles(k,[x,Math.hypot(x*N[0]+z*N[1])<1.6&&Math.abs(x*A[0]+z*A[1])<4.5?0:ground(x,z,p[1]+.6),z],ry,s,o)};
 by(far[2],.10,.42,'candles_b',-.4);by(far[3],-.12,.42,'candles_b',-.6);by(far[4],-.10,.43,'candles_c',.4);by(far[5],-.36,.28,'candles_b',-.3);by(deck[0],-.10,-.42,'candles_c',2.4);by(far[0],-.30,.36,'candles_c',.2);by(path[1],.42,.05,'candles_c',1.2);by(way[0],.10,.40,'candles_b',.3);by(way[1],-.18,.44,'candles_a',-.4);by(way[2],-.30,.38,'candles_b',-.5);by(far[6],-.05,.42,'candles_c',.1);
 candles('candles_a',ofA(-1.02,.2,.98),AR+.1,1.15,{open:.35});candles('candles_b',ofA(1.05,.2,.92),AR-.2,1.15,{open:.35});candles('candles_c',ofA(-1.75,0,1.55),AR,1.1);candles('candles_b',ofA(1.8,0,1.6),AR+.5,1.1);

 // what pilgrims and the fallen left
 for(const [k,p,ry,s,rx,rz] of [['sword_a',ofA(-2.25,.02,1.95),AR+.3,1.12,-.08,.16],['sword_b',ofA(-2.75,.02,2.45),AR-.5,1.1,.10,-.13],['sword_c',ofA(-1.75,0,2.55),AR+.9,1.05,0,0],['sword_b',[12.9,ground(12.9,2.6),2.6],.5,1,.05,-.08],['sword_a',[5.6,ground(5.6,7.2),7.2],-.6,1,.12,.05]])thin(set(k,p,ry,s,rx,rz));
 thin(set('offerings',ofA(.25,0,1.75),AR+.15));{const p=ofA(-2.25,.86,1.95);hung.ribbon({at:p},2,.7,R,.8);}
 // what still grows here, in the lee of stones and along the path. The far ends of it move with the gusts
 {const PL=[[9.9,3.6,'shrub',.7],[10.9,3.3,'grass_a',1.3],[12.9,3.7,'grass_b',1.4],[13.1,6.3,'shrub',.8],[13.6,7.6,'grass_a',1.5],[6.8,7.6,'grass_b',1.3],[5.9,8.4,'shrub',.75],[4.1,6.9,'grass_a',1.3],[8.7,8.9,'grass_a',1.4],[9.4,10.6,'shrub',.7],[13.1,9.6,'grass_b',1.4],[12.9,11.6,'shrub',.8],[6.7,2.4,'grass_b',1.3],[9.3,2.1,'grass_a',1.3],[14.7,3.0,'shrub',.85],[9.7,12.6,'grass_a',1.4],[13.6,13.4,'grass_a',1.5],[4.0,5.0,'grass_b',1.1]];
  for(const k of ['shrub','grass_a','grass_b']){const L=[];for(const [x,z,kk,s] of PL)if(kk===k)for(let i=0,n=k==='shrub'?1:3;i<n;i++){const a=R()*6.28,r=i*.16;L.push([x+Math.cos(a)*r,z+Math.sin(a)*r,s*(i?.55+R()*.3:.8)]);}prop[k].traverse(m=>{if(!m.isMesh)return;const g=m.geometry.clone(),b=g.attributes.uv1,s=new Float32Array(b.count);for(let i=0;i<s.length;i++)s[i]=Math.min(1,b.getX(i))**2*(k==='shrub'?.34:.42);g.setAttribute('aSway',new THREE.BufferAttribute(s,1));g.userData.many=true;const q=new THREE.InstancedMesh(g,m.material,L.length),o=new THREE.Object3D();L.forEach(([x,z,s],i)=>{o.position.set(x,ground(x,z)-.02,z);o.rotation.set((R()-.5)*.12,R()*6.28,(R()-.5)*.12);o.scale.setScalar(s);o.updateMatrix();q.setMatrixAt(i,o.matrix);});q.computeBoundingSphere();q.userData.thin=true;root.add(q);});}}
 // crows
 const top=q=>[q.p[0],q.p[1]+POST,q.p[2]],crows=new Crows({perched:prop.crow_perched,flying:prop.crow_flying},{around:[-1,0,-.5],out:N,sit:[[...top(path[2]),-.9],[...top(far[4]),2.2],[...ofA(1.35,3.62,.5),.6],[...top(far[6]),3.4],[...top(stair[0]),1.2]],pass:3});root.add(crows.root);
 hung.build(root);B.build(root);root.traverse(o=>{if(o.isMesh&&o.material===mIce)o.userData.thin=true;});

 const calm=atmosphere({F,sky,snow}),start=[8.16,4.08],game=(x,z,o)=>({game:[x,z],yaw:3.75,...o}),stand=[.5,.3,4.2];
 return{root,bounce,bounds:{min:[-17.5,-7,-12.5],max:[18,8,20.5]},walk:[walk],step:.42,solids:[[F[0],F[2],.55],[D[0],D[2],.6],[...ofA(0,0,.55).filter((_,i)=>i!==1),1.15],[...ofA(-1.75,0,.2).filter((_,i)=>i!==1),1.0],[...ofA(1.75,0,.2).filter((_,i)=>i!==1),1.0],...posts.map(q=>[q.p[0],q.p[2],.24])],
  ...calm,lights:[...calm.lights,...warm],flames,heat:[...calm.heat,{pos:br(3.9,0,-.10),radius:1.2,damp:true},{pos:[-5.6,0,-3.5],radius:1.9,damp:true},...heats],
  parts:{hung,swings,crows},start:w=>hung.settle(w.wind),update(t,dt,w){hung.step(dt,t,w.wind);for(const s of swings)s.step(dt,t,w.wind);crows.step(dt,t,w.wind,w.subject?.p);},
  // what lies under a boot where nothing has melted: deep where the wind piles it up, trodden elsewhere
  under:(x,z)=>{const [u,v]=inA(x,z);if(Math.abs(u)<1.9&&v<1.6)return'stone';return x>10.5||x<-11.5?'deepsnow':'snow'},hear:{bridge:{pos:[0,0,0],radius:4}},
  // where the gusts take loose snow from, and where a load of it lets go now and then
  spill:[{a:br(-4.3,.03,1.42),b:br(4.3,.03,1.42),k:1.3},{a:br(-4.3,.03,-1.42),b:br(4.3,.03,-1.42),k:.6},{a:ofA(-2.0,3.66,.72),b:ofA(2.0,3.66,.72),k:1.6},{a:[-13.4,.1,-2.9],b:[-9.8,.1,-2.6],k:.8,w:.25},...posts.map(q=>({a:top(q),b:top(q),k:2.2,w:.10}))],
  slides:[{a:ofA(-1.95,3.45,1.26),b:ofA(-.75,3.85,1.18),every:13,drop:3.1,at:6},{a:[-4.6,3.4,-8.0],b:[-3.9,3.0,-8.4],every:17,drop:9,at:12}],
  drips:[{a:ofA(.3,3.25,.85),b:ofA(1.9,3.05,.9)}],dripFloor:.05,dripRate:3,
  trail:{depth:.09,old:.65,paths:[[[11.5,13.3],[11.2,10.4],[10.4,7.6],[8.7,5.0],[6.6,3.6],[4.2,2.4],[.5,.3],[-3.2,-2.0],[-6.2,-3.3]],[[-6.2,-3.3],[-8.4,-3.5],[-10.2,-4.6],[-11.8,-4.2]]]},
  probe:[-5.6,1.7,-3.0],probeLamps:0,
  // the game camera is the one of the Unreal version: 17.3 m away, 50 degrees down, the figure right of the middle
  camera:{game:{start,yaw:6.0,pitch:50,dist:17.3,fov:36,lift:.95,shift:[-3.07,-.17]},inspect:{pos:[-3.2,1.6,-1.2],target:[-8.2,1.0,-5.6],fov:46}},
  views:{layout:game(3.0,1.9,{dist:25,pitch:48,shift:[-1.6,-1.3]}),path:game(...start,{yaw:3.9}),bridge:game(.6,.3),landing:game(-6.2,-3.3),
   shrine:{pos:[-7.6,2.1,.4],target:[-8.78,1.49,-5.0],fov:26.2,stand},wet:{pos:[-3.3,.75,-2.5],target:[-7.27,.44,-4.52],fov:32.6,stand},fire:{pos:[-5.2,1.9,-2.9],target:[-7.06,.72,-6.1],fov:29.4,stand},
   wanderer:{stand:[-4.8,-3.0,3.7],pos:[-3.0,2.8,-.1],target:[-4.8,.95,-3.0],fov:38},under:{pos:br(-.5,-.9,-8.2),target:br(.5,-2.3,0),fov:50,stand:[3.4,2.0,4.2]},snow:{stand,pos:[-8.6,1.25,-1.4],target:[-12.2,.0,-3.6],fov:44},ice:{stand,pos:ofA(-1.5,2.75,3.5),target:ofA(.1,3.25,.7),fov:36,focus:3.1},horizon:{stand:[-1.9,-1.2,4.2],pos:[7.4,1.9,6.6],target:[-3.4,1.1,-5.4],fov:52}}};
}
