// Players against the two-headed serpent, put into the page by serpent.mjs. They see what a player sees: what a head does, how far it is with it, where the fire lies.
//  hunter({miss, late, greedy})   fights her as it is meant: keeps some metres off, rolls out of what comes, and strikes heads that lie there. miss: so often he does not roll in time. late: seconds he is slow by
//  runner(ang)                    runs away in one direction as fast as he can        still()   stands there
window.SNAKE=(()=>{const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),R=Math.random,TAU=Math.PI*2;
 // round her: of sixteen ways the one that goes best there and does not end at her hide, in fire or against a post
 const go=(F,x,z,limit=Infinity)=>{const p=F.pos,s=F.him.s,G=F.him.ground,a0=Math.atan2(x-p.x,z-p.z),far=Math.hypot(x-p.x,z-p.z);if(far<.25)return[0,0];let b=null;for(let i=0;i<16;i++){const a=a0+(i&1?1:-1)*Math.ceil(i/2)*TAU/16,ux=Math.sin(a),uz=Math.cos(a);let v=Math.cos(a-a0)*2;for(const m of [.6,1.4,2.4]){if(m>far+.5||m>limit)break;const X=p.x+ux*m,Z=p.z+uz*m;if(!F.arena.on(X,Z,.35))v-=3;if(s.near(X,Z).d<.32)v-=3/m**.5;if(G.burning(X,Z)>.3)v-=.7;if(G.cold(X,Z)>.4)v-=.25}if(!b||v>b.v)b={v,ux,uz}}return[b.ux,b.uz]};
 // out of a loop: away from its middle and from the running head; and the way through that head when it is close enough to roll, or null
 const out=F=>{const p=F.pos,s=F.him.s,h=s.heads[s.B.e],x=p.x-s.B.p.x+(p.x-h.pos.x)*.01,z=p.z-s.B.p.z+(p.z-h.pos.z)*.01,l=Math.hypot(x,z)||1;return go(F,p.x+x/l*6,p.z+z/l*6)};
 const rush=F=>{const p=F.pos;for(const q of F.him.s.hits)if(q.kind==='rush'){const X=q.x2-q.x,Z=q.z2-q.z,u=cl(((p.x-q.x)*X+(p.z-q.z)*Z)/(X*X+Z*Z||1)),x=q.x+X*u-p.x,z=q.z+Z*u-p.z,l=Math.hypot(x,z)||1;if(l<3.6)return[x/l,z/l]}return null};
 const hunter=(o={})=>{const miss=o.miss??.15,late=o.late??0;let id=null,skip=false,side=1,t0=0;return F=>{const M=F.him,s=M.s,p=F.pos,f=F.f;if(F.fallen||F.over)return[0,0];
  if(s.state==='sleep')return go(F,0,3);if(s.state==='wake'){return go(F,p.x/ (Math.hypot(p.x,p.z)||1)*11,p.z/(Math.hypot(p.x,p.z)||1)*11)}if(s.state==='home'){const h=s.heads.find(h=>M.alive(h.e)&&h.e)||s.heads[0];return go(F,h.pos.x,h.pos.z)}
  const fresh=n=>{if(id!==n){id=n;skip=R()<miss;side=R()<.5?-1:1;t0=F.clock}return!skip},roll=(x,z)=>{if(F.cd<=0&&F.state!=='dodge'&&F.state!=='hurt'){F.input.queue('dodge');F.rolls=(F.rolls||0)+1}return[x,z]};
  const K=M.tempo;
  for(const h of s.heads){const N=s.necks[h.e],dx=p.x-N.x[0],dz=p.z-N.z[0],d=Math.hypot(dx,dz)||1;let sx=dz/d,sz=-dx/d;/* across, to the side with more room */const pick=()=>{if(s.near(p.x+sx*2.4,p.z+sz*2.4).d<s.near(p.x-sx*2.4,p.z-sz*2.4).d){sx=-sx;sz=-sz}return[sx,sz]};
   if(h.act==='bite'&&h.t>.82+late&&h.t<1.10&&fresh('b'+h.id)&&d<14)return roll(...pick());
   if(h.act==='slam'&&h.t>1.0+late&&h.t<1.33&&fresh('s'+h.id)&&d<11)return roll(...pick());
   if(h.act==='breath'&&h.t>.95&&h.t<4.25&&d<13){const b=h.breath,a=Math.atan2(p.x-b.origin.x,p.z-b.origin.z),c=Math.atan2(b.dir.x,b.dir.z),e=Math.atan2(Math.sin(a-c),Math.cos(a-c)),u=Math.sign(h.side)||1;/* it comes from one side: through it, the way it came from */if(Math.abs(e)<.42&&fresh('f'+h.id))return roll(-Math.cos(a)*u,Math.sin(a)*u);if(Math.sign(e)===u&&Math.abs(e)<.8)return go(F,p.x+Math.cos(a)*u*3,p.z-Math.sin(a)*u*3)}}
  if(s.act==='sweep'){for(const q of s.hits)if(q.kind==='sweep'){const X=q.x2-q.x,Z=q.z2-q.z,u=cl(((p.x-q.x)*X+(p.z-q.z)*Z)/(X*X+Z*Z||1)),x=q.x+X*u-p.x,z=q.z+Z*u-p.z,l=Math.hypot(x,z)||1;if(l<2.5&&fresh('w'+q.id))return roll(x/l,z/l)}const h=s.heads[s.B.e];if(s.bt<.85&&s.near(p.x,p.z).d<6)return go(F,p.x*2-h.pos.x,p.z*2-h.pos.z)}
  if(s.act==='loop'&&!s.B.shut){const w=out(F),q=s.bt>.95&&fresh('l'+s.lid)?rush(F):null;return q?roll(...q):w}
  /* a head that lies there */if(f.part==='open'&&f.near<9+f.hide||s.heads.some(h=>M.lies(h))){let b=null;for(const h of s.heads)if(M.lies(h)){const d=Math.hypot(h.pos.x-p.x,h.pos.z-p.z);if(!b||d<b.d)b={h,d}}if(b&&b.d<10){if(f.part==='open'&&f.near<1.03+f.hide){BOTS.hit(F);return[0,0]}
   // Run toward the skull. Looking through its hide as if it blocked the path steers him down the neck.
   const open=f.part==='open',h=open?f.head:b.h;return go(F,h.pos.x,h.pos.z,open?f.near-f.hide-.32:Infinity)}}
  /* else: some metres off the nearer head, not at her side, not in the fire */const h=s.nearer(p)||s.heads[0],dx=p.x-h.pos.x,dz=p.z-h.pos.z,d=Math.hypot(dx,dz)||1;if(M.ground.burning(p.x,p.z)>.2||M.ground.cold(p.x,p.z)>.4){let b=null;for(let r=1.5;r<8;r+=1)for(let a=0;a<6.2;a+=.5){const x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r;if(M.ground.burning(x,z)<.1&&M.ground.cold(x,z)<.2&&s.near(x,z).d>1&&(!b||r<b.r))b={x,z,r}}if(b)return go(F,b.x,b.z)}
  if(d<5.5)return go(F,p.x+dx/d*3,p.z+dz/d*3);if(d>8.5)return go(F,h.pos.x,h.pos.z);return s.near(p.x,p.z).d<1.6?go(F,p.x+s.near(p.x,p.z).nx*3,p.z+s.near(p.x,p.z).nz*3):[0,0]}};
 const runner=a=>{/* and when he gets nowhere for a second he tries it to one side, as anybody would */let l=null,t=0,o=0,u=0;return F=>{const p=F.pos,c=F.clock;if(!l){l=[p.x,p.z];t=c}if(c-t>1){if(Math.hypot(p.x-l[0],p.z-l[1])<1.5&&c>u){o=(R()<.5?-1:1)*(1.2+R()*.6);u=c+1.6}l=[p.x,p.z];t=c}if(c>u)o=0;return[Math.sin(a+o),Math.cos(a+o)]}},still=()=>()=>[0,0];
 // nothing of what only the eye sees
 const lean=()=>{const F=FIGHT;LEAN();F.him.dust=()=>{};F.told.met=1;F.foe.skin.pose=()=>{}};
 // in the middle of a fight, nothing chosen: the head he is given stands before him
 const at=(x,z,o={})=>{const F=FIGHT,M=F.him,s=M.s;F.told.met=1;F.reset([x,z,Math.PI]);s.ready();s.move({mode:'still'});M.wait=99;M.hunt.ground=()=>{};if(o.settle!==false)for(let i=0;i<90;i++)s.update(1/60,{hero:{x,y:0,z}});F.pos.x=x;F.pos.z=z;M.seen.clear();F.log=[];return M};
 let EYE=null;const play=(secs,done,each)=>{const F=FIGHT;let i=0;const c=F.him.rig.cam.position,o=EYE??=[c.x-F.pos.x,c.y-F.pos.y,c.z-F.pos.z];for(;i<secs*60;i++){c.set(F.pos.x+o[0],F.pos.y+o[1],F.pos.z+o[2])/* the eye goes with him, though nothing is drawn */;F.step(1/60,F.clock,0,0);if(each?.(i/60)===true||done?.(F))break}return i/60};
 /* cold or burning ground, laid by hand */const lay=(x,z,r,fire)=>{const G=FIGHT.him.ground;G.disc(x,z,r,o=>{(fire?G.B:G.C)[o]=fire?1:1.6;if(fire){G.K[o]=-9;FIGHT.him.lit[o]=1}})};
 return{lay,go,out,rush,hunter,runner,still,lean,at,play}})();
