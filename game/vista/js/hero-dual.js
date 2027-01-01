// TWO OF THE SAME WEAPON (the owner, 1 Jan 2027): each button has a move for a click and one for holding it down, and there is nothing else to know. Left click, left held, right click, right held: none of them is anything one blade alone can do, both arms strike in every one.
//               left click        left held          right click       right held
//   swords      the cross         the whirl          the rift          the fall
//   daggers     the pins          the flurry         the rip           the wings
//   guns        the draw          the broadside      the brace         the hail
// The left click closes his arms, the right one opens them, so from hand to hand one grows out of the other; but each may come at any time and after any other, nothing is counted and nothing builds up. The same button again is a little slower than the other one, as with all weapons (weapons.js: flow, again).
// Click or held: the strike begins with the press and its first DUAL.holds seconds are a wind-up. Is the button still down by then, he draws on into the big one; let go of sooner, the blow falls. Nothing has to be let go at the right moment: the big one comes by itself. Kept down it comes again and again. A button that was already down for so long when its turn comes begins with the big one at once.
// Both buttons at once are one after the other. Out of a roll he has the attack he always had (hero-moves.js), an answer to a caught blow, the Giant's Bone and the hook's chain have theirs.
// A move is one of hero-chain.js like any other (MOVES there: by, leap, stabs, trail ..), its clip one of tools/vista/hero/moves/dual-keys.mjs. ?combo=0 leaves all of it away.
import * as THREE from 'three';
/* The torches' four (clap, wheel, fan, pound) are gone with the torch as a weapon: their clips lie in combo.json, torches() and burns() below are never asked for. */
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},R=Math.random,pn=()=>R()*2-1,TAU=Math.PI*2;
/* ---- the numbers to try ---- */
export const DUAL={
 holds:.18,// so long down is held, seconds. A quick click is .05 to .12
 of:{sword:{l:['dual_cross','dual_whirl'],r:['dual_rift','dual_fall']},dagger:{l:['dual_pins','dual_flurry'],r:['dual_rip','dual_wings']},gun:{l:['dual_draw','dual_broadside'],r:['dual_brace','dual_hail']}}};
/* as MOVES of hero-chain.js. by: times the harm of one plain blow of the weapon (sword 31 to 42, dagger 14 to 19), last: times that for the last of several. bite, dust: what is seen where it goes in and on the ground (hero-pair.js). walk: how much of his attack walk (fight.js: ATTACK_WALK, a dagger's is his full run) is left until it lands, and after
   falls: two swords come down: how far the ground is torn before him, metres. down: from when to when what he holds lies in the ground; so long he keeps the way he struck (hero-faces.js: locked) */
const steel=(from,to,o={})=>({steel:true,arc:.11,in:.52,out:.06,soft:.86,both:true,from,to,...o}),small=(from,to,o={})=>({steel:true,arc:.08,in:1.5,out:.22,soft:.78,both:true,from,to,...o});
export const MOVES={
 dual_cross:{by:1.7,weight:1.5,stop:.075,walk:[1,1],leap:{least:0,most:1.25,from:.07,to:.25,stand:1.05},thick:.30,trail:steel(.19,.37),shake:.42,bite:.95,dust:.30},
 dual_rift:{by:1.7,weight:1.5,stop:.075,walk:[1,1],leap:{least:0,most:1.25,from:.07,to:.25,stand:1.0},thick:.34,trail:steel(.19,.37),shake:.42,bite:.95,dust:.30},
 dual_whirl:{by:1.2,stabs:[.37,.62,.86],last:1.45,weight:1.8,stop:.055,walk:[.9,.6],leap:{least:0,most:1.7,from:.30,to:.80,stand:1.05},round:true,whirls:true,thick:.36,trail:steel(.34,1.02),shake:.62,bite:1.1,dust:.45},
 dual_fall:{by:3.7,weight:3,stop:.13,walk:[.5,0],leap:{least:0,most:2.4,from:.27,to:.55,stand:1.15},falls:3.1,lifts:.5,thick:.40,trail:steel(.44,.62,{in:.70}),shake:1,bite:1.6,dust:1},
 dual_pins:{by:2.7,weight:1,stop:.05,walk:[1,1],leap:{least:0,most:1.15,from:.04,to:.205,stand:.74},thick:.30,trail:small(.165,.26,{arc:.10}),shake:.26,bite:.70,dust:.16},
 dual_rip:{by:2.7,weight:1,stop:.05,walk:[1,1],leap:{least:0,most:1.1,from:.04,to:.20,stand:.68},thick:.32,trail:small(.165,.30),shake:.26,bite:.70,dust:.16},
 dual_flurry:{by:.90,stabs:[.255,.33,.405,.48,.555,.63,.845],last:3.1,weight:.9,stop:.022,walk:[.5,.9],leap:{least:0,most:1.9,from:.10,to:.86,stand:.72,steps:[[0,0],[.10,0],[.25,.62],[.63,.72],[.75,.72],[.855,1]]},thick:.34,trail:small(.24,.94,{arc:.05}),shake:.50,bite:.55,dust:.12},
 dual_wings:{by:6,weight:2.2,stop:.11,walk:[.3,.9],leap:{least:2.8,most:6.0,from:.25,to:.56,stand:1.0,through:1.1},lane:{wide:1.05,ahead:1.45},lifts:-.42,trail:small(.25,.60,{arc:.13,in:2.4,out:.45,soft:.7}),shake:.75,bite:1,dust:.5},
 /* fan: what becomes of the gun's own (hero-chain.js). twin: both are fired, if the other one is loaded; each costs and does what it does (by) and has to load again */
 dual_draw:{by:1,weight:2,stop:.07,walk:[1,1],fan:{range:.95,full:1.25,wider:8,edge:.35},shake:.7},
 dual_brace:{by:1,weight:2,stop:.07,walk:[1,1],fan:{range:1.35,full:1.5,wider:-15,edge:.6},shake:.7},
 dual_broadside:{by:1,weight:2.8,stop:.12,walk:[.5,0],twin:true,kick:[1.5,.28,.015],fan:{range:1.1,full:1.4,wider:0,edge:.45},shake:1},
 dual_hail:{by:1,weight:2.6,stop:.12,walk:[.8,.9],twin:true,leap:{least:1.6,most:3.0,from:.12,to:.60,stand:.55,past:.67},under:{back:1.2},fan:{range:.72,full:1.4,wider:44,edge:.6},lifts:1.0,shake:1}};
export function dual(F,A,C,json,to){const hero=F.hero,H=A.hands,fx=F.fx,g=fx.g,{throws,treads,ring,play,once,steel,chips,wave,press,passes,opens}=to;
 for(const n in MOVES)C.MOVES[n]={dual:true,...MOVES[n]};
 const same=()=>{if(H.two||hero.giant||F.tow||F.f?.held)return null;const a=C.typeOf(H.arms('l')),b=C.typeOf(H.arms('r'));return a&&a===b&&DUAL.of[a]?a:null},
 held=h=>H[h].down&&H[h].held>=DUAL.holds;
 // which of the four this blow of that hand is, or none
 const takes=(h,s,state)=>{const t=same();return !t||s.pair||s.how==='riposte'||state==='dodge'?null:DUAL.of[t][h][held(h)?1:0]};
 const becomes=(s,n)=>{const M=C.MOVES[n],w=A.kit.weapons[s.weapon];s.damage=[...H.arms(s.hand).damage];s.burn=w.burn||null;C.becomes(s,n);H[s.hand].next=0;s.dual=true;s.held=n===DUAL.of[same()][s.hand][1];s.asks=!s.held;/* what is seen where it goes in */s.heavy={bite:M.bite,burst:M.burst,shake:M.shake,dust:M.dust};return s};
 // is the button of a click that has just begun still down, the big one takes its place. Once a picture, before the hero moves
 const turns=()=>{const s=F.sw;if(F.state!=='slash'||!s?.asks||H.now!==s)return;const h=s.hand;if(H[h].at!==s.press||!H[h].down){if(H[h].at===s.press)s.asks=false;return}if(!held(h)||s.struck.size||s.did_)return;s.asks=false;H.queue=H.queue.filter(q=>q.hand!==h);H.queue.unshift({hand:h,t:H.kit.rhythm.keep,press:s.press,gun:s.gun||null,turn:s.id})};
 /* ---- the blade of the other hand meets them as well: its true place is known once a picture (js/hero-chain.js: lays) */
 const blade=A.blade;A.blade=function(dt){const r=blade.call(this,dt),n=H.now;if(!n?.dual||n.gun||F.state!=='slash'||F.sw!==n||C.MOVES[n.chain].lane)return r;const q=hero.sweep.at(-1)?.[n.hand==='l'?'r':'l'];if(!q)return r;const last=H.last,went=H.went;H.last=n.last2||null;H.went=n.went2||null;try{for(const b of H.swept(F.st,[{base:q.base.toArray(),tip:q.tip.toArray()}],this.targets(),F.face))this.land(b)}finally{n.last2=H.last;n.went2=H.went;H.last=last;H.went=went}return r};
 /* both guns: the one the button is for goes off first and the other with it. Only what is loaded, and only if he can pay for it (scattergun.js: discharge) */
 const strike=F.strike;F.strike=function(){const s=F.sw;if(!s?.dual||!s.gun)return strike.apply(this,arguments);strike.call(this);const o=s.hand==='l'?'r':'l',g2=H[o].thing;if(!C.MOVES[s.chain].twin||!s.fired||!g2||g2===s.gun||g2.readyAt>H.clock)return;const was={hand:s.hand,gun:s.gun};Object.assign(s,{hand:o,gun:g2,fired:false,second:true});try{strike.call(this)}finally{Object.assign(s,was,{fired:true})}};
 /* a gun has gone off in one of the four (its fire and its thunder are its own: scattergun-fx.js). Here is what the second one and his boots add */
 const shots=s=>{const p=F.pos,x=Math.sin(F.turn),z=Math.cos(F.turn),n=s.chain,q=A.gun?.mouth(s.hand)?.p;if(n==='dual_broadside'&&!s.second){ring(26,4.2,2.6,1.3,1.1,F.turn);wave({x:p.x+x*.9,z:p.z+z*.9,y:F.arena.y(p.x+x*.9,p.z+z*.9)??p.y,a:F.turn,r:0,far:3.0,v:22,wide:.12,up:.7});treads(p.x+x*.3,p.z+z*.3,x,z,1.6);fx.cam.shake=Math.max(fx.cam.shake,1);fx.jolt(-x,-z,22);fx.cam.fv+=9;play('thornbury',{g:.95,r:.84,wait:.02})}else if(n!=='dual_broadside'){treads(p.x-x*.25,p.z-z*.25,-x,-z,.8);fx.cam.shake=Math.max(fx.cam.shake,.5)}void q};
 const V=(...a)=>new THREE.Vector3(...a),mid=(a,b)=>a.clone().add(b).multiplyScalar(.5);
 /* ---- what flies, and what is heard. t: seconds in it, c: pictures of a sixtieth, x z: the way he strikes, T: the point of the hand that strikes */
 const DEEP={longsword:.74,torch:.80},stirs=(s,t,c,x,z,T)=>{const M=C.MOVES[s.chain],n=s.chain,p=F.pos,k=json.clips[s.clip];if(s.gun){if(t>.03&&!s.asks&&once(s,'gather'))play('thornheave',{g:s.held?.6:.3,r:1.3});return guns(s,t,c,x,z)}const e=s.sg,o=s.hand==='l'?'r':'l',O=hero.sweep.at(-1)[o],deep=C.typeOf(H.arms(s.hand))==='dagger'?1.12:C.typeOf(H.arms(s.hand))==='torch'?.84:.78,big=s.held;
  /* two blades are two whooshes, a hair apart, loudest as they land. While it may still become the big one it keeps still */const at=(h,key,gain=1)=>{const w=h-t;if(t>h-.16&&!s.asks&&once(s,key)){const peak=Math.max(.03,w-.012);play('swing',{r:1.04*deep,g:.95*gain,peak});play('swing',{r:1.18*deep,g:.70*gain,peak:peak+.018})}};
  if(t>.015&&once(s,'step'))treads(p.x+x*.35-z*e*.12,p.z+z*.35+x*e*.12,x*.6,z*.6,big?.9:.45);
  if(M.stabs){const few=M.stabs.length>4;M.stabs.forEach((h,i)=>at(h,'w'+i,few&&i<M.stabs.length-1?.62:1.05));for(let i=1;i<M.stabs.length;i++)if(t>=M.stabs[i]&&once(s,'again'+i))s.felt_=0/* this one is felt like the first */}else at(s.hit,'w0',big?1.25:1);
  if(big&&t>.05&&once(s,'gathers')){play('thornheave',{g:.55,r:1.25*deep});ring(10,1.5,1.2,1)}
  if(M.whirls){const [a,b]=k.spin,on=ss(a,a+.06,t)*(1-ss(b-.03,b+.06,t));if(t>a&&once(s,'round')){play('thornswing',{g:.60,r:1.45*deep});ring(20,2.8,2.0,1.1)}/* the ground goes round with him, low, and outward */if(on>0)for(let i=0;i<4;i++){const u=R()*TAU,X=Math.sin(u),Z=Math.cos(u),d=.4+.6*R();throws(p.x+X*d,p.z+Z*d,X*2.4+Z*3.0*e,Z*2.4-X*3.0*e,1.8,7*c*on,.22*c*on,.08)}
   if(t>b+.01&&once(s,'stops')){/* his boots stop it */treads(p.x+x*.4+z*e*.2,p.z+z*.4-x*e*.2,x+z*e*.5,z-x*e*.5,1.8);ring(18,3.4,2.2,1.2,1.1,F.turn);fx.jolt(x,z,8);play('thornfree',{g:.5,r:1.2*deep})}}
  /* two swords, side by side, go into the ground: two furrows, and the shock between them */if(M.falls&&t>s.lands-.005&&once(s,'falls')){const X=p.x+x*1.3,Z=p.z+z*1.3,y=F.arena.y(X,Z)??p.y;for(const q of [1,-1]){const X_=X+z*q*.24,Z_=Z-x*q*.24;wave({x:X_,z:Z_,y,a:F.turn+q*.10,r:0,far:M.falls,v:21,wide:.13,up:.85});press(X_,Z_,.34,.95);chips(X_,Z_,x*3+z*q,z*3-x*q,4.6,16)}ring(18,5.0,2.6,1.25,1.0,F.turn,{x:X,z:Z});C.fx?.burst('thud',{at:[X,y,Z],face:F.turn,high:.9,far:1.7,life:.55,k:.55,element:C.elementOf(s)||'Steel'});fx.jolt(0,1,17);fx.cam.shake=Math.max(fx.cam.shake,.85);fx.cam.fv-=7;play('bury',{g:1.0,r:.84});play('thornbury',{g:1.0,r:.88,wait:.012})}
  if(n==='dual_fall'&&t>.96&&once(s,'frees')){play('thornfree',{g:.6,r:1.05});for(const P of [T,O.tip])throws(P.x,P.z,-x*1.8+pn()*.5,-z*1.8+pn()*.5,2.6,10,.6,.1,1.1)}
  /* steel runs over steel where they cross */if(n==='dual_cross'&&t>.262&&once(s,'cross')){const c=mid(T,O.tip);if(fx.pair?.A)fx.pair.tear([c.x-x*.25,c.y+.15,c.z-z*.25],[x*.5,.6,z*.5],{n:20,hot:1.08,speed:7,wide:.55,thick:1.7,life:.20,forks:4,shut:.015});play('thornfree',{g:.35,r:1.5});fx.jolt(x,z,5)}
  if((n==='dual_rift'||n==='dual_rip')&&t>s.hit-.02&&once(s,'opens'))for(const q of [1,-1])treads(p.x+x*.5+z*q*.25,p.z+z*.5-x*q*.25,x*.4+z*q,z*.4-x*q,.9);
  /* the last of the flurry: all of him behind both points */if(n==='dual_flurry'&&t>.845&&once(s,'deep')){treads(p.x+x*.5,p.z+z*.5,x,z,1.7);fx.jolt(x,z,11);fx.cam.fv-=4}
  if(n==='dual_wings'){if(t>s.air[0]&&once(s,'goes_')){play('swing',{r:.80,g:1.3,pick:R()*3|0});play('thornfree',{g:.6,r:1.5});treads(p.x-x*.2,p.z-z*.2,-x,-z,1.9);ring(14,4,2.4,1.2,.6,F.turn+Math.PI);press(p.x,p.z,.42,.95)}
   if(t>s.air[0]-.01&&t<s.lands+.04)passes(s);if(t>=s.hit&&once(s,'ends_')){opens(s);play('swing',{r:1.3,g:.8,pick:R()*3|0})}
   /* a thin wake to either side under his blades */if(t>s.air[0]&&t<s.lands){const w=F.vel[0]*x+F.vel[1]*z,f=1-.5*ss(s.lands-.12,s.lands,t);for(let i=0;i<4;i++){const q=i/4*c/60*w,X=p.x-x*q,Z=p.z-z*q;for(const e of [1,-1])throws(X+z*e*.55,Z-x*e*.55,z*e*1.9+x*w*.18,-x*e*1.9+z*w*.18,2.2*f,3.4*c*f,.30*c*f,.10,1.15)}}}
  if(k.lands&&!M.falls&&t>k.lands&&once(s,'shut')){ring(14,3.6,2.6,1.2);play('thornbury',{g:.55,r:1.3});chips(p.x+x*.5,p.z+z*.5,x*2,z*2,3.4,10)}
  if(M.fire)torches(s,t,c,x,z,T,O.tip)};
 const guns=(s,t,c,x,z)=>{const p=F.pos;/* his heels plough back */if(s.chain==='dual_broadside'&&s.fired&&t>s.hit+.03&&t<s.hit+.28){const k=1-ss(s.hit+.10,s.hit+.28,t);for(const e of [1,-1]){const X=p.x+z*e*.18,Z=p.z-x*e*.18;throws(X,Z,x*3+z*e,z*3-x*e,2.6,8*c*k,.8*c*k,.07,1.2);press(X,Z,.11,.85)}}};
 // the torches: what the ground and the ear have of it
 const torches=(s,t,c,x,z,T,P)=>{const n=s.chain,p=F.pos;if(!s.asks&&t>C.MOVES[n].fire.from&&once(s,'flares'))play('flare',{g:s.held?1.0:.75,r:s.held?.82:1,w:.04});
  if(n==='dual_clap'&&t>.25&&once(s,'claps')){const m=mid(T,P);if(fx.pair?.A){fx.pair.tear([m.x,m.y,m.z],[x*.7,.55,z*.7],{n:70,hot:.95,speed:9,wide:1.0,thick:2.0,life:.40,forks:5,shut:.02});fx.pair.light([m.x,m.y+.1,m.z],[1,.42,.11],26,.12,.03)}for(let i=0;i<60;i++){const v=1.5+R()*5;g.bit(m.x+pn()*.06,m.y+pn()*.06,m.z+pn()*.06,x*v*.7+pn()*v*.5,.4+R()*3.4,z*v*.7+pn()*v*.5,.25+R()*.5,.0036+R()*.006,1,1)}play('bury',{g:.55,r:1.2});fx.jolt(x,z,8)}
  if(n==='dual_pound'&&t>.462&&once(s,'pounds')){for(const q of [T,P]){const y=F.arena.y(q.x,q.z)??p.y;press(q.x,q.z,.34,.95);chips(q.x,q.z,x*2.4,z*2.4,4.4,16,.5);if(fx.pair?.A)fx.pair.tear([q.x,y+.12,q.z],[x*.6,.8,z*.6],{n:60,hot:1.0,speed:10,wide:1.0,thick:2.2,life:.45,forks:5,shut:.02})}const X=p.x+x*1.1,Z=p.z+z*1.1;ring(22,5,2.8,1.25,1.1,F.turn,{x:X,z:Z});fx.jolt(0,1,16);fx.cam.shake=Math.max(fx.cam.shake,.8);fx.cam.fv-=6;play('bury',{g:.95,r:.86});play('thornbury',{g:.9,r:.92,wait:.01});play('flare',{g:1.1,r:.66})}};
 /* ---- their fire is gas (js/chain-gas.js), fed along the way of both burning heads. B: the box, q: how much of it, dt: seconds since the last picture */
 const burns=(s,B,q,dt,x,z)=>{const n=s.chain,t=F.st,p=F.pos,W=hero.sweep.at(-1),lx=z,lz=-x,off=(o,a,b,c)=>[o.x+x*a+lx*c,o.y+b,o.z+z*a+lz*c],go=(a,b,c)=>[x*a+lx*c,b,z*a+lz*c],L=B.L||={};
  const heads=['l','r'].map(h=>{const T=W[h].tip.clone(),P=L[h]||T.clone(),v=T.clone().sub(P).divideScalar(Math.max(dt,.004));if(v.length()>16)v.setLength(16);L[h]=T;return{T,P,v}}),wide=n==='dual_wheel'?.23:n==='dual_fan'?.19:.15;
  for(const {T,P,v} of heads){/* between two pictures it went round him, not straight */const c=V(p.x,(P.y+T.y)/2,p.z),m=mid(P,T),a=Math.hypot(P.x-p.x,P.z-p.z),b=Math.hypot(m.x-p.x,m.z-p.z)||1;if(n==='dual_wheel')m.set(c.x+(m.x-c.x)*a/b,m.y,c.z+(m.z-c.z)*a/b);const w=[v.x*.34,v.y*.35+.9,v.z*.34];B.feed(P.toArray(),m.toArray(),{r:wide*.85,r2:wide,v:w,k:q});B.feed(m.toArray(),T.toArray(),{r:wide,r2:wide,v:w,k:q})}
  const m=mid(heads[0].T,heads[1].T);
  if(n==='dual_clap'){const u=ss(.235,.25,t)*(1-ss(.33,.40,t));if(u>0){const o=B.O||={x:m.x,y:m.y,z:m.z};for(const [c,h,w] of [[0,.1,1],[.5,.2,.8],[-.5,.2,.8],[0,.75,.7]])B.feed(off(o,0,0,c*.1),off(o,.45,h*.6,c*.5),{r:.17,r2:.24,v:go(9*w,h*8+.6,c*9),k:u})}}
  else if(n==='dual_pound'){const u=ss(.45,.47,t)*(1-ss(.60,.69,t));if(u>0){const o=B.O||={x:m.x,y:B.o[1]+.14,z:m.z};for(let i=0;i<7;i++){const c=(i-3)/3,f=Math.cos(c*.8),l=.78+.3*((i*7919)%5)/5;B.feed(off(o,.05,0,c*.35),off(o,.55*f,.10,c*.85),{r:.22,r2:.30,v:go(13.5*f*l,1.6+(i%2)*3.8,c*8),k:u})}}}};
 const clear=()=>{};
 return{DUAL,MOVES,same,takes,becomes,turns,stirs,burns,shots,clear}}
