// THE CARRION RUNNERS of a roaming place: what they can do is the table below (design/shore/DINOSAURS.md, sections 2 and 3), how a pack lives and hunts roam-pack.js, what becomes of one of them roam-beast.js, the animal itself runner.js, its voice runner-snd.js. Here is what lies between: which clip each word of the rules is, and what is theirs alone.
//   Body    one of them as the rules know it (place, play, pace, step, hide, size). It takes its clip on foot from how fast it really goes, and turns with weight where the rules turn it at once
//   Herd    all of them in the place: the carcass each pack feeds on and who has which seat at it, how one is thrown, lies and goes under, the ice that breaks, Fate, the sand they throw up
// A pack of five and more has a carcass in the middle of its ground (a smaller one sleeps there). A place may say where: `carcass:[x,z,degrees]` at the pack in its anchors, or false for none. Or it has one of its own standing there, for a pack of any size: place.meals[id of the pack]={x,z,yaw,P: points on it a mouth can reach, in the world,wide(a): how much farther out than round the ox they lie on that side} (js/place-shore.js).
// Its reach follows SIZE.runner (1.3) and is written here in the metres of that body.
import {Sound,hears} from './runner-snd.js';
const R=Math.random,pn=()=>R()*2-1,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),hyp=Math.hypot,TAU=Math.PI*2;
const LEAP=.75/* how high it is over the ground in the middle of its leap: the clip jumps by itself, the rules only have to know it */,MEAL={file:'assets/court/props/ox_bones.glb',long:2.7,girth:.46,sink:.05,least:5/* so many of them have one */,most:6/* so many find room at it */,stand:1.30/* from the root to the mouth, feeding */};
const LONG=[.55,-.05,-.7],ROOM=.62;/* metres before and behind the middle of its trunk, and how far apart two trunks keep */
const ICE={hold:.07,next:.028,most:.155,sword:5.7,stop:[.085,.034]};/* struck dead in the ice: as the frozen dead (fight-dead.js) */

export const RUNNER={id:'runner',name:'Carrion runner',r:.42,h:1.43,hp:28,light:true,apart:1.0,varies:.06,back:1.2,bowls:14,lies:8,sinks:1.5,down:.7,rises:.45,steps:1e9/* its feet tell for themselves */,
 pace:{walk:1.6,run:7,turn:7,quick:22},stride:{walk:1.6,run:7},sight:{far:9,arc:1.5,near:3},alert:.5,
 pack:{size:[4,12],leash:24,patience:3.5,turns:n=>n>4?3:2,together:.2,apart:[1.1,1.6],hold:{many:4,at:[2.2,3.2]},circle:{at:[4.5,6]},open:1.3,flinch:{within:2.5,sec:.4,back:.6},call:[14,.3],seat:1.3,does:['feed']},
 moves:{idle:'idle',walk:'walk',run:'run',circle:'circle',rest:'rest',feed:'feed',watch:'watch',pair:'pair',ready:'ready',alert:'alert',hurt:'hurt',step:'step',fly:'fly',down:'down',up:'up',die:'die'},
 /* at: the jaws meet so long after they start forward, in the clip and so in the rules */
 attacks:[{name:'nip',clips:['nip_wind','nip','nip_rest'],times:[.60,.18,.10,.70],at:.06,from:2.9,inner:.5,reach:2.5,arc:.35,step:.72,dmg:5,push:.25,graze:.7,aim:.7},
  {name:'leap',clips:['leap_wind','leap','leap_rest'],times:[.75,.25,.40,.80],shape:'spot',near:3,from:5,r:1.0,high:LEAP,slides:1,dmg:8,push:.5,single:true,aim:.7}]};

/* ---- one of them ---- */
class Body{
 constructor(r,herd){this.r=r;this.herd=herd;this.root=r.root;this.mesh=r.mesh;this.meshes=r.meshes;this.bend=r.bend;this.skins={runner:[r.mesh.material]}/* fate-execute.js: what the pale fire eats */;this.q=null;this.word='';this.yaw=null;this.w=0;this.t=0;this.px=this.pz=0;this.v=0;this.vx=this.vz=0;this.lunge=0;this.kept=0;this.lag=[0,0];r.on((n,d)=>herd.hears(this,n,d))}
 set size(k){this.r.size=k}get size(){return this.r.size}
 get hunts(){return this.q?.pack?.mode==='hunt'}
 place(x,y,z,face){const q=this.q;this.face=face;/* the leap is in the clip */this.at??={x,y,z};this.at.x=x;this.at.y=y-(q?.state==='strike'?q.high:0);this.at.z=z;this.r.place(x,this.at.y,z,this.yaw??(this.yaw=face))}
 pace(){/* its feet see for themselves how fast it goes */}
 hide(on=true){this.root.visible=!on}
 frame(){return this}
 /* ---- the words of the rules ---- */
 play(w,o={}){const r=this.r,cold=o.fade===0,f=cold?{fade:0,from:o.from}:undefined;this.word=w;this.left=0;this.foot=false;
  if(w==='idle'||w==='up'){r.alert=this.hunts||w==='up';r.play('idle',f)}else if(w==='ready'){r.alert=true;r.play('idle',f)}
  else if(w==='walk'||w==='run'||w==='circle')this.gait(w==='run'?9:w==='circle'?2:0);
  else if(w==='rest'){r.alert=false;r.play('sleep',f)}else if(w==='watch')r.play('guard',f);else if(w==='feed'){this.left=4+7*R();r.play(R()<.3?'feed_tug':'feed',f)}else if(w==='pair'){r.alert=false;r.play('idle',f)}
  else if(w==='alert'){/* the one who has found him calls; the others look up */r.play(this.calls?'call':'notice',{speed:this.calls?1.25:/^feed/.test(r.clip)?.75:r.clip==='sleep'?.8:1,fade:/^feed/.test(r.clip)?.3:undefined});this.calls=false}
  else if(w==='hurt')r.play('reel');else if(w==='step')r.play('flinch');
  else if(w==='fly')this.flung();else if(w==='down')this.lands();
  else if(w==='die'){/* thrown it stays limp until the ground has it; else it falls where it stands */if(!this.q?.fly)this.lands()}
  else r.play(w,o.speed?{speed:o.speed}:undefined)}
 // on foot: which gait goes with this speed. It holds on to the one it has
 gait(v){const now=this.r.clip,hunt=this.hunts,c=v>(now==='run'?2.2:3.8)?'run':hunt||this.word==='circle'?'circle':'walk';if(c==='walk')this.r.alert=false;/* and not to and fro between two of them */if(!this.foot||c!==now&&this.t>this.kept){this.r.play(c,{fade:this.foot?.40:hunt?.26:now==='sleep'?.8/* it has to get up first */:/^(feed|guard|squabble)/.test(now)?.6:.26});this.kept=this.t+.55}this.foot=true}
 // thrown off its feet: over, away from the blow, as hard as it was, and a little round its own length
 flung(){this.r.play('thrown');this.air=this.toss=true}
 tossed(f){this.toss=false;/* the rules say the word first and the force after it */const r=this.r,v=hyp(...f.v),k=Math.min(8.5,1.6+.42*v),s=R()<.5?-1:1;r.thrown(-k*(.85+.5*R()),s*k*.3*R(),s*k*(.35+.55*R()))}
 lands(){this.air=false;const c=this.r.clip;if(!/^land_/.test(c))this.r.play(c==='thrown'?'land':'land_'+'abc'[R()*3|0])}
 // where its food is. Without any the mouth lets go of it only when the head has come up, or it would jump from the one place to the other
 eats(p){if(p){this.food=p;this.r.eat(p[0],p[1],p[2])}else if(this.food){this.food=null;this.lets=.45}}
 /* ---- one moment ---- */
 step(dt){if(this.lets>0&&!this.food&&(this.lets-=dt)<=0)this.r.eat(null);const r=this.r,q=this.q;if(this.toss&&q?.fly&&dt>0)this.tossed(q.fly);if(!q){r.update(dt);return}const p=this.at,h=q.W.hero;this.t+=dt;/* the ground takes it as it lies: a limp one would feel for the sand and stay on top */if(q.state==='dead'&&q.t>q.K.lies){r.root.position.y=p.y;r.still();return}
  if(dt>0){const dx=p.x-this.px,dz=p.z-this.pz,k=1-Math.exp(-dt*18);if(hyp(dx,dz)>2)this.vx=this.vz=0;else{this.vx+=(dx/dt-this.vx)*k;this.vz+=(dz/dt-this.vz)*k}this.v=hyp(this.vx,this.vz);/* shoved aside at once by him or by another, it takes a moment to get there */const G=this.lag,m=hyp(dx,dz),most=11*dt,e=Math.exp(-dt*11);G[0]*=e;G[1]*=e;if(m>most&&m<2&&q.lives&&q.state!=='fly'&&r.clip!=='leap'){const c=1-most/m;G[0]-=dx*c;G[1]-=dz*c}if(!q.lives||m>=2)G[0]=G[1]=0}this.px=p.x;this.pz=p.z;
  if(q.caught>0){if(r.clip!=='held')r.play('held');dt=Math.min(.05,dt*4)/* the rules let it run at a quarter: a hand that holds a dead man */}
  else if(this.foot&&dt>0)this.gait(Math.max(this.v,this.word==='run'&&this.t<.3?9:0));
  if(this.word==='feed'&&(this.left-=dt)<0){/* now it gnaws, now it pulls with all its weight, now it looks up */const c=r.clip;if(c==='guard'||c==='idle'){this.left=5+8*R();r.play(R()<.4?'feed_tug':'feed')}else if(R()<.45){this.left=1.1+1.6*R();r.play('guard')}else{this.left=4+6*R();r.play(c==='feed'?'feed_tug':'feed')}}
  /* what it looks at */const near=hyp(h.x-p.x,h.z-p.z);if(q.lives&&(this.hunts||q.state==='alert'||q.role==='watch'&&q.sure>.25&&near<12))r.lookAt(h.x,h.y+1.25,h.z);else if(this.mate)r.lookAt(this.mate.x,this.mate.y+.9,this.mate.z);else r.lookAt(null);
  this.turns(dt);/* the lunge goes to him, not to the end of its measure: where the rules' step would leave its jaws a hand short they are thrown that much farther, and gathered in again after it */const T=q.state==='strike'&&q.now?.name==='nip'?q.t-q.now.wind:-1;if(T>0&&T<=q.now.strike+.02){const e=turn(Math.atan2(h.x-q.x,h.z-q.z),this.yaw),d=hyp(h.x-q.x,h.z-q.z);if(Math.abs(e)<.5)this.lunge=Math.max(this.lunge,cl(d-2.0,0,d<3?.95:.4/* he got away: no use in it */)*ss(0,.055,T))}else this.lunge*=Math.exp(-dt*7);const l=this.lunge>.004?this.lunge:(this.lunge=0),s=Math.sin(this.yaw)*l+this.lag[0],c=Math.cos(this.yaw)*l+this.lag[1];r.place(p.x+s,p.y,p.z+c,this.yaw);r.update(dt)}
 // the rules look at him in the next moment, whatever it was doing: an animal has to bring its weight round. And who runs past him at full speed runs the way it goes, only its neck stays on him
 turns(dt){const q=this.q;if(q.state==='fly'||q.state==='dead'||!q.lives){this.yaw=this.face;this.w=0;return}if(dt<=0)return;let to=this.face;if(this.word==='circle'&&this.v>2)to+=cl(turn(Math.atan2(this.vx,this.vz),this.face),-1.25,1.25)*ss(2,4.5,this.v);const n=Math.ceil(dt/.02),h=dt/n,calm=!this.hunts&&/^(walk|feed|pair|watch|idle|rest)$/.test(this.word)/* among its own it comes round like the weight it is: a metre of neck goes with it */,s=q.state==='strike'?20:calm?8:15,top=calm?2.8:11;for(let i=0;i<n;i++){this.w+=(turn(to,this.yaw)*s*s-1.9*s*this.w)*h;this.w=cl(this.w,-top,top);this.yaw+=this.w*h}}
}

/* ---- the carcass: the bones of an ox, not long dead ---- */
// the red that is left on them, in the hollows most
const raw=async()=>{const {mix,smoothstep,vec3,max}=await import('three/tsl');return({al,ro,ao,N,P,PN,n3})=>{const a=n3(P.mul(1.9)).g.mul(.6).add(n3(P.mul(6.3)).r.mul(.4)),k=smoothstep(.44,.64,a.add(ao.oneMinus().mul(.45)).sub(max(N.y,0).mul(.12))).toVar(),w=smoothstep(.58,.74,a);al.assign(mix(al.mul(vec3(1.25,1.06,.86)),mix(vec3(.24,.030,.018),vec3(.075,.010,.008),w),k.mul(.90)));ro.assign(mix(ro,.42,k.mul(.75)))}};
async function carcasses({ctx,place}){const [{anchorsOf,here,KINDS},THREE]=await Promise.all([import('./roam-places.js'),import('three')]),Q=new URLSearchParams(location.search),only=Q.get('kind'),A=anchorsOf(place).pack.slice(0,+(Q.get('packs')??99)),runs=A.filter((a,i)=>(only&&KINDS[only]?only:a.kind&&KINDS[a.kind]?a.kind:here.packs[i%here.packs.length])==='runner'),own=a=>place.meals?.[a.id],mine=runs.filter(a=>!own(a)&&a.carcass!==false&&(+Q.get('many')||a.size||9)>=MEAL.least),root=new THREE.Group();root.name='what the runners eat';root.userData.own=runs.filter(own).map(a=>({...own(a),at:0,o:new THREE.Group()}));if(!mine.length)return{root,all:[]};
 const model=await ctx.assets.glb(MEAL.file,{snow:0,frost:0,glaze:0,film:0,porous:0,ground:false,vary:.2,bump:1.2,see:'place',paint:await raw()}),bones=(()=>{let b=null;const n=m=>m.geometry.attributes.position.count;model.updateMatrixWorld(true);model.traverse(m=>{if(m.isMesh&&!(b&&n(b)>=n(m)))b=m});const M=b.matrixWorld.clone();b.removeFromParent();M.decompose(b.position,b.quaternion,b.scale);b.updateMatrixWorld(true);return b})();const g=bones.geometry,B=new THREE.Box3().setFromObject(bones),v=new THREE.Vector3(),size=MEAL.long/(B.max.z-B.min.z),P=[];for(let i=0;i<g.attributes.position.count;i+=7){v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(bones.matrixWorld);const y=(v.y-B.min.y)*size-MEAL.sink;if(y>.14&&y<.68)P.push([v.x*size,y,v.z*size])}
 /* good ground for it, as near to the middle as may be */const S=place.solids||(place.solids=[]),free=(x,z)=>S.every(s=>s.length===3?hyp(x-s[0],z-s[1])>s[2]+2.1:hyp(x-cl(x,s[0],s[2]),z-cl(z,s[1],s[3]))>2.1),spot=a=>{if(Array.isArray(a.carcass))return a.carcass;for(let r=0;r<a.r;r+=.4)for(let i=0;i<(r?12:1);i++){const w=i*.524+r;if(free(a.x+Math.sin(w)*r,a.z+Math.cos(w)*r))return[a.x+Math.sin(w)*r,a.z+Math.cos(w)*r]}return[a.x,a.z]};
 return{root,all:mine.map((a,i)=>{const [x,z,d]=spot(a),yaw=d===undefined?.6+i*2.1:d*Math.PI/180,o=new THREE.Group(),m=bones.clone();o.userData.shadowRoot=true;o.scale.setScalar(size);m.position.y-=B.min.y;o.add(m);o.position.set(x,0,z);o.rotation.y=yaw;root.add(o);const s=Math.sin(yaw),c=Math.cos(yaw);/* nobody walks through it: neither he nor they */for(const u of [-.8,0,.8])S.push([x+s*u,z+c*u,MEAL.girth]);return{x,z,o,yaw,P:P.map(([a,b,e])=>[x+a*c+e*s,b,z+e*c-a*s])}})}}
class Meal{
 constructor(c){Object.assign(this,c)}
 wide(a,r){return r}
 set(on){this.y=this.at??(on(this.x,this.z)??on(this.x+1.4,this.z)??0);this.o.position.y=this.y-MEAL.sink;this.o.updateMatrixWorld(true)}
 // what one finds who comes to it from that side: the place on the bones that is farthest out there
 bite(a){const s=Math.sin(a),c=Math.cos(a);let b=null,k=-9;for(const p of this.P){const x=p[0]-this.x,z=p[2]-this.z,on=x*s+z*c-Math.abs(x*c-z*s)*.9+.25*(p[1]>.2&&p[1]<.5);if(on>k){k=on;b=p}}return[b[0],b[1]+this.y,b[2]]}
 // the best one for who stands here and looks there
 from(x,z){let b=null,k=9;for(const p of this.P){const d=hyp(p[0]-x,p[2]-z),e=Math.abs(d-1.27)+.3*Math.abs(p[1]-.3);if(e<k){k=e;b=p}}return b&&k<.5?[b[0],b[1]+this.y,b[2]]:null}
}

/* ---- all of them ---- */
class Herd{
 constructor(L,meals){this.L=L;this.meals=[...meals.all,...meals.root.userData.own].map(c=>new Meal(c));this.root=meals.root;this.beasts=[];this.packs=null;this.t=0;this.call=null}
 frame(q){return q.b}
 enter(w,prime){this.w=w;const on=(x,z)=>this.floor(x,z);for(const m of this.meals)m.set(on);this.sands(w).then(()=>{for(const m of this.meals)m.set(on);/* they were put there before it was known */for(const r of this.L){r.first=true;r.pose.asleep=0}}).catch(()=>{});if(this.meals.length)w.join({root:this.root});for(const r of this.L){w.join(r.b);w.own?.known?.(r.root);prime(w,r.root)}/* what the fight throws up is sand here, no snow */if(w.own&&!w.own.soil)try{w.own.soil=true}catch{}}
 begin(F,host){this.F=F;this.host=host;for(const r of this.L){r.cam=F.rig?.cam||null;r.ground=(x,z)=>this.floor(x,z)}return this}
 // where a place has sand lying on what one walks on (the drifts of the Court are .35 m high), they go, sleep and lie on what is seen, a little sunk in. One picture of it from above, once
 async sands(w){const L=[],walk=new Set();for(const o of [].concat(w.place?.walk||[]))o.traverse(m=>walk.add(m));w.place?.root?.traverse(m=>{if(m.isMesh&&!walk.has(m)&&/^sand_|drift/i.test(m.name)){m.updateWorldMatrix(true,false);L.push(m)}});if(!L.length||!w.shadows?.heights)return;const N=1024,b=w.bounds,h=await w.shadows.heights(L,w.roofE,N),kx=N/(b.max.x-b.min.x),kz=N/(b.max.z-b.min.z);this.sand_=(x,z)=>{const u=cl((x-b.min.x)*kx-.5,0,N-1.01),v=cl((z-b.min.z)*kz-.5,0,N-1.01),i=u|0,j=v|0,f=u-i,g=v-j,a=h[j*N+i],c=h[j*N+i+1],d=h[(j+1)*N+i],e=h[(j+1)*N+i+1];return Math.min(a,c,d,e)<-900?-999:(a*(1-f)+c*f)*(1-g)+(d*(1-f)+e*f)*g}}
 floor(x,z){const y=(this.F?.arena||{y:this.w.ground}).y(x,z);if(!this.sand_||y===null||y===undefined)return y;const s=this.sand_(x,z)-.03;return s>y&&s<y+.6?s:y}
 body(i){return new Body(this.L[i],this)}
 /* ---- a carcass, and a seat for each at it. The rules' own way (roam-pack.js: settle) knows only a heap of them ---- */
 meets(){this.packs=[];for(const p of this.host.packs){if(!p.all[0]?.b?.herd||p.all[0].b.herd!==this)continue;this.packs.push(p);for(const q of p.all)q.b.q=q;const a=p.area;let m=null,d=a.r+2;for(const c of this.meals){const e=hyp(c.x-a.x,c.z-a.z);if(!c.of&&e<d){d=e;m=c}}if(m)m.of=p;p.meal=m;p.settle=()=>m?this.seats(p,m):this.sleeps(p);p.stay=8+9*R();p.settle();for(const q of p.live){q.x=q.seat[0];q.z=q.seat[1];q.y=q.W.y(q.x,q.z)??q.y;q.face=q.role==='watch'?q.out:q.role==='feed'?Math.atan2(m.x-q.x,m.z-q.z):q.role==='pair'?this.toMate(q):R()*TAU;q.sat=true;q.b.yaw=null;q.pose(q.role);q.b.first=true}}}
 toMate(q){const m=q.mate;return m?Math.atan2(m.seat[0]-q.seat[0],m.seat[1]-q.seat[1]):q.face}
 seats(p,m){const {W}=p,L=p.live;p.at=[m.x,m.z];if(p.seated&&p.mode==='calm'&&L.length===p.seated){/* only one of them has had enough, and another takes its seat */const a=L.filter(q=>q.role==='feed'),b=L.filter(q=>q.role==='rest'||q.role==='watch');if(a.length&&b.length){const x=a[R()*a.length|0],y=b[R()*b.length|0];[x.seat,y.seat]=[y.seat,x.seat];[x.role,y.role]=[y.role,x.role];[x.out,y.out]=[y.out,x.out];x.sat=y.sat=false}return}
  p.seated=L.length;const O=[...L].sort((a,b)=>(a.kept||0)-(b.kept||0)||R()-.5),n=Math.min(O.length-1,O.length>=6?2:1),rest=O.length-n,pair=rest>=6?2:0,feed=Math.min(MEAL.most,rest-pair),w0=R()*TAU,taken=[],sits=(q,role,x,z,out=0)=>{let s=p.place(x,z);for(let k=1;k<12&&taken.some(o=>hyp(o[0]-s[0],o[1]-s[1])<(role==='feed'?1.05:1.75));k++)s=p.place(m.x+(x-m.x)*(1+k*.10)+pn()*.4,m.z+(z-m.z)*(1+k*.10)+pn()*.4);taken.push(s);q.seat=s;q.role=role;q.out=out;q.shift=1e9;q.mate=q.b.mate=null;q.sat=false};
  O.forEach((q,i)=>{if(i<n){q.kept=(q.kept||0)+1;return}const j=i-n;if(j<feed){const a=w0+(j+pn()*.16)/feed*TAU,b=m.bite(a),x=b[0]-m.x,z=b[2]-m.z,e=Math.max(.05,hyp(x,z)),c=Math.sin(a),d=Math.cos(a),out=e<.05?[c,d]:[(x/e+c*1.6),(z/e+d*1.6)],l=hyp(...out)||1;sits(q,'feed',b[0]+out[0]/l*MEAL.stand,b[2]+out[1]/l*MEAL.stand)}});
  const S=O.slice(n+feed);if(pair){const a=w0+pn(),wide=m.wide(a,3.7),[x,z]=[m.x+Math.sin(a)*wide,m.z+Math.cos(a)*wide],c=Math.cos(a)*1.4,s=-Math.sin(a)*1.4,[u,v]=S;sits(u,'pair',x+c,z+s);sits(v,'pair',x-c,z-s);u.mate=v;v.mate=u;u.b.mate=v;v.b.mate=u;if(hyp(u.seat[0]-v.seat[0],u.seat[1]-v.seat[1])>3.3||hyp(u.seat[0]-v.seat[0],u.seat[1]-v.seat[1])<2.4)for(const q of [u,v]){q.mate=q.b.mate=null;q.role='rest'}}
  S.slice(pair).forEach((q,i)=>{const a=w0+2.2+i*1.1,r=m.wide(a,3.5);sits(q,'rest',m.x+Math.sin(a)*r,m.z+Math.cos(a)*r)});O.slice(0,n).forEach((q,i)=>{const a=w0+.6+i/n*TAU+pn()*.5,r=m.wide(a,3.9);sits(q,'watch',m.x+Math.sin(a)*r,m.z+Math.cos(a)*r,a)});void W}
 // few of them, and nothing to eat: curled up, one awake
 sleeps(p){const {area:a}=p,L=p.live,O=[...L].sort((a,b)=>(a.kept||0)-(b.kept||0)||R()-.5),w0=R()*TAU;p.at=[a.x,a.z];if(p.seated&&p.mode==='calm'&&L.length===p.seated)return;p.seated=L.length;O.forEach((q,i)=>{const w=w0+i/O.length*TAU+pn()*.4,r=1.3+.5*R()+(i?0:.7);q.role=i?'rest':'watch';if(!i)q.kept=(q.kept||0)+1;q.seat=p.place(a.x+Math.sin(w)*r,a.z+Math.cos(w)*r);q.out=w;q.shift=1e9;q.sat=false})}
 // they are long and the rules know only a round place in the middle of each: whose trunks come into one another give way to the side, as animals do
 apart(all,dt){const L=this.up_??=[];let n=0;for(const q of all)if(q.lives&&!q.lies&&!q.absent&&!q.iced&&!(q.caught>0)){const b=q.b;b.sn=Math.sin(b.yaw);b.cs=Math.cos(b.yaw);b.gx=q.x;b.gz=q.z;L[n++]=q}L.length=n;for(let i=0;i<n;i++){const a=L[i];for(let j=0;j<i;j++){const b=L[j],dx=a.x-b.x,dz=a.z-b.z;if(dx*dx+dz*dz>4.6)continue;const as=a.b.sn,ac=a.b.cs,bs=b.b.sn,bc=b.b.cs;let m=ROOM,x=0,z=0;for(const p of LONG)for(const q of LONG){const u=dx+as*p-bs*q,v=dz+ac*p-bc*q,l=Math.sqrt(u*u+v*v);if(l<m){m=l;x=u;z=v}}if(m>=ROOM)continue;if(m<.02){x=ac;z=-as;m=1}else{x/=m;z/=m}/* on their way home the one behind waits for the one it would walk into */if(a.pack&&a.pack.mode!=='hunt'){const w=as*x+ac*z<bs*-x+bc*-z?a:b;w.speed=Math.min(w.speed,Math.max(.15,(m-.3)*3))}const k=Math.min((ROOM-m)*10,3)*dt,fa=a.state==='strike'?0:b.state==='strike'?1:.5;a.x+=x*k*fa;a.z+=z*k*fa;b.x-=x*k*(1-fa);b.z-=z*k*(1-fa)}}/* the walls are dear: asked once for each, when all its neighbours have pushed */for(let i=0;i<n;i++)this.shifts(L[i],L[i].b.gx,L[i].b.gz)}
 // from there it has been pushed to where it is
 shifts(q,x,z){if(q.x===x&&q.z===z)return;const A=this.F.arena,w=this.w_??={x:0,z:0},at=this.at_??={x:0,z:0};w.x=x;w.z=z;at.x=q.x;at.z=q.z;A.keep(at,q.K.r+.06,w);const y=A.y(at.x,at.z),ok=y!==null&&Math.abs(y-q.y)<.5;q.x=ok?at.x:x;q.z=ok?at.z:z}
 // while nobody disturbs them: each has its head at the bones, and two of them quarrel
 calm(p,dt){for(const q of p.live){/* a hand's breadth from its place and in nobody's way: that is near enough */if(!q.sat&&!q.iced&&(q.speed||0)<.15&&(q.role==='feed'?hyp(q.x-q.seat[0],q.z-q.seat[1])<.45:hyp(q.x-q.seat[0],q.z-q.seat[1])<.9)&&(q.idle=(q.idle||0)+dt)>.3){q.sat=true;q.idle=0}if(!q.sat||q.iced||q.state!=='stay'||q.role!==q.b.word)continue;const r=q.b.r;if(q.role==='feed'){let f=q.meat;if(!f||hyp(f[0]-q.x,f[2]-q.z)>1.56||hyp(f[0]-q.x,f[2]-q.z)<1.0)f=q.meat=p.meal?.from(q.x,q.z)??null;const to=f?Math.atan2(f[0]-q.x,f[2]-q.z):q.face,d=turn(to,q.face);q.face+=cl(d,-2.4*dt,2.4*dt);if(f&&Math.abs(d)<.5)q.b.eats(f);else q.b.eats(null)}
   else if(q.role==='pair'){const m=q.mate;if(!m||!m.lives||m.role!=='pair'){q.mate=q.b.mate=null;q.role='rest';continue}q.face+=cl(turn(Math.atan2(m.x-q.x,m.z-q.z),q.face),-3*dt,3*dt);if(m.sat&&q.n<m.n&&(q.row=(q.row??1+R())-dt)<0&&hyp(q.x-m.x,q.z-m.z)<3.4){q.row=2+(R()<.6?.05+.3*R():2+4*R());const s=R()<.5?1:-1;r.play('squabble',{side:s});m.b.r.play('squabble',{side:-s})}}}
  for(const q of p.live)if(q.role!=='feed'||!q.sat){if(q.meat){q.meat=null;q.b.eats(null)}}}

 /* ---- what is heard, and what the ground shows of it ---- */
 hears(b,n,d){const q=b.q;if(!q||!this.F)return;const far=hyp(d.x-this.F.pos.x,d.z-this.F.pos.z),v=q.voice||this.voice,at={id:q.id,x:d.x,z:d.z};if(far>26)return;
  if(n==='step'){const run=b.r.clip==='run';v?.hear('steps',{...at,run,wet:(q.W?.water?.(d.x,d.z)??1)<0});if(far<16){this.w?.trail?.press(d.x,d.z,.10,run?.6:.4);if(run)this.sand(d.x,d.y,d.z,-Math.sin(d.yaw)*1.6,-Math.cos(d.yaw)*1.6,.10)}}
  else if(n==='scrape')this.sand(d.x,d.y,d.z,Math.sin(d.yaw)*3.2,Math.cos(d.yaw)*3.2,.55);else if(n==='plough'){this.sand(d.x,d.y,d.z,Math.sin(d.yaw)*1.8,Math.cos(d.yaw)*1.8,.4*d.v);this.w?.trail?.press(d.x,d.z,.13,.8)}
  else if(/^tear/.test(n))v?.hear('tears',at);else if(n==='bite')v?.hear('knocks',at);else if(/^snap/.test(n))v?.hear('clicks',at);else if(n==='body_down'){v?.hear('body',at);this.sand(d.x,d.y,d.z,0,0,.75*d.v);this.w?.trail?.press(d.x,d.z,.30,.6)}else if(n==='tail_down')this.sand(d.x,d.y,d.z,0,0,.14)}
 // sand by the handful; it is gone within the second
 sand(x,y,z,dx,dz,k){const A=this.w?.weather,g=this.F.fx?.g;if(A?.puff&&A.grain){for(let i=R()+5*k;i>=1;i--){const a=R()*TAU;A.puff(x+Math.sin(a)*.12,y+.04,z+Math.cos(a)*.12,Math.sin(a)*(.4+R())*k+dx*.35,.10+.25*R(),Math.cos(a)*(.4+R())*k+dz*.35,.06+.09*R(),.30+.35*R(),.30)}for(let i=R()+46*k;i>=1;i--){const a=R()*TAU,v=.3+1.5*R()*k;A.grain(x+pn()*.08,y+.03,z+pn()*.08,Math.sin(a)*v+dx*(.3+.8*R()),(.5+R()*1.7)*(.5+.7*k),Math.cos(a)*v+dz*(.3+.8*R()),.004+.005*R(),.4+.4*R())}}
  else if(g){for(let i=R()+3*k;i>=1;i--)g.puff(x+pn()*.1,y+.04,z+pn()*.1,dx*.3+pn()*.5*k,.2+R()*.4,dz*.3+pn()*.5*k,.35+.3*R(),.08+.1*R(),.22);for(let i=R()+14*k;i>=1;i--)g.bit(x+pn()*.1,y+.03,z+pn()*.1,dx*(.3+.8*R())+pn()*.7,.5+1.8*R()*k,dz*(.3+.8*R())+pn()*.7,.3+.3*R(),.005+.004*R(),0,1)}}
 // steel in flesh: dark, little, and gone at once
 bleeds(p,way,k){const g=this.F.fx?.g;if(!g||!p||this.F.fx.hits/* gpu/hit-fx.js */)return;for(let i=0;i<16*k;i++){const v=1+4*R();g.bit(p[0]+pn()*.06,p[1]+pn()*.08,p[2]+pn()*.06,way[0]*v+pn()*1.2,.3+2.2*R(),way[1]*v+pn()*1.2,.25+.3*R(),.005+.007*R(),2.6,1)}}
 told(n,q,e,v){if(n==='calls'){if(q?.b)q.b.calls=true;/* it draws breath first */this.call={t:.24,q,e,v};return}if(n==='steps')return;if(n==='draws'&&e.attack?.name==='nip')e={...e,attack:{...e.attack,times:[.66]}}/* the teeth in the hiss close when the jaws do */;
  if(n==='struck'&&e.b){const P=e.b.push,w=P?.way||e.b.way||[0,1];if(!e.iced&&!q.iced)this.bleeds(e.p||e.b.p,w,e.dies?1:.6);if(!e.dies)q.b.r.hit(w[0],w[1],cl(.4+(P?.metres||0)*.3,.4,1.4))}
  if(n==='lands'&&q.b.air)q.b.lands();hears(n,q,e,v)}

 /* ---- how one dies ---- */
 ends(q,b){const F=this.F;if(q.broke&&!F.frost?.holds(q.id)){/* Fate has it: nothing is left (fate-execute.js) */q.go('dead');q.done=true;q.b.hide();return}
  if(F.frost?.holds(q.id))return this.shatters(q,b);
  if(b.push?.v&&b.push.metres>.5&&!b.burnt)q.throws(b.push);else q.go('dead');q.act('die',{fade:.08});q.rot=4*R()}
 // struck dead in the ice it goes to pieces with it: a moment cracked, then nothing is left. gpu/frost-bind.js shows them, frost-sound.js is heard
 shatters(q,b){const F=this.F,P=b.push,n=this.beasts.filter(o=>o.broke&&o.broke.t<=.02).length,w=P?.way||b.way||[0,1],v=P?.v||[w[0]*4,1,w[1]*4],hard=cl(((P?.metres||ICE.sword)/ICE.sword)**1.5,.45,2.4);q.go('dead');q.broke={v:[...v],at:b.p?[...b.p]:[q.x,q.y+.9*q.size,q.z],t:0,hard,hold:Math.min(ICE.most,ICE.hold+ICE.next*n),n,ice:true};F.stop=Math.max(F.stop,ICE.stop[0]+ICE.stop[1]*Math.min(hard,1.8));const l=hyp(v[0],v[2])||1;if(!n)F.fx?.jolt?.(v[0]/l,v[2]/l,6+5*hard);F.note('broke',{id:q.id})}
 bursts(q,raw){const b=q.broke,c=this.F.fx?.cam;if((b.t+=raw)<b.hold)return;q.done=true;q.b.hide();if(c){c.shake=Math.min(1.05,Math.max(c.shake,.48+.14*b.hard)+.08);c.fv-=4+3*b.hard}this.F.note('gone',{id:q.id,metres:0,ice:true})}

 step(dt,raw,beasts){this.t+=dt;this.beasts=beasts;const A=globalThis.ARMS,F=this.F;if(!this.packs)this.meets();if(this.call&&(this.call.t-=dt)<=0){const {q,e,v}=this.call;this.call=null;if(q&&!q.iced)hears('calls',q,e,v)}for(const p of this.packs)if(p.mode==='calm')this.calm(p,dt);else if(p.mode==='hunt'&&p.seated){p.seated=0;for(const q of p.live){q.meat=null;q.mate=q.b.mate=null;q.b.eats(null)}}
  if(dt>0)this.apart(beasts,dt);
  for(const q of beasts){if(q.lives){/* whom Fate has is held by the rules, and yet it feels the blow: its body twists away, and there it stays */const f=q.iced&&A?.fate?.held?.get(q.id);if(f&&!F.frost?.holds(q.id)){if(!q.doom){q.doom=.16;q.b.r.play('reel')}if(q.doom>0&&raw>0){q.doom-=raw;q.b.step(raw)}}else q.doom=0;continue}
   if(q.broke?.ice){this.bursts(q,raw);continue}if(q.done)continue;/* on the ground it stays there: it slides, and the slope does not lift it */if(q.fly?.on)q.fly.up=0;const was=q.state;q.lain(dt);if(was==='fly'&&q.state==='dead'){q.t=-(q.rot||0);q.b.lands()}}
  this.voice?.calm(beasts,dt)}
}

export default {...RUNNER,
 async load({ctx,place,n}){const [{create},{prime},meals]=await Promise.all([import('./runner.js'),import('./fight-fx.js'),carcasses({ctx,place})]),L=[];for(let i=0;i<n;i++)L.push(await create({assets:ctx.assets,seed:i+1}));place.root.add(meals.root);const H=new Herd(L,meals),root=L[0].root;
  return{root,Sound,enter:w=>H.enter(w,prime),begin:(F,host)=>H.begin(F,host),body:i=>H.body(i),frame:q=>q.b,step:(dt,raw,b)=>H.step(dt,raw,b),herd:H}},
 own:{hears:(n,q,e,v)=>q?.b?.herd?q.b.herd.told(n,q,e,v):undefined,dies:(q,b)=>q.b.herd.ends(q,b)}};
