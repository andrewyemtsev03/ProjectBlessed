// The weapons in the real fights. fight.html and gpu-fight.html load this file, and it loads the fight (fight.js); the rules of the weapons are weapons.js, weapons.json and weapons-fight.js, whose arm() is all that is asked here.
// What is in this file: with what he begins, what lies about in each place, the keys Q and E, the two hands on the glass, and that a stroke asks for a list of enemies. No renderer in here.
// Left click is his left hand, right click his right. Q takes up with the left, E with the right; with something in that hand already the two change places, and held down the key lays it down. What needs both hands takes both, whichever key asked for it.
// What he has when he falls he has when he comes back, and what he laid down lies where he laid it.
import {before} from './fight.js';import {stage} from './fight-cast.js';import {arm} from './weapons-fight.js';import {skills} from './weapons-skills.js';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),R=Math.random,pn=()=>R()*2-1;
export const HOLDS={l:'torch',r:'longsword'};
// where things lie, [x, z, which way they point]. small: the daggers, big: what takes both hands. A place may say it itself (place.arms, the same shape); one that says nothing gets them beside the spot where he comes back
export const LIE={shrine:{small:[[8.55,4.6,.4],[8.95,5.3,1.1]],big:[[10.1,6.2,1.72]]},choir:{small:[[2.45,16.9,1.45],[2.75,17.35,1.75]],big:[[.2,14.6,1.6]]}};
const lie=F=>{const p=stage.place;if(p.arms)return p.arms;const q=new URLSearchParams(location.search).get('place'),own=stage.listed?.place,t=own?/choir/.test(own)?LIE.choir:null:q==='shrine'?LIE.shrine:null,all=t&&[...t.small,...t.big];if(all?.every(([x,z])=>F.arena.on(x,z,.1)))return t;
 /* a ring of spots round him, the nearest that are good stone */const [x,z,f]=F.spots.again,L=[];for(let r=1.6;r<4&&L.length<3;r+=.4)for(let i=0;i<12&&L.length<3;i++){const a=f+(i%2?1:-1)*(.9+(i>>1)*.35),X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;if(F.arena.on(X,Z,.3)&&L.every(q=>Math.hypot(q[0]-X,q[1]-Z)>.7))L.push([X,Z,a+1.2])}return{small:L.slice(0,2),big:L.slice(2)}};

const CSS=`#hands{position:absolute;left:50%;bottom:30px;transform:translateX(-50%);display:flex;gap:18px;align-items:flex-end;transition:opacity 1.2s}#hands .slot{width:190px;font-size:21px;font-weight:500;line-height:1.15;color:#d8ccb0;transition:color .2s;position:relative;padding-bottom:6px;white-space:nowrap}#hands .l{text-align:right}#hands .slot.none{color:#7f7665}#hands .slot.no{color:#c2553f}#hands .slot.go{color:#fff3d2;transition:none}
#hands .slot i{position:absolute;bottom:0;left:0;right:0;height:2px;background:#c98f3c;transform:scaleX(0);transform-origin:left}#hands .l i{transform-origin:right}
#hands .mouse{width:20px;height:29px;border:1.5px solid #7d6c50;border-radius:10px;position:relative;margin-bottom:6px;background:#0b0a09a0;overflow:hidden;box-shadow:0 0 0 1px #000}#hands u{position:absolute;top:0;width:50%;height:12px;background:#3a3329;transition:background .18s}#hands u.a{left:0;border-right:1px solid #000}#hands u.b{right:0}#hands u.go{background:#c98f3c;transition:none}
#fight .tag{position:absolute;left:0;top:0;opacity:0;transition:opacity .18s;text-align:center;white-space:nowrap;padding:5px 14px 6px;background:radial-gradient(ellipse at center,#060504e0,#06050490 60%,#06050400 100%)}#fight .tag.on{opacity:1}#fight .tag.on.far{opacity:.62}#fight .tag.far b{font-size:17px}#fight .tag b{display:block;font-weight:500;font-size:20px;line-height:1.1;color:#e6d8b6}#fight .tag span{font-size:15px;color:#a89c82}#fight kbd{font:500 15px Grenze,Georgia,serif;color:#f0dfb4;border:1px solid #7d6c50;border-radius:2px;padding:0 6px;margin:0 5px 0 0;background:#14110ccc}#fight .tag kbd+em{margin-right:10px}#fight .tag em{font-style:normal}
/* two lines of words end above his hands */#fight #say{top:72%}
.bare #hands,.bare #fight .tag{display:none}`;

class Wielding{
 constructor(F,A){this.F=F;this.A=A;this.down={l:0,r:0};this.tags=new Map();this.glass();this.keys();this.sound();this.meets();
  const st=F.step;F.step=(raw,...a)=>{st.call(F,raw,...a);if(raw>0&&!F.paused)this.after(raw)};A.on((k,d)=>{if(k==='swing')this.flash(d.hand,'go');else if(k==='empty')this.flash(d,'no');if(k==='took'||k==='laid')this.write()});this.write()}
 get live(){const F=this.F;return F.input.live&&!F.paused&&!F.fallen&&F.rig.mode==='game'}

 /* ---- keys. Caught before main.js hears them: Q was the quality of the picture there, which is on X now ---- */
 keys(){const A=this.A,H=A.hands,down=this.down,hand={KeyQ:'l',KeyE:'r'};let own=false;
  addEventListener('keydown',e=>{const c=e.code,h=hand[c];if(own||!h&&c!=='KeyX'||e.ctrlKey||e.metaKey||e.altKey)return;e.stopImmediatePropagation();if(e.repeat)return;if(c==='KeyX'){own=true;dispatchEvent(new KeyboardEvent('keydown',{code:'KeyQ'}));own=false;return}if(!this.live)return;
   /* an empty hand takes at once. A full one: let go of soon it changes places, held it lays down */if(H[h].thing)down[h]=1e-3;else this.take(h)},true);
  addEventListener('keyup',e=>{const h=hand[e.code];if(!h||!down[h])return;down[h]=0;if(this.live)this.take(h)},true);addEventListener('blur',()=>{down.l=down.r=0})}
 take(h){const A=this.A;if(!A.hands.near(this.F.pos)[h])return this.flash(h,'no');A.soon(()=>A.take(h))}

 /* ---- sound and sparks of taking up and laying down: chains and fire, as recorded for the place ---- */
 sound(){const F=this.F,A=this.A;A.bring('clink',9,'chain_clink_0','mp3');const spray=(x,y,z,n,k)=>{for(let i=0;i<n;i++)F.fx.g.bit(x+pn()*.07,y+pn()*.06,z+pn()*.07,pn()*1.4,.6+R()*2.2*k,pn()*1.4,.3+R()*.75,.003+R()*.003,1,1.1)};
  A.on((k,d)=>{const s=F.snd;if(k==='took'){const id=d.took.id;if(id==='torch'){s.play('flare',{g:.9,w:.05});spray(...A.way(d.hand).tip,40,1)}else s.play('clink',{g:1.1,w:.05,r:id==='dagger'?1.25:id==='thornblade'?.62:.9})}
   else if(k==='laid'){if(d.thing.id==='torch'){s.play('flare',{g:.6,w:.05,r:.8});const a=A.lying.torch.position;spray(a.x,a.y-.15,a.z,30,.8)}else s.play('clink',{g:.8,w:.05,r:d.thing.id==='dagger'?1.1:d.thing.id==='thornblade'?.58:.8})}})}

 /* ---- whom a stroke, a lean and a fire can meet: the list the enemy gives (targets, fight-foe.js), one or many. weapons-fight.js knows such a list as its marks; the one enemy it knows by itself is not used here, or he would be met twice. What a blow and a fire do to each of them is his own affair, so that halves and phases come when they are due ---- */
 meets(){const F=this.F,A=this.A,more=A.marks;Object.defineProperty(A,'marks',{get:()=>[...more,...F.him.targets()]});A.targets=()=>A.marks;
  /* as painted (game.js: inReach, touch): whoever stands within reach and arc is met at the moment of the blow, all of them, not only the nearest. The way of the blade alone begins there and would miss those the cut comes from. Against one enemy it is the same */const H=A.hands,one=H.reached.bind(H);H.reached=(at,T,face)=>{const n=H.now,out=[];if(!n)return out;const met=n.struck;for(const g of T)if(!met.has(g.id)){n.struck=new Set();const b=one(at,[g],face);if(b.length){out.push(...b);met.add(g.id)}}n.struck=met;return out};
  A.on((k,b)=>{if(k==='hit'){const l=F.log.at(-1),m=A.marks.find(m=>m.id===b.target);if(l?.k==='strike')l.hp=m?.hp??0}})}

 /* ---- on the glass ---- */
 glass(){const s=document.createElement('style');s.textContent=CSS;document.head.append(s);const g=this.box=document.createElement('div');g.id='hands';g.innerHTML='<div class="slot l"><span></span><i></i></div><div class="mouse"><u class="a"></u><u class="b"></u></div><div class="slot r"><span></span><i></i></div>';this.F.hud.r.insertBefore(g,this.F.hud.say);this.slot={l:g.children[0],r:g.children[2]};this.btn={l:g.querySelector('.a'),r:g.querySelector('.b')}}
 write(){const H=this.A.hands,kit=H.kit.weapons,two=H.two&&kit[H.two];for(const h of ['l','r']){const t=H[h].thing,s=this.slot[h];s.classList.toggle('none',!two&&!t);s.firstChild.textContent=two?two.name:t?kit[t.id].name:'Empty hand'}if(two)this.slot.l.firstChild.textContent='Both hands';this.fresh=2.5}
 flash(h,c){for(const [e,ms] of [[this.slot[h],c==='no'?380:150],...(c==='go'?[[this.btn[h],110]]:[])]){e.classList.remove('go','no');void e.offsetWidth;e.classList.add(c);clearTimeout(e.w);e.w=setTimeout(()=>e.classList.remove(c),ms)}if(c==='no')this.fresh=1.5}
 at(x,y,z){const v=this.v??=this.F.pos.clone();v.set(x,y,z).project(this.F.rig.cam);return v.z<1?[(v.x*.5+.5)*innerWidth,(.5-v.y*.5)*innerHeight]:null}
 after(raw){const F=this.F,A=this.A,H=A.hands,kit=H.kit.weapons;this.fresh=Math.max(0,(this.fresh||0)-raw);const calm=!F.him.shown()||this.fresh>0;if(calm!==this.calm){this.calm=calm;this.box.style.opacity=calm?1:.5}
  for(const h of ['l','r']){const d=this.down;if(d[h]){d[h]+=raw;if(d[h]>.40){d[h]=0;A.soon(()=>A.lay(h))}}const k=d[h]?cl((d[h]-.08)/.32):0;if(k!==this.slot[h].k)this.slot[h].lastChild.style.transform=`scaleX(${this.slot[h].k=k})`}
  // what he could take up from here, said under the thing. A small dark thing in the dark is hard to find: as long as nobody comes at him, the names of what lies a few steps away stand there quietly, each name once
  const near=F.fallen||A.pick?{l:null,r:null}:H.near(F.pos);const seen=new Map();if(!F.him.shown()&&!F.fallen&&!A.pick&&!near.l&&!near.r)for(const t of H.things)if(t.at){const d=Math.hypot(t.at.x-F.pos.x,t.at.z-F.pos.z);if(d<6.5&&d<(seen.get(t.id)?.d??9))seen.set(t.id,{t,d})}
  for(const t of H.things){let g=this.tags.get(t.uid);const L=near.l===t,E=near.r===t,far=!L&&!E,on=!!t.at&&(L||E||seen.get(t.id)?.t===t);if(!g&&!on)continue;if(!g){g=document.createElement('div');g.className='tag';F.hud.r.insertBefore(g,F.hud.dark.nextSibling);this.tags.set(t.uid,g)}if(g.on!==on)g.classList.toggle('on',g.on=on);if(!on)continue;if(g.far!==far)g.classList.toggle('far',g.far=far);
   const two=kit[t.id].hands==='two',say=(h,n)=>(H[h].thing?'swap '+n:n+' hand'),html=`<b>${kit[t.id].name}</b>`+(far?'':`<span>${two?'<kbd>E</kbd><em>both hands</em>':(L?`<kbd>Q</kbd><em>${say('l','left')}</em>`:'')+(E?`<kbd>E</kbd><em>${say('r','right')}</em>`:'')}</span>`);if(g.html!==html)g.innerHTML=g.html=html;const p=this.at(t.at.x,t.at.y,t.at.z);if(p)g.style.transform=`translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px) translate(-50%,16px)`}}
}

before.push(async F=>{if(!F.hero.bring)return;/* the stand-in hero has only his sword: he keeps the old rule */const A=await arm(F,{});
 for(const h of ['l','r'])A.give(h,HOLDS[h]);const at=lie(F),big=Object.values(A.kit.weapons).filter(w=>w.hands==='two');const L=[...at.small.map(p=>['dagger',p]),...at.big.slice(0,big.length).map((p,i)=>[big[i].id,p])];for(const [id,[x,z,yaw]] of L)await A.put(id,{x,z,yaw});
 A.wield=new Wielding(F,A);
 /* both buttons together: the move of what he holds (guards, the brand, the fire). The relics are ready as well, but nobody has given him one yet: A.skills.carry(name). A blow that does not say whose it was (F.wound: from) is the one enemy's, under the name he has in his list */const S=skills(A),c=S.caught.bind(S);S.caught=(g,x,z,w)=>c(g,x,z,{...w,from:w.from??'enemy'});window.ARMS=A});
