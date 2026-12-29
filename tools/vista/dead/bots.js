// Runs in the page. DEADBOT.arm(set) puts weapons into his hands, DEADBOT.fight(o) lets a bot fight by the clock of the rules (no picture is waited for) and says what happened. It knows what a player sees and errs like one.
window.DEADBOT=(()=>{const R=Math.random;
 const SETS={longsword:['torch','longsword'],dagger:['torch','dagger'],thornblade:['thornblade'],giants_bone:['giants_bone']};
 function arm(set){const l=SETS[set];if(!l)throw Error('no such weapons: '+set);const A=ARMS,H=A.hands;H.time=()=>FIGHT.clock;if(l.length===1){if(H.two!==l[0])A.give('r',l[0])}else l.forEach((id,i)=>{const h='lr'[i];if(H.arms(h)?.id!==id)A.give(h,id)})}
 // slow: seconds between two blows. dodges: how often he rolls from a swipe he sees. o.charge: seconds he holds the left button
 function bot(o={}){let next=0,held=0,rolled=new Map();return(F,dt)=>{const M=F.him,p=F.pos,H=ARMS.hands,n=F.clock,L=M.up;if(F.fallen)return[0,0];if(!held){if(H.l.down)H.release('l');if(H.r.down)H.release('r')}else if(n>held){H.release('l');held=0;next=n+.5}
   const d=q=>Math.hypot(q.x-p.x,q.z-p.z),q=[...L].sort((a,b)=>d(a)-d(b))[0];if(!q){const x=M.f.x-p.x,z=-1-p.z,l=Math.hypot(x,z);return M.mode==='sleep'&&l>1?[x/l,z/l]:[0,0]}const D=d(q)||.01,dx=(q.x-p.x)/D,dz=(q.z-p.z)/D;F.aim.set(q.x,p.y+.9,q.z);
   for(const w of L)if(w.state==='swipe'&&!w.done1&&w.t>.35&&d(w)<1.6&&!rolled.has(w.id+'/'+w.t0)){const k=w.id+'/'+Math.round(n/2);if(rolled.has(k))continue;rolled.set(k,1);if(R()<(o.dodges??.3)&&F.cd<=0&&!held){F.input.queue('dodge');return[-(w.x-p.x),-(w.z-p.z)].map(v=>v/(d(w)||1))}}
   if(D<(o.reach||2.0)&&n>next&&!held&&(F.state==='free'||F.state==='slash'&&F.st>.2)){if(o.charge){H.press('l');held=n+o.charge}else{H.press(H.two?(R()<.7?'r':'l'):R()<.75?'r':'l');next=n+(o.slow??.42)+R()*.2}}
   return D>1.5&&!held?[dx,dz]:[0,0]}}
 function fight(o={}){const F=FIGHT,V=VISTA,M=F.him,h=o.dt||1/60;V.hold();F.told={met:1};F.reset(F.spots.again);F.log.length=0;F.hp=100;F.auto=o.auto||bot(o);const r={won:false,wounds:0,most:0,on:0,kills:0,bowled:0,dist:[],hands:0,warned:9,groups:[],seconds:0,lowest:100,idle:0};let T=0,seen=0;const max=o.seconds||150;let i=0,born=null;const starts=[];
  while(T<max&&!F.f.dead&&!F.fallen){F.step(h,0,0,0);T+=h;if(M.mode==='hunt'&&born===null)born=T;for(;seen<F.log.length;seen++){const l=F.log[seen];if(l.k==='hit'&&l.id)r.wounds++;else if(l.k==='thrown')r.kills++;else if(l.k==='bowled')r.bowled++;else if(l.k==='rise')r.groups.push(l);else if(l.k==='lies'||l.k==='gone')r.dist.push(l.metres);else if(l.k==='swipe')starts.push(l)}if(F.log.length>300){F.log.length=0;seen=0}
   const b=M.up.filter(q=>q.state==='swipe'&&q.t<.8).length;r.most=Math.max(r.most,b);r.on=Math.max(r.on,M.live.length);r.lowest=Math.min(r.lowest,F.hp);if(o.each)o.each(F,r,T);if(++i%(o.draw||90)===0)V.frames?.(1)}
  r.won=F.f.dead;r.fell=!!F.fallen;r.hp=F.hp;r.left=M.left;r.seconds=+(T-(born??0)).toFixed(1);r.swipes=starts.length;F.auto=null;return r}
 return{arm,bot,fight,SETS}})();
