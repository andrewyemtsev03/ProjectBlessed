// The Hanged Man's Hand: the rules of its skill. Plain numbers in, plain numbers out: nothing here knows three.js, a page, a renderer or which enemy it is. How it looks is gpu/relic-hand.js.
// He drives the withered hand into the ground. His shadow runs out from him like black water, arms break out of it, close round the enemy, press it down, and hold it while it fights them. Then the fingers open, the arms sink, the water runs back.
//   const H=new Hands({ground,eye,hero,grips,hold,blow,rnd});  H.cast({x,y,z},yaw,event)   event: the line in weapons.json that says "do":"hands"
//   H.step(dt)          once a moment. H.now: the one that runs, or null: {t, at, yaw, front, back, wet, arms:[..], over}
//   H.on((what,d)=>..)  'flood' {at,yaw}  'breaks' {arm}: it is through the ground  'seizes' {arm}: the fingers are shut  'slips' {arm}  'lets' {arm}  'sinks' {arm}  'gone' {arm}  'over'
// WHAT IT ASKS OF AN ENEMY (its Mind, fight-foe.js), both optional:
//   grips()             where one can take hold of it just now: [{id, name, x,y,z, nx,ny,nz, r, ax,ay,az, head}]. x,y,z: a point on its surface; n: which way that surface looks (length one); r: how round it is there, metres (a neck half a metre thick: .25);
//                       a: which way the limb runs there, for a hand that has to lie across it (left out: it is round like a skull); head: true for what bites; id: whom of targets() a blow there meets. Asked every moment, so that the fingers stay on a body that moves. name stays the same as long as it is the same place
//   seized({name,head,to,k,for}) the fingers are shut: be drawn to the point `to` {x,y,z} (where that grip should lie) with strength k (0 loose .. 1 pressed down). Said again every moment as long as it lasts; for: seconds that are left. Not said any more, it is free.
//                       Gives back false if it cannot be held just now (in the middle of a leap): it is asked again. Else how hard it pulls against it, 0..1 (nothing: a middling way)
// Who has no grips() is taken by the head of each of its targets(); who has no seized() is held for the eye alone and stands open to the blade. (Not "hold": the serpent's Mind has a hold() of its own, which keeps the hero out of her body.) Whoever gets farther away than an arm reaches slips out of the fingers.
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,hyp=Math.hypot;
// seconds after the hand is in the ground
export const TIME={run:1.15,/* the water has run all the way */first:.30,/* the first arm breaks out */rise:.40,reach:.30,shut:.15,press:.36,open:.42,sink:.72,back:1.0,/* and it has all run back */dry:2.6/* so long the ground stays wet */};
// an arm: how far up its wrist is, the length of the hand from there to the middle of the palm, how near to it and how far from it the ground may break
export const ARM={wrist:5.4,palm:1.0,near:2.2,far:4.5,/* farther than this over the ground it does not reach */most:6.4};
// how far the water has run after t seconds, 0..1: at first as fast as something that falls, then slower and slower
export const run=t=>1-(1-cl(t/TIME.run))**2.3;

export class Hands{
 // ground(x,z): height, or null where there is none. eye(): where one looks from {x,z}. hero(): {x,y,z,yaw}. grips(): as above. hold(o): as above. blow(arm): it is struck as the hand comes down
 constructor(o){Object.assign(this,{rnd:Math.random,eye:()=>null,hold:()=>undefined,blow(){}},o);this.fns=new Set();this.now=null}
 on(fn){this.fns.add(fn);return()=>this.fns.delete(fn)}
 tell(k,d){for(const f of this.fns)f(k,d)}
 clear(){if(this.now){this.now=null;this.tell('over',{cut:true})}}
 cast(at,yaw,e){if(this.now)this.clear();const c=this.now={e,at:{...at},yaw,t:0,front:0,back:0,wet:1,arms:[],end:0,n:0};/* the grips it goes for: the head first, then what is near him */const G=this.grips().filter(g=>hyp(g.x-at.x,g.z-at.z)<(e.seize??12.5)&&Math.abs(g.y-at.y)<6).sort((a,b)=>(b.head?1:0)-(a.head?1:0)||hyp(a.x-at.x,a.z-at.z)-hyp(b.x-at.x,b.z-at.z));
  for(const g of G.slice(0,e.arms??1)){const a=this.arm(c,g,c.arms.length);if(a)c.arms.push(a)}/* nobody there: one of them comes all the same, and closes on nothing */if(!c.arms.length&&!G.length){const s=Math.sin(yaw),q=Math.cos(yaw),x=at.x+s*3.2,z=at.z+q*3.2,y=this.ground(x,z);if(y!==null){const a=this.arm(c,{name:'',x,y:y+.35,z,nx:0,ny:1,nz:0,r:.3,air:true},0);if(a)c.arms.push(a)}}
  c.end=TIME.first+TIME.rise+TIME.reach+TIME.shut+(e.for??4);this.tell('flood',c);return c}
 // where the ground breaks for it. Never before him, seen from the eye; rather to one side of what it takes than behind it, so that one sees the whole of it; never so near to him that it stands in his way
 arm(c,g,i){const at=c.at,E=this.eye()||{x:at.x+Math.sin(c.yaw+Math.PI)*10,z:at.z+Math.cos(c.yaw+Math.PI)*10},ex=E.x-at.x,ez=E.z-at.z,el=hyp(ex,ez)||1,ux=ex/el,uz=ez/el;/* where it is to lie: before him, within reach of his blade, or where it is if it is there already */const dx=g.x-at.x,dz=g.z-at.z,d=hyp(dx,dz)||1,want=c.e.lay??2.3,D=Math.min(d,Math.max(want,d-(c.e.drag??3.4)));let to={x:at.x+dx/d*D,z:at.z+dz/d*D};to.y=this.ground(to.x,to.z);if(to.y===null)to={x:g.x,z:g.z,y:this.ground(g.x,g.z)??g.y-1};
  /* does a body lie before its foot, seen from the eye? */const all=this.live||this.grips(),hid=(x,z)=>{const vx=E.x-x,vz=E.z-z,vl=hyp(vx,vz)||1;let q=0;for(const b of all){if(b.ax===undefined)continue;const bx=b.x-x,bz=b.z-z,l=(bx*vx+bz*vz)/vl;if(l>0&&l<b.r*3+.8)q=Math.max(q,1-cl((Math.abs(bx*vz-bz*vx)/vl-b.r)/.8))}return q};
  let best=null;for(let k=0;k<48;k++){const a=(k%24)/24*Math.PI*2+(this.rnd()-.5)*.2,l=mix(ARM.near,ARM.far,k<24?.32:.72)+(this.rnd()-.5)*.5,x=to.x+Math.sin(a)*l,z=to.z+Math.cos(a)*l,y=this.ground(x,z);if(y===null||Math.abs(y-to.y)>1.3||[.55,-.55].some(q=>this.ground(x+q,z)===null||this.ground(x,z+q)===null))continue;
   const hx=x-at.x,hz=z-at.z,h=hyp(hx,hz),far=hyp(x-g.x,z-g.z);/* not up through what it takes */if(g.ax!==undefined){const u=x-g.x,v=z-g.z,m=hyp(g.ax,g.az)||1;if(Math.abs(u*g.az-v*g.ax)/m<g.r+.75&&Math.abs(u*g.ax+v*g.az)/m<4)continue}if(h<1.9||h>(c.e.reach??14)-1.2||far>ARM.far+1.1||far<.9)continue;const t=hx*ux+hz*uz,side=Math.abs(-hx*uz+hz*ux);/* between him and the eye */if(t>-.3&&side<2.2+t*.12)continue;
   const sx=x-to.x,sz=z-to.z,across=Math.abs(-sx*uz+sz*ux)/l,behind=-(sx*ux+sz*uz)/l;/* its back to the way he strikes from */const face=(sx*-dx/d+sz*-dz/d)/l;const s=across*1.0+behind*.45-Math.max(0,face)*(side>2.4?.5:1.6)-hid(x,z)*.35+(g.ax!==undefined?.9*Math.abs((x-g.x)*g.az-(z-g.z)*g.ax)/(hyp(x-g.x,z-g.z)||1)/(hyp(g.ax,g.az)||1):0)-Math.abs(l-2.7)*.22-Math.max(0,far-3.6)*.8+(c.arms.some(b=>hyp(b.base.x-x,b.base.z-z)<1.6)?-9:0)+this.rnd()*.12;if(!best||s>best.s)best={s,x,y,z}}
  if(!best)return null;const a={id:i,kind:'abc'[i%3],seed:this.rnd(),base:{x:best.x,y:best.y,z:best.z},grip:{...g},name:g.name,air:!!g.air,to,at,phase:'under',q:0,since:0,out:0,close:0,k:0,pull:.5,slip:0,born:TIME.first+i*.13,held:0};/* which way the back of the hand comes from */return a}
 // the grip as it is this moment
 grip(a){if(a.air||a.lost)return a.grip;const g=this.live?.find(g=>g.name===a.name);if(g&&hyp(g.x-a.base.x,g.z-a.base.z)<ARM.most)Object.assign(a.grip,g);else{a.lost=true;if(g)this.tell('slips',{arm:a})}return a.grip}
 step(dt){const c=this.now;if(!c||!(dt>0))return;c.t+=dt;c.n++;this.live=this.grips();const e=c.e,T=TIME,t=c.t;c.left=Math.max(0,c.end-t);const go=(a,p)=>{a.phase=p;a.since=0;a.q=0};
  for(const a of c.arms){a.since+=dt;const g=this.grip(a),done=t>=c.end||a.lost&&!a.air;
   if(a.phase==='under'){if(t>=a.born){go(a,'rise');this.tell('breaks',{arm:a})}}
   else if(a.phase==='rise'){a.q=cl(a.since/T.rise);a.out=1-(1-a.q)**2.6;if(a.q>=1)go(a,'reach')}
   else if(a.phase==='reach'){a.q=cl(a.since/T.reach);if(a.q>=1){go(a,'shut');this.tell('lands',{arm:a});if(!a.air&&!a.lost)this.blow(a)}}
   else if(a.phase==='shut'){a.q=cl(a.since/T.shut);a.close=ss(0,1,a.q);if(a.q>=1){go(a,'hold');this.tell('seizes',{arm:a})}}
   else if(a.phase==='hold'){a.close=1;a.k=ss(0,T.press,a.since);a.q=c.left;if(!a.air&&!a.lost){const r=this.hold({name:a.name,head:!!g.head,to:a.to,k:a.k,for:c.left});if(r===false)a.since=0;else{a.held+=dt;a.pull+=((typeof r==='number'?r:.5)-a.pull)*Math.min(1,dt*9)}}if(done||a.air&&a.since>.8){go(a,'open');this.tell('lets',{arm:a})}}
   else if(a.phase==='open'){a.q=cl(a.since/T.open);a.close=1-ss(0,1,a.q);a.k=0;if(a.q>=1){go(a,'sink');this.tell('sinks',{arm:a})}}
   else if(a.phase==='sink'){a.q=cl(a.since/T.sink);a.out=1-ss(0,1,a.q)**1.25;if(a.q>=1){go(a,'gone');this.tell('gone',{arm:a})}}}
  // the water waits for the last of them
  const reach=e.reach??14,busy=c.arms.some(a=>!['sink','gone'].includes(a.phase)||a.phase==='sink'&&a.q<.35);if(!c.ebb&&t>=T.run&&!busy)c.ebb=t;c.back=c.ebb?cl((t-c.ebb)/T.back):0;c.front=reach*run(t)*(1-ss(0,1,c.back)**.8);if(c.back>=1){c.wet=1-cl((t-c.ebb-T.back)/T.dry);if(c.wet<=0){this.now=null;this.tell('over',{})}}}
 get arms(){return this.now?this.now.arms.filter(a=>a.phase!=='under'&&a.phase!=='gone'):[]}
}

// Where the hand of an arm wants to be in this moment, for whoever draws it: {p: the middle of the palm, n: which way the back of the hand looks, f: which way the fingers point, up: 1 it stands straight up out of the ground .. 0 it lies where it was sent}
export function aim(a,t){const b=a.base,g=a.grip,ph=a.phase,dx=g.x-b.x,dz=g.z-b.z,l=hyp(dx,dz)||1,hx=dx/l,hz=dz/l;/* over what it takes, looking down on it, before it strikes */const hang={x:b.x+hx*l*.42,y:b.y+5.0,z:b.z+hz*l*.42};
 let n=[g.nx,g.ny,g.nz],f;/* the fingers go on the way the arm came, but lie on what they hold; across a limb, if it is one */{const d=hx*n[0]+hz*n[2];f=[hx-n[0]*d,-n[1]*d,hz-n[2]*d];if(g.ax!==undefined){const k=f[0]*g.ax+f[1]*g.ay+f[2]*g.az;f=[f[0]-g.ax*k,f[1]-g.ay*k,f[2]-g.az*k];/* it comes from along the limb: then the fingers go over it to the side he stands on */if(hyp(...f)<.45&&a.at){const s=f[0]*(a.at.x-g.x)+f[2]*(a.at.z-g.z);if(s<0)f=f.map(v=>-v)}}const m=hyp(...f)||1;f=m<.05?[hx,0,hz]:f.map(v=>v/m)}
 const on={x:g.x,y:g.y,z:g.z};let p,up;if(ph==='rise'){up=1-ss(.62,1,a.q)*.45;p=hang}else if(ph==='reach'){const q=a.q*a.q*(1.6-.6*a.q);up=.55*(1-ss(0,.5,a.q));p={x:mix(hang.x,on.x,ss(0,.8,a.q)),y:mix(hang.y+.35*Math.sin(Math.min(1,a.q*2)*Math.PI/2),on.y,q),z:mix(hang.z,on.z,ss(0,.8,a.q))};const w=ss(.05,.75,a.q);n=[mix(-hx*.15,n[0],w),mix(.55,n[1],w),mix(-hz*.15,n[2],w)];f=[mix(hx*.8,f[0],w),mix(.45,f[1],w),mix(hz*.8,f[2],w)]}else if(ph==='sink'){const q=ss(0,.7,a.q);up=ss(.05,.85,a.q);p={x:mix(on.x,b.x+hx*l*.3,q),y:on.y+1.3*Math.sin(Math.min(1,a.q*1.3)*Math.PI*.5),z:mix(on.z,b.z+hz*l*.3,q)}}else{up=0;p=on;if(ph==='open')p={x:on.x,y:on.y+.35*a.q*a.q,z:on.z}}
 return{p,n,f,up}}
