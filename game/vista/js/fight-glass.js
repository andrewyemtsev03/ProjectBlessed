// Glass that breaks in a fight. fight-arms.js loads this file; it does something only where the renderer can smash what stands there (gpu/glassworks.js: world.own.item) and the place counts its vessels (place.jars).
// What breaks it: the Last Door (his walk, his kick, his stamp, his wind slamming shut, his fall), the hero's blades, his roll, his body when he is thrown, and what a relic or a pair of weapons sends out: a step through it, a ring, fire. Shards hurt nobody.
// A vessel that is struck leaves its foot standing, and that is in the way still, but less. Whoever goes right through one, or over a foot, leaves only splinters. All of it stays so until the fight starts over (F.reset).
// F.glass: down (number -> 'broken' | 'gone'), smash(i,by,[x,z],hard,through). Each one is noted as {k:'glass',i,by}.
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),FOOT=.5/* how much of its room a broken one still takes */;
class Glass{
 constructor(F){this.F=F;const P=F.world.place,A=F.arena;this.J=P.jars;this.down=new Map();this.all=A.sol.slice();this.list=[];this.J.forEach((j,i)=>{if(!j.glass||j.broken||!/^(carboy|bottle)/.test(j.kind))return;const big=/^carboy/.test(j.kind),[x,y,z]=j.at,c=big&&j.on<0?this.all.find(s=>Math.hypot(s[0]-x,s[1]-z)<.06):null;if(c)c.glass=true;/* r: its belly */this.list.push({i,j,big,x,y,z,r:j.r*(big?.86:.8),h:j.height,c})});
  this.by=new Map(this.list.map(v=>[v.i,v]));this.floor=this.list.filter(v=>v.j.on<0);this.shards=P.hear?.room?.shards;this.heaps=[];
  const st=F.step;F.step=(raw,...a)=>{if(raw>0&&!F.paused)this.goes(raw);st.call(F,raw,...a);if(raw>0&&!F.paused)this.after()};const rs=F.reset.bind(F);F.reset=s=>{this.mend();rs(s);this.was=null;this.lies=false};this.tips=null;
  /* how high it is there, as the Door asks before he falls: glass holds nobody up, whole or not */const top=A.top.bind(A),C=this.floor.filter(v=>v.c);A.top=(x,z)=>{for(const v of C)if((x-v.x)**2+(z-v.z)**2<(v.j.r+.06)**2)return v.y;return top(x,z)}}
 whole(v){return!this.down.has(v.i)}
 // it breaks. dir: which way the blow went; through: he goes on where it stood
 smash(i,by,[x,z]=[0,0],hard=1.5,through=false){const F=this.F,v=this.by.get(i);if(!v)return;const was=this.down.get(i);if(was==='gone'||was&&!through)return;const l=Math.hypot(x,z)||1,blow={dir:[x/l,z/l],hard},O=F.world.own;if(!was){O.item(i,'broken',blow);F.note('glass',{i,by,kind:v.j.kind});if(v.big&&this.shards){const h={pos:[v.x,0,v.z],radius:v.r*1.25};this.shards.push(h);this.heaps.push(h)}
   const n=cl(1-Math.hypot(v.x-F.pos.x,v.z-F.pos.z)/9);if(v.big)F.fx.cam.shake=Math.max(F.fx.cam.shake,.32*n)}
  if(through)O.item(i,'gone');this.down.set(i,through?'gone':'broken');if(v.c)this.ground(v)}
 // everything stands again
 mend(){if(!this.down.size)return;const O=this.F.world.own,L=[...this.down.keys()];this.down.clear();for(const i of L)O.item(i,'whole');for(const i of L){const v=this.by.get(i);if(v.c)this.ground(v)}if(this.shards)for(const h of this.heaps)this.shards.splice(this.shards.indexOf(h),1);this.heaps=[]}
 // what is in the way, and the map of where one can go (fight.js: Arena), as this one stands now
 ground(v){const A=this.F.arena,C=A.C,W=A.gw,b=A.b,by=new Map(this.list.filter(q=>q.c).map(q=>[q.c,q]));A.sol=this.all.flatMap(s=>{const q=by.get(s),d=q&&this.down.get(q.i);if(!d)return[s];if(d==='gone')return[];return[q.foot??=Object.assign([s[0],s[1],s[2]*FOOT],{glass:true})]});
  const r=v.c[2]+.38+.3+C,i0=Math.max(0,(v.x-r-b.min.x)/C|0),i1=Math.min(W-1,(v.x+r-b.min.x)/C|0),j0=Math.max(0,(v.z-r-b.min.z)/C|0),j1=Math.min(A.gh-1,(v.z+r-b.min.z)/C|0);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=b.min.x+(i+.5)*C,z=b.min.z+(j+.5)*C;let ok=1;for(let a=0;a<8&&ok;a++)if(!A.on(x+Math.cos(a*.785)*.38,z+Math.sin(a*.785)*.38,.3))ok=0;A.g[j*W+i]=ok;A.hy[j*W+i]=ok?A.y(x,z):0}}

 /* ---- bodies ---- */
 // somebody goes from here to there, R wide: what he runs into breaks before it can hold him up. Right through its middle, nothing of it stays standing
 runs(x,z,dx,dz,far,R,by,hard){const l=Math.hypot(dx,dz);if(!(l>1e-4))return;dx/=l;dz/=l;for(const v of this.floor){const d=this.down.get(v.i);if(d==='gone')continue;const a=v.x-x,b=v.z-z,on=a*dx+b*dz,off=Math.abs(a*dz-b*dx),r=v.c?v.c[2]:v.r;if(on<-.05||on>far+r+R||off>r+R*.8||d&&off>r*FOOT+R*.8)continue;const e=Math.hypot(on-cl(on,0,far),off);if(e>r*(d?FOOT:1)+R)continue;this.smash(v.i,by,[dx,dz],hard,off<r*FOOT+R)}}
 // before the moment is reckoned: a roll, a throw, a relic's step
 goes(raw){const F=this.F,p=F.pos,go=F.arms?.skills?.go,dt=Math.min(raw,.05);if(F.stop>0)return;if(F.state==='dodge'){const v=Math.hypot(...F.vel)||9;this.runs(p.x,p.z,F.dd[0],F.dd[1],v*dt+.12,F.rule.R0,'roll',1.9)}
  else if(F.state==='hurt'||F.state==='fallen'){const v=Math.hypot(...F.vel);if(v>3.2)this.runs(p.x,p.z,F.vel[0],F.vel[1],v*dt+.08,F.rule.R0,'thrown',1.7)}
  if(go&&F.state==='skill'){const dx=go.to.x-p.x,dz=go.to.z-p.z,l=Math.hypot(dx,dz);this.runs(p.x,p.z,dx,dz,Math.min(l,(Math.hypot(go.to.x-go.from.x,go.to.z-go.from.z)/go.e.for)*dt*1.6+.1),F.rule.R0,'step',2.2)}
  this.foe(dt)}
 // the Last Door on his feet: so much oak does not go round a bottle
 foe(dt){const F=this.F,f=F.f,M=F.him,b=F.foe;if(!b?.hits||!M.local||f.dead)return;const w=this.was;this.was=[f.x,f.z];if(!w)return;const dx=f.x-w[0],dz=f.z-w[1],v=Math.hypot(dx,dz)/dt;if(v<.4||v>12){/* he wants to, and something holds him up */if(f.state!=='stalk'||f.st<.2||M.low()||Math.hypot(F.pos.x-f.x,F.pos.z-f.z)<2)return;const s=Math.sin(f.face),c=Math.cos(f.face);this.runs(f.x,f.z,s,c,.12,.95,'walk',1.6);return}this.runs(f.x,f.z,dx,dz,.12,.95,'walk',1.6)}
 // after it: what he struck, what he fell on, and the hero's blades
 after(){const F=this.F,f=F.f,b=F.foe,M=F.him;this.blade();if(!b?.hits||!M.local)return;
  if(!f.dead){if(b.state!=='beam'&&b.state!=='sleep')for(const v of this.floor)if(this.whole(v)&&b.hits(v.x,v.z,v.r*.8)&&Math.abs(v.y-f.y)<1){const a=b.state==='stamp'||b.state==='pull'?Math.atan2(v.x-f.x,v.z-f.z):f.face+(f.side||1)*.75;this.smash(v.i,b.state==='pull'?'slam':b.state.split('_')[0],[Math.sin(a),Math.cos(a)],b.state==='stamp'?2:3.4)}return}
  /* he goes over: whatever is as high as he is just there. And what lies under him when he is down */const t=b.tipA;if(!(t>.05)||f.under||this.lies)return;const s=f.way||-1;for(const v of this.list){const [u,w]=M.local(v.x,v.z),q=w*s;if(q<-.3||q>4.2+v.r*.6||Math.abs(u)>1.25+v.r*.8)continue;if(v.y+v.h>=q/Math.tan(Math.min(t,1.5))-.25)this.smash(v.i,'fall',[Math.sin(f.face)*s+(v.x-f.x)*.2,Math.cos(f.face)*s+(v.z-f.z)*.2],2.6,q<4.2&&Math.abs(u)<1.25)}if(b.fell)this.lies=true}

 /* ---- the hero's weapons ---- */
 blade(){const F=this.F,A=F.arms,n=A?.hands.now;if(!n||F.state!=='slash'||n.hit>9||F.st<n.wind||F.st>n.cut+.04){this.tips=null;return}const w=A.way(n.two?'r':n.hand),o=this.tips||w;this.tips=w;if(o===w)return;const hit=[];
  for(const v of this.list){if(!this.whole(v)||Math.hypot(v.x-F.pos.x,v.z-F.pos.z)>4)continue;let on=false;for(let k=1;k<=5&&!on;k++)for(let m=0;m<=6&&!on;m++){const a=k/5,q=m/6,P=i=>{const c=o.base[i]+(w.base[i]-o.base[i])*a,d=o.tip[i]+(w.tip[i]-o.tip[i])*a;return c+(d-c)*q},x=P(0),y=P(1),z=P(2);if(y<v.y-.05||y>v.y+v.h)continue;/* a carboy: a belly, and a narrow neck above it */const r=v.big&&y>v.y+v.h*.62?v.r*.45:v.r;if((x-v.x)**2+(z-v.z)**2<(r+.05)**2)on=true}if(on)hit.push(v)}
  if(!hit.length)return;const s=Math.sin(F.face),c=Math.cos(F.face),dx=w.tip[0]-o.tip[0],dz=w.tip[2]-o.tip[2],l=Math.hypot(dx,dz)||1,W=n.weight||1,big=hit.some(v=>v.big);for(const v of hit)this.smash(v.i,n.weapon,[dx/l+s*.7,dz/l+c*.7],1.4+W*.7);
  /* steel on glass, and it is felt in his arm */const k=n.sound+'glass';if(F.snd.list[k]&&this.rang!==n)F.snd.play(k,{w:.10,g:big?.8:.5});this.rang=n;if(big){F.stop=Math.max(F.stop,.03+.02*W);F.fx.jolt(dx/l,dz/l,5+3*W)}}
 // what is sent out: a ring over the ground, fire
 hears(k,d){if(k==='spreads'){const {at,r}=d.ring;for(const v of this.floor)if(this.whole(v)&&Math.abs(v.y-at.y)<1.2&&Math.hypot(v.x-at.x,v.z-at.z)-v.r<r)this.smash(v.i,'ring',[v.x-at.x,v.z-at.z],2.4)}
  else if(k==='does'&&d.e.do==='cone')for(const v of this.list){const x=v.x-d.at.x,z=v.z-d.at.z,l=Math.hypot(x,z),o=Math.atan2(x,z)-d.face;if(this.whole(v)&&l-v.r<d.e.reach&&Math.abs(Math.atan2(Math.sin(o),Math.cos(o)))<d.e.arc+Math.atan2(v.r,l)&&Math.abs(v.y+v.h*.5-d.at.y-1)<1.2)this.smash(v.i,'fire',[x,z],1.8)}}
}
export const breaks=(F,A)=>{F.arms=A;if(!F.world.own?.item||!F.world.place.jars?.some(j=>/^carboy/.test(j.kind)))return null;const G=F.glass=new Glass(F);A.on((k,d)=>G.hears(k,d));return G};
