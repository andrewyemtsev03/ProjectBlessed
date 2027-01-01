// HE FACES THE CURSOR. Standing he turns to where it points, all the time; walking he goes the way he goes, and only looks there.
//   It is a control, not polish: it turns F.face, the facing of the rules, and only while he stands free (fight.js: hero1 calls F.faces there, nothing else does). Attacks have their own way (F.turn, from the aim at the click) and do not ask for it.
//   No cursor seen yet, a fight that plays itself (F.auto), the inventory open: nothing here runs, he stands as he came to stand.
//   Over that lies what is seen of it, after his legs and before his boots are brought to the ground (hero.body): first his head goes there, then his chest, his hips come round with F.face (hero-rest.js lets them be late), and his boots step after them one by one (hero.js: walk).
// ?face=0 leaves all of it away. ?rest=0 does not.
import * as THREE from 'three';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},turn=a=>Math.atan2(Math.sin(a),Math.cos(a)),UP=new THREE.Vector3(0,1,0),q=new THREE.Quaternion(),PI=Math.PI;
/* ---- the numbers to try ---- radians, metres, seconds */
export const FACES={
 /* the cursor on his own body says nothing: so near to him, as the camera sees it, it is not obeyed at all, and from there on wholly */near:[.30,.80],tall:1.75,
 /* he starts to turn when it is off by so much, and stops when it is so near */off:[.05,.004],
 /* how eagerly, how fast at most, how soon he is that fast */eager:17,W:7.2,A:95,
 /* so slow he must be before he turns out of the way he came */stands:[.7,2.4],/* and with both boots off the ground (they settle after a stride) he cannot push himself round: so much is left of it */air:.25,
 /* his gaze: how eagerly, how fast at most */gaze:{eager:20,W:15,chest:11},
 /* how far head and chest go: where he stands, and where he walks. Behind him he looks over his shoulder no longer */stand:{most:1.30,chest:.34},walk:{most:.95,chest:.30,back:[1.9,2.9],rest:.12},
 /* what he carries makes his chest stiffer */stiff:{both:.5,giant:0},
 /* now and then his eyes go to who is after him */flick:{every:[2.4,5],lasts:.5,most:.75,from:.35,far:11}};
export function faces(F){if(new URLSearchParams(globalThis.location?.search||'').get('face')==='0')return null;const hero=F.hero,N=FACES;if(!hero.body||!hero.rot)return null;
 const S={N,sees:false,goal:null,w:0,at:-1,k:0,rel:0,chest:0,flick:0};let moving=false,yawWas,next=3,left=0,seed=23;const R=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32;/* its own dice */
 // how far from his body the cursor is, as the camera sees it: its ray against a post where he stands
 const off=()=>{const o=F.ray.ray.origin,d=F.ray.ray.direction,p=F.pos,h=d.x*d.x+d.z*d.z;if(h<1e-6)return 9;const t=((p.x-o.x)*d.x+(p.z-o.z)*d.z)/h,y=o.y+d.y*t-p.y,miss=((p.x-o.x)*d.z-(p.z-o.z)*d.x)/Math.sqrt(h);return Math.hypot(miss,(y<0?-y:Math.max(0,y-N.tall))*Math.sqrt(h))};
 // where it points, seen from him. Once in every step of the rules; null: he is not to look for it
 const reads=dt=>{if(F.auto||!F.input.seen||globalThis.SHEET?.on||F.fallen){S.goal=null;return S.sees=false}const a=Math.atan2(F.aim.x-F.pos.x,F.aim.z-F.pos.z),k=ss(...N.near,S.d=off());S.goal=S.goal===null?(k>0?a:F.face):S.goal+turn(a-S.goal)*(k>=1?1:1-Math.exp(-dt*40*k*k));return S.sees=true};
 // right behind him he goes on round the way he is going
 const round=(d,v)=>Math.abs(d)>2.5&&v*d<0&&Math.abs(v)>.4?d-Math.sign(d)*2*PI:d;
 const step=F.step;F.step=function(dt,...a){S.fresh=true;return step.call(this,dt,...a)};
 const now=dt=>{if(S.fresh){S.fresh=false;reads(dt)}return S.sees};
 // he stands: his facing in the rules comes round. Called by fight.js
 F.faces=Object.assign(dt=>{hero.spins=0;if(!now(dt)||F.tow||hero.act&&!hero.act.only)return;if(F.clock-S.at>.1){S.w=0;moving=false}S.at=F.clock;const slow=(1-ss(...N.stands,Math.hypot(...F.vel)))*(hero.feet?.some(f=>f.down)??true?1:N.air),d=round(turn(S.goal-F.face),S.w);if(!moving&&Math.abs(d)<N.off[0]||slow<=0){S.w=0;return}moving=Math.abs(d)>N.off[1];const u=N.A*dt;S.w+=cl(cl(d*N.eager,-N.W,N.W)*slow-S.w,-u,u);const e=S.w*dt;hero.spins=S.w;F.face=turn(F.face+(Math.abs(e)>Math.abs(d)?d:e))},{S});
 // and what is seen of it before his body gets there
 const looks=(dt,go)=>{now(dt);if(F.state!=='free'||go>.5)hero.spins=0;const y=hero.yaw,dy=yawWas===undefined?0:turn(y-yawWas);yawWas=y;S.rel=cl(S.rel-dy,-1.35,1.35);S.chest=cl(S.chest-dy,-1.35,1.35);const on=S.sees&&F.state==='free'&&!F.tow&&!(hero.act&&!hero.act.only)&&!F.over,to=on?1-ss(.04,.45,hero.dash||0):0;S.k+=(to-S.k)*(1-Math.exp(-dt*(to>S.k?8:F.state==='free'?14:34)));if(!S.sees||S.k<.002){S.k=S.k<.002?0:S.k;S.rel*=Math.exp(-dt*12);S.chest*=Math.exp(-dt*12);if(!S.k)return}
  const g=ss(.25,.8,go),G=N.gaze,A=N.stand,B=N.walk,mix=(a,b)=>a+(b-a)*g;let d=S.sees?round(turn(S.goal-y),S.rel):0;/* over his shoulder */const back=mix(1,1-(1-B.rest)*ss(...B.back,Math.abs(d))),most=mix(A.most,B.most);
  /* his eyes: a moment to who is after him, and back to the work */const foe=F.rest?.foe,K=N.flick;next-=dt;left-=dt;let look=d;if(foe&&foe.d<K.far){const o=turn(Math.atan2(foe.o.x-F.pos.x,foe.o.z-F.pos.z)-y-d);if(next<0){next=K.every[0]+(K.every[1]-K.every[0])*R();if(Math.abs(o)>K.from&&Math.abs(d)<.6)left=K.lasts}if(left>0)look=d+cl(o,-K.most,K.most)}S.flick=left>0?1:0;
  const goes=(v,to,e,W)=>v+cl((to-v)*(1-Math.exp(-dt*e)),-W*dt,W*dt);S.rel=goes(S.rel,cl(look,-most,most)*back,G.eager,G.W);S.chest=goes(S.chest,cl(d,-most,most)*back,G.chest,G.W);
  const stiff=hero.giant?N.stiff.giant:hero.both?N.stiff.both:1,c=S.chest*mix(A.chest,B.chest)*stiff*S.k,/* with ?rest=0 his idle clip looks about by itself */m=!F.rest&&hero.b.Head.matrixWorld.elements,h=S.rel*S.k-c-(m?turn(Math.atan2(m[8],m[10])-y)*S.k*(1-g):0),rot=(n,a)=>{if(Math.abs(a)>1e-5)hero.rot(hero.b[n],q.setFromAxisAngle(UP,a))};for(const n of ['Spine','Spine1','Spine2'])rot(n,c/3);rot('Neck',h*.4);rot('Head',h*.6)};
 const body=hero.body;hero.body=function(dt,world,want,go,...a){const r=body.call(this,dt,world,want,go,...a);if(this.taken?.on)S.k=0;else if(dt>0)looks(dt,go);return r};
 const reset=F.reset;F.reset=function(...a){yawWas=undefined;S.goal=null;S.k=S.rel=S.chest=S.w=0;return reset.apply(this,a)};
 return S}
