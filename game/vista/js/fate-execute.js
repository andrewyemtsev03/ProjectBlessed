// FATE, the trait (its numbers: chaos-weapon.js, FATE). Every blow of a Fate weapon rolls once for everybody it meets. If it falls: whoever is no boss is executed, whatever health he has left; a boss takes a heavier blow instead. A special of hand into hand rolls with the element at work in it (hero-chain.js: elementOf).
//   A.fate=fates(A)     made in weapons-fight.js, laid round A.land. A.fate.chance: to try another one (tests: 1). A.fate.tell: {rolled, executed, struck}
// THE EXECUTION is no hard blow: he does not fly. A thread comes down into him (fate-fx.js: sever) and draws him up, a hand's breadth off the ground, strung like a puppet (hangs). Everything stands still and the fight's own sounds drop away (STILL, fight-snd.js: quieted); then the thread is cut, HOLDS seconds after the blow, and he falls as he is, whole, and comes apart as he meets the ground. Of several at once each has his own cut, APART seconds after the one before.
// He is held by what every enemy already knows (fight-foe.js: ices, melts; that is no ice, frost-bind.js draws that) and ends by his own death. The Frozen Dead: their own bones let go all at once (bone-hits.js: kill with falls), nothing of them is changed.
import * as THREE from 'three';import {FATE,TRAITS} from './chaos-weapon.js';import {ordinary} from './frost-bind.js';import {BONES} from './skeleton-rig.js';
export const HOLDS=.36,APART=.09,STILL=.09;
const LIFT=.17,R=Math.random,pn=()=>R()*2-1,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export function fates(A){const F=A.F,held=new Map(),T={chance:null,rolled:0,executed:0,struck:0,held};A.bring('fatesnap',3,'fight/weapon/fatesnap','wav',0);
 const him=()=>F.him,fx=()=>A.gun?.fire?.('Fate')||null,mortal=g=>ordinary(g)&&g.max>0&&!g.planted,
 fated=s=>!!s&&TRAITS[s.chain&&F.combo?.chain?F.combo.chain.elementOf(s):A.kit.weapons[s.weapon]?.infusion]===FATE;
 const lamp=(p,k,out)=>F.fx.pair?.A&&F.fx.pair.light(p,fx()?.light||[1,1,1],k,out,.03);
 const land=A.land;A.land=function(b){if(held.has(b.target))return;const g=this.find(b.target);if(!g||!fated(b.strike)||g.planted||g.hp<=0)return land.call(this,b);T.rolled++;if(!(R()<(T.chance??FATE.chance)))return land.call(this,b);
  if(!mortal(g)){T.struck++;b.dmg=Math.round(b.dmg*(1+FATE.boss));b.fate='struck';F.note('fate',{id:b.target,boss:true,dmg:b.dmg});land.call(this,b);const [x,y,z]=b.p,low=F.arena.y(x,z)??g.y,h=Math.max(.6,y-low);fx()?.sever({x,y:low,z,h,cut:.17,whole:false,at:1});/* two cuts across each other, the second lower and harder */for(const [t,k] of [[.17,.7],[.245,1]])later.push({t,fn:()=>{F.stop=Math.max(F.stop,.045*k);fx()?.dust({x,y:y-.4,z,h:.8},.45*k);snap([x,z],.6+.5*k,k<1?1.12:.80);lamp([x,y,z],64*k,.20);const c=F.fx.cam;if(c)c.shake=Math.max(c.shake,.30*k)}});return}
  T.executed++;b.fate='executed';F.note('fate',{id:b.target,boss:false,hp:g.hp});
  /* the blow is told and heard like any other; what it does to him is ours */const find=this.find,doomed=Object.create(g,{hurt:{value:q=>holds(g,q)}});this.find=n=>n===b.target?doomed:find.call(this,n);try{land.call(this,b)}finally{if(Object.hasOwn(this,'find')&&find!==this.find)find===Object.getPrototypeOf(this).find?delete this.find:this.find=find}};
 let later=[];const snap=(at,g=1,r=1)=>F.snd.play('fatesnap',{at,g:1.15*g,r,w:.10,far:12,vary:.05});
 // as a puppet hangs: chest and head drawn up and back, his arms out from his sides, his feet hanging. Laid over whatever his clip does, k: how much of it
 const hangs=(b,k,s)=>{const o=n=>b.J[BONES.indexOf(n)],G=new THREE.Quaternion(),q=new THREE.Quaternion(),E=new THREE.Euler(),bows=(n,x,y,z)=>{const j=o(n);if(!j)return;G.identity();for(let a=j.parent;a&&a!==b.root;a=a.parent)G.premultiply(a.quaternion);q.setFromEuler(E.set(x*k,y*k,z*k,'YXZ'));j.quaternion.premultiply(G).premultiply(q).premultiply(G.invert())};
  bows('Spine',-.12,0,0);bows('Spine1',-.14,0,.05*s);bows('Spine2',-.14,0,.05*s);bows('Neck',-.16,0,.10*s);bows('Head',-.24,.12*s,.16*s);for(const [n,i] of [['Left',1],['Right',-1]]){bows(n+'Arm',.12,0,i*(.80+.14*s*i));bows(n+'ForeArm',-.45,0,-i*.30);bows(n+'UpLeg',i*s>0?-.16:.04,0,i*.03);bows(n+'Leg',i*s>0?.42:.14,0,0);bows(n+'Foot',.62,0,0)}};
 const holds=(g,b)=>{const M=him(),q=M.who?.(b.target),e={id:b.target,q,b,g,t:0,n:[...held.values()].filter(e=>!e.cut).length};e.until=HOLDS+APART*e.n;held.set(e.id,e);
  /* in the ice, or on a chain: he is held already, and dies of it as he stands */if(!q||q.iced||q.tow||q.b?.rag){e.until=0;e.plain=!!q?.iced;return ends(e)}
  M.ices(e.id);e.y=q.y;if(M.bones&&q.b?.J){const s=R()<.5?1:-1;q.b.bend=b=>hangs(b,e.k||0,s)}e.thread=fx()?.sever({x:q.x,y:q.y,z:q.z,...(M.bones?{h:(g.h||1.7)+LIFT}:{h:(g.h||1)*.6,at:.85}),cut:e.until})};
 const ends=e=>{if(e.cut)return;e.cut=cutting=true;const M=him(),{q,g,b,id}=e,F_=F,p=[q?.x??g.x,q?.y??g.y,q?.z??g.z],h=g.h||1.6;if(!e.plain&&q?.iced)M.melts(id);
  if(!e.thread)fx()?.sever({x:p[0],y:p[1],z:p[2],h,cut:0});
  /* bones: nothing holds him up any more. He drops as he hung, whole, knees and all; his skull goes first, and as he meets the ground the rest of him lets go */
  if(M.bones&&M.apart&&q&&!q.iced){q.hp=0;q.struck=[p[0],p[1]+h*.6,p[2]];M.note?.('executed',{id});M.say?.('breaks',q,{v:4});const a=q.face+Math.PI/2,way=[Math.sin(a),Math.cos(a)];M.bones=()=>{};let B=null;try{B=M.kill(q,{v:[0,-2.8,0],spin:[0,0,0],speed:.4,way,falls:true})}finally{delete M.bones}
   if(B){for(const d of B.due||[]){d[0]=d[1]===1?.13:.17+R()*.12;d[2]=d[2].map(v=>v*.6)}B.due?.sort((a,b)=>a[0]-b[0])}}
  else{const l=Math.hypot(b.way?.[0]||0,b.way?.[1]||0)||1;g.hurt({...b,dmg:Math.max(b.dmg,Math.ceil(g.hp)),weight:.4,push:{share:1,metres:0,kind:'none',kills:true,way:[(b.way?.[0]||0)/l,(b.way?.[1]||1)/l]}})}
  fx()?.dust({x:p[0],y:p[1],z:p[2],h});for(let i=0;i<7;i++)F_.fx.g.puff(p[0]+pn()*.14,p[1]+(.2+R()*.8)*h,p[2]+pn()*.14,pn()*.45,.10+R()*.25,pn()*.45,.40+R()*.45,.12+R()*.14,.30,.55);
  lamp([p[0],p[1]+h+.25,p[2]],95,.22);snap([p[0],p[2]],1.15,.94+R()*.12);F.stop=Math.max(F.stop,e.n?.017:.034);const c=F_.fx.cam;if(c)c.shake=Math.max(c.shake,.26)};
 // blown over by another, struck by a relic: whoever is held dies by the thread all the same
 let known=null,still=false,cutting=false;const lays=()=>{const M=him();if(!M||M===known||typeof M.kill!=='function')return;known=M;const kill=M.kill;M.kill=function(q,...a){const e=held.get(q?.id);if(e&&!e.cut){ends(e);return}return kill.call(this,q,...a)}};
 const st=F.step;F.step=(raw,...a)=>{lays();st.call(F,raw,...a);if(!(raw>0)||F.paused)return;for(const o of later)if((o.t-=raw)<=0)o.fn();later=later.filter(o=>o.t>0);
  /* a beat of stillness before the first cut, one for all of them; and back comes the sound, just before it */let least=9,most=0;for(const e of held.values())if(!e.cut&&!e.plain){least=Math.min(least,e.until-e.t);most=Math.max(most,e.t)}if(least<9&&!still&&most>=HOLDS-STILL-.05){still=true;F.stop=Math.max(F.stop,STILL)}if(!held.size)still=false;F.snd.quieted=least<9&&!cutting&&most>.09&&least>.035?.10:1;if(!held.size)cutting=false;
  for(const e of [...held.values()]){if(e.cut){held.delete(e.id);continue}e.t+=raw;const q=e.q;if(q.lives===false||q.dead){held.delete(e.id);e.thread?.clear();continue}if(e.t>=e.until){ends(e);continue}
   /* drawn up off his heels, and stiff */if(him().bones&&q.b?.place){const t=Math.max(0,e.t-.045),u=cl(t/.10);/* with a jerk */e.k=u*(2-u)+.22*Math.exp(-t*20)*Math.sin(t*44);q.b.place(q.x,q.y+LIFT*e.k,q.z,q.face);q.b.step(0)}}};
 const rs=F.reset.bind(F);F.reset=s=>{held.clear();later=[];still=cutting=false;F.snd.quieted=1;rs(s)};
 return T}
