// FATE, the trait (its numbers: chaos-weapon.js, FATE). Every blow of a Fate weapon rolls once for everybody it meets. If it falls: whoever is no boss is executed, whatever health he has left; a boss takes a heavier blow instead. A special of hand into hand rolls with the element at work in it (hero-chain.js: elementOf).
//   A.fate=fates(A)     made in weapons-fight.js, laid round A.land. A.fate.chance: to try another one (tests: 1). A.fate.tell: {rolled, executed, struck}
// THE EXECUTION is no hard blow: he does not fly and does not fall to pieces, he VANISHES. The blow stops him where he stands, pale fire closes on him (fate-fx.js: vanish) and eats him from his edges inward (gpu/material.js: burnt); TAKES seconds after the blow there is nothing left of him, no body, no bone and no mark, only the last of the flame, a breath of smoke and a few embers. Of several at once each goes APART seconds after the one before.
// He is held by what every enemy already knows (fight-foe.js: ices, melts; that is no ice, frost-bind.js draws that) and ends by his own death, whose pieces, dust and noise are kept back (goes).
import * as THREE from 'three';import {FATE,TRAITS} from './chaos-weapon.js';import {ordinary} from './frost-bind.js';import {BONES} from './skeleton-rig.js';
export const TAKES=.50,APART=.045;
const R=Math.random,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),none=()=>{};
export function fates(A){const F=A.F,held=new Map(),T={chance:null,rolled:0,executed:0,struck:0,held};A.bring('fatetakes',3,'fight/weapon/fatetakes','wav',0);
 const him=()=>F.him,fx=()=>A.gun?.fire?.('Fate')||null,mortal=g=>ordinary(g)&&g.max>0&&!g.planted,
 fated=s=>!!s&&TRAITS[s.chain&&F.combo?.chain?F.combo.chain.elementOf(s):A.kit.weapons[s.weapon]?.infusion]===FATE;
 const lamp=(p,k,out)=>F.fx.pair?.A&&F.fx.pair.light(p,fx()?.light||[1,1,1],k,out,.03),sigh=(at,g=1,r=1)=>F.snd.play('fatetakes',{at,g,r,w:.10,far:12,vary:.05});
 const land=A.land;A.land=function(b){if(held.has(b.target))return;const g=this.find(b.target);if(!g||!fated(b.strike)||g.planted||g.hp<=0)return land.call(this,b);T.rolled++;if(!(R()<(T.chance??FATE.chance)))return land.call(this,b);
  if(!mortal(g)){T.struck++;b.dmg=Math.round(b.dmg*(1+FATE.boss));b.fate='struck';F.note('fate',{id:b.target,boss:true,dmg:b.dmg});land.call(this,b);/* the same fire, where he was struck and nowhere else */const [x,y,z]=b.p;fx()?.flare({x,y,z});lamp([x,y,z],70,.20);sigh([x,z],.8,1.35);F.stop=Math.max(F.stop,.055);const c=F.fx.cam;if(c)c.shake=Math.max(c.shake,.30);return}
  T.executed++;b.fate='executed';F.note('fate',{id:b.target,boss:false,hp:g.hp});
  /* the blow is told and heard like any other; what it does to him is ours */const find=this.find,doomed=Object.create(g,{hurt:{value:q=>holds(g,q)}});this.find=n=>n===b.target?doomed:find.call(this,n);try{land.call(this,b)}finally{if(Object.hasOwn(this,'find')&&find!==this.find)find===Object.getPrototypeOf(this).find?delete this.find:this.find=find}};
 // it strikes him in the chest and he does not come out of it: thrown back a little, his head too, his arms coming up. Laid over whatever his clip does, k: how much of it
 const reels=(b,k,s)=>{const o=n=>b.J[BONES.indexOf(n)],G=new THREE.Quaternion(),q=new THREE.Quaternion(),E=new THREE.Euler(),bows=(n,x,y,z)=>{const j=o(n);if(!j)return;G.identity();for(let a=j.parent;a&&a!==b.root;a=a.parent)G.premultiply(a.quaternion);q.setFromEuler(E.set(x*k,y*k,z*k,'YXZ'));j.quaternion.premultiply(G).premultiply(q).premultiply(G.invert())};
  bows('Spine',-.10,.06*s,0);bows('Spine1',-.13,.08*s,.04*s);bows('Spine2',-.13,.08*s,.04*s);bows('Neck',-.14,0,.08*s);bows('Head',-.26,.14*s,.12*s);for(const [n,i] of [['Left',1],['Right',-1]]){bows(n+'Arm',-.25-.15*s*i,0,i*(.55+.15*s*i));bows(n+'ForeArm',-.35,0,-i*.20)}};
 // how much of him is eaten, u: 0..1. The dead: every bone has its own number, hands, feet and skull first; it goes to the card in the one row of its place that is always nought. A wheel: from its rim to its hub
 const eats=(e,u)=>{const b=e.q?.b;if(!b||!fx())return;if(b.M&&b.J){if(!e.far){const m=b.M[BONES.indexOf('Spine1')].elements,d=b.M.map(o=>Math.hypot(o.elements[12]-m[12],o.elements[13]-m[13],o.elements[14]-m[14])),most=Math.max(...d);e.far=d.map(v=>v/most)}b.M.forEach((o,i)=>{o.elements[3]=Math.max(0,u*1.6-(1-e.far[i])*.6)})}
  else for(const n in b.skins||{})for(const m of b.skins[n])m.uniforms?.uBurn?.value.set(e.at[0],e.at[1]+e.h*.5,e.at[2],u);/* and what is half eaten throws no shadow any more (gpu/shadows.js) */for(const m of b.meshes||[])m.userData.eaten=u>.4};
 const holds=(g,b)=>{const M=him(),q=M.who?.(b.target),n=[...held.values()].filter(e=>!e.cut).length,e={id:b.target,q,b,g,t:-APART*n,at:[q?.x??g.x,q?.y??g.y,q?.z??g.z],h:g.h||1.6};held.set(e.id,e);
  /* in the ice, or on a chain: he is held already, and it takes him as he is */if(!q||q.iced||q.tow||q.b?.rag){e.plain=!!q?.iced;burns(e);return goes(e)}
  M.ices(e.id);if(M.bones&&q.b?.J){const s=R()<.5?1:-1;q.b.bend=b=>reels(b,e.k||0,s)}if(!n)F.stop=Math.max(F.stop,.045)};
 const burns=e=>{if(e.fire!==undefined)return;const [x,y,z]=e.at,bones=!!him().bones;e.fire=fx()?.vanish({x,y,z,h:bones?e.h:Math.max(e.h,1.05),r:bones?.42:.62,takes:TAKES})||null;lamp([x,y+e.h*.6,z],60,.42);sigh([x,z],1.1,.94+R()*.12)};
 // nothing is left of him. His own fight counts him dead, and of all it does then only that
 const goes=e=>{if(e.cut)return;e.cut=true;const M=him(),{q,g,b,id}=e;if(e.plain||!q||!M.kill){const l=Math.hypot(b.way?.[0]||0,b.way?.[1]||0)||1;g.hurt({...b,dmg:Math.max(b.dmg,Math.ceil(g.hp)),weight:.4,push:{share:1,metres:0,kind:'none',kills:true,way:[(b.way?.[0]||0)/l,(b.way?.[1]||1)/l]}});return}
  const own={},mute=(o,k,f)=>{if(!o||typeof o[k]!=='function')return;const had=Object.hasOwn(o,k),was=o[k];o[k]=f(was);(own.L??=[]).push(()=>{if(had)o[k]=was;else delete o[k]})},c=F.fx.cam,was=[F.stop,c?.shake,c?.fv];
  if(M.bones){/* the frozen dead */q.iced=true;q.hp=0;mute(M,'crumbles',()=>q=>{q.state='breaks';q.broke={v:[0,0,0],at:[...e.at],t:-9,hold:0,hard:.45,n:9};q.done=true;M.note?.('gone',{id:q.id,metres:0,fate:true})});mute(M,'say',say=>function(n,...a){if(n!=='breaks')say.call(this,n,...a)});try{M.kill(q,{v:[0,0,0],spin:[0,0,0],speed:0,way:[0,1]})}finally{own.L.forEach(f=>f())}}
  else{/* the small wheels */M.melts(id);q.broke={v:[0,0,0],at:[...e.at],t:0,hold:0,hard:.6};for(const k of ['splinters','jolt','spark'])mute(M,k,()=>none);mute(M.world?.weather,'burst',()=>none);mute(M,'say',say=>function(n,...a){if(n!=='broken')say.call(this,n,...a)});try{M.kill(q,b.way?.[0]||0,b.way?.[1]||1,.4)}finally{own.L.forEach(f=>f())}q.gone=1;q.b.root.visible=false;eats(e,0)}
  if(!M.f?.dead)F.stop=was[0];if(c){c.shake=was[1];c.fv=was[2]}};
 // blown over by another, struck by a relic: whoever is held goes this way all the same
 let known=null;const lays=()=>{const M=him();if(!M||M===known||typeof M.kill!=='function')return;known=M;const kill=M.kill;M.kill=function(q,...a){const e=held.get(q?.id);if(e&&!e.cut){burns(e);goes(e);return}return kill.call(this,q,...a)}};
 const lets=e=>{e.fire?.end();if(e.q?.b)eats(e,0)};
 const st=F.step;F.step=(raw,...a)=>{lays();st.call(F,raw,...a);if(!(raw>0)||F.paused)return;
  for(const e of [...held.values()]){if(e.cut){held.delete(e.id);continue}e.t+=raw;const q=e.q;if(q.lives===false||q.dead){held.delete(e.id);lets(e);continue}if(e.t<0)continue;burns(e);if(e.t>=TAKES){goes(e);continue}
   if(him().bones&&q.b?.place){const u=cl(e.t/.13);e.k=u*(2-u);q.b.place(q.x,q.y,q.z,q.face);q.b.step(0)}eats(e,cl(e.t/TAKES))}};
 const rs=F.reset.bind(F);F.reset=s=>{for(const e of held.values())lets(e);held.clear();rs(s)};
 return T}
