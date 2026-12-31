// FATE, the trait (its numbers: chaos-weapon.js, FATE). Every blow of a Fate weapon rolls once for everybody it meets. If it falls: whoever is no boss is executed, whatever health he has left; a boss takes a heavier blow instead. A special of hand into hand rolls with the element at work in it (hero-chain.js: elementOf).
//   A.fate=fates(A)     made in weapons-fight.js, laid round A.land. A.fate.chance: to try another one (tests: 1). A.fate.tell: {rolled, executed, struck}
// THE EXECUTION is no hard blow: he does not fly. A thread stands in him (fate-fx.js: sever), he is held as he was, a hand's breadth off his heels, for HOLDS seconds, and then it is cut and he ends on the spot. Of several at once each has his own moment.
// He is held by what every enemy already knows (fight-foe.js: ices, melts; that is no ice, frost-bind.js draws that) and ends by his own death. The Frozen Dead: their own bones let go all at once (bone-hits.js: kill with falls), nothing of them is changed.
import {FATE,TRAITS} from './chaos-weapon.js';import {ordinary} from './frost-bind.js';import {TICK} from './thrown.js';
export const HOLDS=.24,APART=.07;
const LIFT=.13,R=Math.random,pn=()=>R()*2-1,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export function fates(A){const F=A.F,held=new Map(),T={chance:null,rolled:0,executed:0,struck:0,held};A.bring('fatesnap',3,'fight/weapon/fatesnap','wav',0);
 const him=()=>F.him,fx=()=>A.gun?.fire?.('Fate')||null,mortal=g=>ordinary(g)&&g.max>0&&!g.planted,
 fated=s=>!!s&&TRAITS[s.chain&&F.combo?.chain?F.combo.chain.elementOf(s):A.kit.weapons[s.weapon]?.infusion]===FATE;
 const lamp=(p,k,out)=>F.fx.pair?.A&&F.fx.pair.light(p,fx()?.light||[1,1,1],k,out,.03);
 const land=A.land;A.land=function(b){if(held.has(b.target))return;const g=this.find(b.target);if(!g||!fated(b.strike)||g.planted||g.hp<=0)return land.call(this,b);T.rolled++;if(!(R()<(T.chance??FATE.chance)))return land.call(this,b);
  if(!mortal(g)){T.struck++;b.dmg=Math.round(b.dmg*(1+FATE.boss));b.fate='struck';F.note('fate',{id:b.target,boss:true,dmg:b.dmg});land.call(this,b);const [x,y,z]=b.p,low=F.arena.y(x,z)??g.y,h=Math.max(.6,y-low);fx()?.sever({x,y:low,z,h,cut:.17,whole:false,at:1});later.push({t:.17,fn:()=>{fx()?.dust({x,y:y-.4,z,h:.8},.35);snap([x,z],.8,1.12);lamp([x,y,z],16,.14)}});return}
  T.executed++;b.fate='executed';F.note('fate',{id:b.target,boss:false,hp:g.hp});
  /* the blow is told and heard like any other; what it does to him is ours */const find=this.find,doomed=Object.create(g,{hurt:{value:q=>holds(g,q)}});this.find=n=>n===b.target?doomed:find.call(this,n);try{land.call(this,b)}finally{if(Object.hasOwn(this,'find')&&find!==this.find)find===Object.getPrototypeOf(this).find?delete this.find:this.find=find}};
 let later=[];const snap=(at,g=1,r=1)=>F.snd.play('fatesnap',{at,g:1.15*g,r,w:.10,far:12,vary:.05});
 const holds=(g,b)=>{const M=him(),q=M.who?.(b.target),e={id:b.target,q,b,g,t:0,n:[...held.values()].filter(e=>!e.cut).length};e.until=HOLDS+APART*e.n;held.set(e.id,e);
  /* in the ice, or on a chain: he is held already, and dies of it as he stands */if(!q||q.iced||q.tow||q.b?.rag){e.until=0;e.plain=!!q?.iced;return ends(e)}
  M.ices(e.id);e.y=q.y;e.thread=fx()?.sever({x:q.x,y:q.y,z:q.z,...(M.bones?{h:(g.h||1.7)+LIFT}:{h:(g.h||1)*.6,at:.85}),cut:e.until})};
 const ends=e=>{if(e.cut)return;e.cut=true;const M=him(),{q,g,b,id}=e,F_=F,p=[q?.x??g.x,q?.y??g.y,q?.z??g.z],h=g.h||1.6;if(!e.plain&&q?.iced)M.melts(id);
  if(!e.thread)fx()?.sever({x:p[0],y:p[1],z:p[2],h,cut:0});
  /* bones: every joint gives in the same moment, the upper half slips a hand's breadth along the cut, and all of it drops where it stood */
  if(M.bones&&M.apart&&q&&!q.iced){q.hp=0;q.struck=[p[0],p[1]+h*.6,p[2]];M.note?.('executed',{id});M.say?.('breaks',q,{v:4});const a=q.face+Math.PI/2,way=[Math.sin(a),Math.cos(a)];M.bones=()=>{};let B=null;try{B=M.kill(q,{v:[0,-2.4,0],spin:[0,0,0],speed:.4,way,falls:true})}finally{delete M.bones}
   if(B){for(const d of B.due||[]){d[0]=.012+R()*.045;d[2]=d[2].map(v=>v*.5)}const at=p[1]+h*.60;for(let i=0;i<B.n;i++)if(B.x[i*3+1]>at){B.o[i*3]-=way[0]*1.3*TICK;B.o[i*3+2]-=way[1]*1.3*TICK}}}
  else{const l=Math.hypot(b.way?.[0]||0,b.way?.[1]||0)||1;g.hurt({...b,dmg:Math.max(b.dmg,Math.ceil(g.hp)),weight:.4,push:{share:1,metres:0,kind:'none',kills:true,way:[(b.way?.[0]||0)/l,(b.way?.[1]||1)/l]}})}
  fx()?.dust({x:p[0],y:p[1],z:p[2],h});for(let i=0;i<7;i++)F_.fx.g.puff(p[0]+pn()*.14,p[1]+(.2+R()*.8)*h,p[2]+pn()*.14,pn()*.45,.10+R()*.25,pn()*.45,.40+R()*.45,.12+R()*.14,.30,.55);
  lamp([p[0],p[1]+h*.75,p[2]],44,.24);snap([p[0],p[2]],1,.94+R()*.12);const c=F_.fx.cam;if(c)c.shake=Math.max(c.shake,.22)};
 // blown over by another, struck by a relic: whoever is held dies by the thread all the same
 let known=null;const lays=()=>{const M=him();if(!M||M===known||typeof M.kill!=='function')return;known=M;const kill=M.kill;M.kill=function(q,...a){const e=held.get(q?.id);if(e&&!e.cut){ends(e);return}return kill.call(this,q,...a)}};
 const st=F.step;F.step=(raw,...a)=>{lays();st.call(F,raw,...a);if(!(raw>0)||F.paused)return;for(const o of later)if((o.t-=raw)<=0)o.fn();later=later.filter(o=>o.t>0);
  for(const e of [...held.values()]){if(e.cut){held.delete(e.id);continue}e.t+=raw;const q=e.q;if(q.lives===false||q.dead){held.delete(e.id);e.thread?.clear();continue}if(e.t>=e.until){ends(e);continue}
   /* drawn up off his heels, and stiff */if(him().bones&&q.b?.place){const u=cl(e.t/.09);q.b.place(q.x,q.y+LIFT*u*(2-u),q.z,q.face);q.b.step(0)}}};
 const rs=F.reset.bind(F);F.reset=s=>{held.clear();later=[];rs(s)};
 return T}
