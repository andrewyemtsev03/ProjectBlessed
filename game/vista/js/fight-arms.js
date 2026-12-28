// The weapons in the real fights. fight.html and gpu-fight.html load this file, and it loads the fight (fight.js); the rules of the weapons are weapons.js, weapons.json and weapons-fight.js, whose arm() is all that is asked here.
// What is in this file: with what he begins, what lies about in each place, the keys Q and E, the two hands on the glass, and that a stroke asks for a list of enemies. The class Bearing is the same for the one relic he can carry. No renderer in here.
// Left click is his left hand, right click his right. Q takes up with the left, E with the right; with something in that hand already the two change places, and held down the key lays it down. What needs both hands takes both, whichever key asked for it.
// A relic that has a card (js/relic-cards.js) shows it beside him while he stands at it, and its icon by his health bar once it is his; near an awake enemy only its small name.
// F uses the relic he carries, G takes up the one at his feet and lays the other in its place. (Shift+F and shift+G are the page's own: gpu/main.js.) Every relic of weapons.json lies there; what each is called, does and looks like stands in that file, and none is named here.
// What he has when he falls he has when he comes back, and what he laid down lies where he laid it. A relic that he has used is ready again then.
import {ThornCleave} from './thorn-cleave.js';
import {before} from './fight.js';import {stage} from './fight-cast.js';import {arm} from './weapons-fight.js';import {skills} from './weapons-skills.js';import {relicBody} from './relic-bodies.js';import {enterItem} from './held.js';import {breaks} from './fight-glass.js';import {RelicCards} from './relic-cards.js';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),R=Math.random,pn=()=>R()*2-1;
export const HOLDS={l:'torch',r:'longsword'};
// where things lie, [x, z, which way they point]. small: the daggers, big: what takes both hands. A place may say it itself (place.arms, the same shape); one that says nothing gets them beside the spot where he comes back. relics: one spot for each relic, clearly apart from the weapons; a place says it itself in place.relics, [[x,z,yaw],..], and where there are fewer spots than relics the rest is found
export const LIE={shrine:{small:[[8.55,4.6,.4],[8.95,5.3,1.1]],big:[[10.1,6.2,1.72]],relics:[[9.6,8.3,0],[8.6,7.1,0]]},choir:{small:[[2.45,16.9,1.45],[2.75,17.35,1.75]],big:[[.2,14.6,1.6]],relics:[[.25,17.1,.3],[.3,18.5,.9]]}};
const known=F=>{const q=new URLSearchParams(location.search).get('place'),own=stage.listed?.place,t=own?/choir/.test(own)?LIE.choir:null:q==='shrine'?LIE.shrine:null,all=t&&[...t.small,...t.big];return all?.every(([x,z])=>F.arena.on(x,z,.1))?t:null};
const lie=F=>{const t=stage.place.arms||known(F);if(t)return t;
 /* a ring of spots round him, the nearest that are good stone */const [x,z,f]=F.spots.again,L=[];for(let r=1.6;r<4&&L.length<3;r+=.4)for(let i=0;i<12&&L.length<3;i++){const a=f+(i%2?1:-1)*(.9+(i>>1)*.35),X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;if(F.arena.on(X,Z,.3)&&L.every(q=>Math.hypot(q[0]-X,q[1]-Z)>.7))L.push([X,Z,a+1.2])}return{small:L.slice(0,2),big:L.slice(2)}};
// n spots for relics: what the place says, then the nearest good ones behind him (the weapons of the ring lie before him, left and right) that are a good step from every weapon and from each other
const APART=1.35,lieRelics=(F,n,arms)=>{const L=[...(stage.place.relics||(stage.place.arms?null:known(F)?.relics)||[])].slice(0,n),W=[...arms.small,...arms.big],[x,z,f]=F.spots.again;for(let r=2.4;r<6&&L.length<n;r+=.3)for(let i=0;i<16&&L.length<n;i++){const a=f+Math.PI+(i%2?-1:1)*((i+1>>1)*.39),X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;if(F.arena.on(X,Z,.3)&&W.every(q=>Math.hypot(q[0]-X,q[1]-Z)>APART)&&L.every(q=>Math.hypot(q[0]-X,q[1]-Z)>APART+.5))L.push([X,Z,a])}return L};

const CSS=`#hands{position:absolute;left:50%;bottom:30px;transform:translateX(-50%);display:flex;gap:18px;align-items:flex-end;transition:opacity 1.2s}#hands .slot{width:190px;font-size:21px;font-weight:500;line-height:1.15;color:#d8ccb0;transition:color .2s;position:relative;padding-bottom:6px;white-space:nowrap}#hands .l{text-align:right}#hands .slot.none{color:#a09680}#hands .slot.no{color:#c2553f}#hands .slot.go{color:#fff3d2;transition:none}
#hands .slot i{position:absolute;bottom:0;left:0;right:0;height:2px;background:#c98f3c;transform:scaleX(0);transform-origin:left}#hands .l i{transform-origin:right}
#hands .mouse{width:20px;height:29px;border:1.5px solid #7d6c50;border-radius:10px;position:relative;margin-bottom:6px;background:#0b0a09a0;overflow:hidden;box-shadow:0 0 0 1px #000}#hands u{position:absolute;top:0;width:50%;height:12px;background:#3a3329;transition:background .18s}#hands u.a{left:0;border-right:1px solid #000}#hands u.b{right:0}#hands u.go{background:#c98f3c;transition:none}
#fight .tag{position:absolute;left:0;top:0;opacity:0;transition:opacity .18s;text-align:center;white-space:nowrap;padding:5px 14px 6px;background:radial-gradient(ellipse at center,#060504e0,#06050490 60%,#06050400 100%)}#fight .tag.on{opacity:1}#fight .tag b{display:block;font-weight:500;font-size:max(20px,1.85vh);line-height:1.1;color:#e6d8b6}#fight .tag span{font-size:max(15px,1.4vh);color:#a89c82}#fight .tag kbd{font-size:1em}#fight kbd{font:500 15px Grenze,Georgia,serif;color:#f0dfb4;border:1px solid #7d6c50;border-radius:2px;padding:0 6px;margin:0 5px 0 0;background:#14110ccc}#fight .tag kbd+em{margin-right:10px}#fight .tag em{font-style:normal}
#relic{position:absolute;left:50%;bottom:74px;transform:translateX(-50%);display:flex;align-items:baseline;justify-content:center;gap:9px;padding:0 0 6px;min-width:150px;font-size:18px;font-weight:500;line-height:1.15;color:#d8ccb0;white-space:nowrap;transition:opacity .6s}#relic b{font-weight:500}#fight #relic kbd{margin:0}#relic i{position:absolute;left:0;right:0;bottom:0;height:2px;background:#d99a45;transform-origin:left;box-shadow:0 0 0 1px #000}#relic em{font-style:normal;font-size:20px;color:#fff3d2;min-width:.6em}#relic em:empty{display:none}#relic.waits i{background:#8f7c5c}#relic.waits b,#relic.none b{color:#a89d86}#relic.none i,#relic.none kbd,#relic.none em{display:none}#relic.go b{color:#fff3d2}#relic.no b{color:#c2553f}
/* two lines of words end above his relic and his hands */#fight #say{top:auto;bottom:112px}
.bare #hands,.bare #relic,.bare #fight .tag{display:none}`;

class Wielding{
 constructor(F,A){this.F=F;this.A=A;this.down={l:0,r:0};this.tags=new Map();this.glass();this.keys();this.sound();this.meets();addEventListener('resize',()=>{for(const g of document.querySelectorAll('#fight .tag'))g.w=g.h=g.side=undefined});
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
 // where a thing that lies there stands in the picture: [left, top, right, bottom]. Its eight corners are looked for once, as long as it lies
 lies(t,o){if(!o||!t.at)return null;if(o.userData.lain!==t.at||o.userData.lainX!==t.at.x){const c=[];o.updateMatrixWorld(true);o.traverse(m=>{if(!m.isMesh||!m.visible)return;const g=m.geometry;g.boundingBox||g.computeBoundingBox();const {min:a,max:b}=g.boundingBox;for(let i=0;i<8;i++)c.push(this.F.pos.clone().set(i&1?a.x:b.x,i&2?a.y:b.y,i&4?a.z:b.z).applyMatrix4(m.matrixWorld))});o.userData.corners=c;o.userData.lain=t.at;o.userData.lainX=t.at.x}
  let l=1e9,u=1e9,r=-1e9,d=-1e9;for(const c of o.userData.corners){const p=this.at(c.x,c.y,c.z);if(!p)return null;l=Math.min(l,p[0]);r=Math.max(r,p[0]);u=Math.min(u,p[1]);d=Math.max(d,p[1])}return d>u?[l,u,r,d]:null}
 // a name stands beside what it names and covers nothing that lies there, no other name, not him and not what stands over his hands. It stays on the side it has as long as that is free. `sides`: which is tried first
 stand(g,box,sides){const w=(g.w??=g.offsetWidth)-28,h=(g.h??=g.offsetHeight)-11,[l,u,r,d]=box,m=(l+r)/2,n=(u+d)/2,G=7,at={below:[m-w/2,d+G],left:[l-G-w,n-h/2],right:[r+G,n-h/2],above:[m-w/2,u-G-h],'below left':[l-w,d+G],'below right':[r,d+G],'above left':[l-w,u-G-h],'above right':[r,u-G-h]};
  const bad=([x,y])=>{let s=0;for(const [o,k] of this.full){const a=Math.min(x+w,o[2])-Math.max(x,o[0]),b=Math.min(y+h,o[3])-Math.max(y,o[1]);if(a>0&&b>0)s+=k*(20+a*b)}return s};let best=null;for(const k of [...(g.side?[g.side]:[]),...sides,...Object.keys(at)]){const s=bad(at[k]);if(!best||s<best.s)best={s,k};if(!s)break}g.side=best.k;const [x,y]=at[best.k];this.full.push([[x,y,x+w,y+h],3]);g.style.transform=`translate(${(x-14).toFixed(1)}px,${(y-5).toFixed(1)}px)`}
 // what a name has to leave free
 room(){const F=this.F,A=this.A,p=F.pos,L=this.full=[[[innerWidth/2-300,innerHeight-125,innerWidth/2+300,innerHeight],2]],a=this.at(p.x,p.y+1.8,p.z),b=this.at(p.x,p.y,p.z);for(const r of A.bears?.cards.rooms||[])L.push([r,4]);if(a&&b){const k=(b[1]-a[1])*.2;L.push([[b[0]-k,a[1],b[0]+k,b[1]],1])}for(const [T,I] of [[A.hands.things,A.items],[A.bears?.R.things||[],A.bears?.bodies]])for(const t of T)if(t.at&&Math.hypot(t.at.x-p.x,t.at.z-p.z)<5){const q=this.lies(t,I.get(t.uid));if(q)L.push([q,3])}}
 after(raw){const F=this.F,A=this.A,H=A.hands,kit=H.kit.weapons;this.fresh=Math.max(0,(this.fresh||0)-raw);const calm=!F.him.shown()||this.fresh>0;if(calm!==this.calm){this.calm=calm;this.box.style.opacity=calm?1:.85}
  for(const h of ['l','r']){const d=this.down;if(d[h]){d[h]+=raw;if(d[h]>.40){d[h]=0;A.soon(()=>A.lay(h))}}const k=d[h]?cl((d[h]-.08)/.32):h==='l'?H.now?.charge||0:0;if(k!==this.slot[h].k)this.slot[h].lastChild.style.transform=`scaleX(${this.slot[h].k=k})`}
  // what he would take up now, and only that, is said beside the thing. All the others show themselves
  const near=F.fallen||A.pick?{l:null,r:null}:H.near(F.pos),R=A.bears;this.full=null;if(near.l||near.r||R?.near)this.room();
  for(const t of H.things){let g=this.tags.get(t.uid);const L=near.l===t,E=near.r===t,on=!!t.at&&(L||E);if(!g&&!on)continue;if(!g){g=document.createElement('div');g.className='tag';F.hud.r.insertBefore(g,F.hud.dark.nextSibling);this.tags.set(t.uid,g)}if(g.on!==on){g.classList.toggle('on',g.on=on);g.side=null}if(!on)continue;
   const two=kit[t.id].hands==='two',say=(h,n)=>(H[h].thing?'swap '+n:n+' hand'),html=`<b>${kit[t.id].name}</b><span>${two?'<kbd>E</kbd><em>both hands</em>':(L?`<kbd>Q</kbd><em>${say('l','left')}</em>`:'')+(E?`<kbd>E</kbd><em>${say('r','right')}</em>`:'')}</span>`;if(g.html!==html){g.innerHTML=g.html=html;g.w=g.h=undefined}const q=this.lies(t,A.items.get(t.uid));if(q)this.stand(g,q,['below','right','left'])}}
}

/* ---- the one relic he carries: what is his is the Relics of weapons-skills.js; here are its keys, its things on the ground and its mark over his hands ---- */
class Bearing{
 constructor(F,A,S){this.F=F;this.A=A;this.S=S;this.R=S.relic;this.bodies=new Map();this.quiet=0;const g=this.box=document.createElement('div');g.id='relic';g.innerHTML='<kbd>F</kbd><b></b><i></i><em></em>';F.hud.r.insertBefore(g,F.hud.say);[,this.name,this.bar,this.secs]=g.children;this.keys();this.cards=new RelicCards(F,A,g);/* the card, and the icon by his health bar, of every relic that has one */
  A.on((k,d)=>{if(k==='relic took'){this.lies();F.snd.play('clink',{g:.9,r:1.1,w:.05});this.write()}else if(k==='relic')this.flash('go');else if(k==='waits')this.flash('no')});
  /* a relic he used is ready when he stands up again */const rs=F.reset.bind(F);F.reset=s=>{rs(s);this.quiet=0;for(const t of this.R.things)t.left=0};
  const st=F.step;F.step=(raw,...a)=>{st.call(F,raw,...a);if(raw>0&&!F.paused)this.after(raw)};this.write()}
 // every relic there is, in the order of the data, one to a spot
 async strew(spots){const ids=Object.keys(this.R.kit);for(const [i,s] of spots.entries())await this.put(ids[i],s)}
 async put(id,[x,z,yaw=0]){const F=this.F,o=await relicBody(F.hero.o.as,this.R.kit[id].body);o.rotation.y=yaw;const t=this.R.put(id,{x,y:F.arena.y(x,z)??0,z});this.bodies.set(t.uid,o);this.rest(t,o);enterItem(F.world,o);this.cards.pic(id);return t}
 rest(t,o){o.visible=!!t.at;if(t.at){o.position.set(t.at.x,t.at.y,t.at.z);o.updateMatrixWorld(true)}}
 lies(){for(const t of this.R.things){const o=this.bodies.get(t.uid);if(o)this.rest(t,o)}}
 keys(){addEventListener('keydown',e=>{const c=e.code;if(c!=='KeyF'&&c!=='KeyG'||e.shiftKey&&!this.F.sprints/* he sprints: then it is his relic, not the page's own key */||e.ctrlKey||e.metaKey||e.altKey)return;e.stopImmediatePropagation();if(e.repeat||!this.F.input.live||this.F.paused||this.F.fallen)return;if(c==='KeyF')this.S.use();else if(!this.can||!this.S.take())this.flash('no')},true)}
 // in the grip of an enemy, or falling, he picks nothing up
 get can(){return!['held','plunge'].includes(this.F.state)}
 write(){const q=this.R.relic;this.box.classList.toggle('none',!q);this.name.textContent=q?q.name:'No relic'}
 flash(c){const e=this.box;e.classList.remove('go','no');void e.offsetWidth;e.classList.add(c);clearTimeout(e.w);e.w=setTimeout(()=>e.classList.remove(c),320)}
 after(raw){const F=this.F,A=this.A,R=this.R,left=R.left,n=left>0?Math.ceil(left)+'':'',see=!F.fallen&&(R.held||!F.him.shown())?1:.8;if(see!==this.see)this.box.style.opacity=this.see=see;if(n!==this.n){this.secs.textContent=this.n=n;this.box.classList.toggle('waits',!!n)}const p=R.part.toFixed(3);if(p!==this.p)this.bar.style.transform=`scaleX(${this.p=p})`;
  // its name stands beside it while he would take it up with G; not over a fight
  if(F.state==='slash'||F.state==='skill')this.quiet=1.2;else this.quiet-=raw;const at=F.fallen||A.pick||!this.can?null:R.near(F.pos),calm=this.quiet<=0,near=this.near=calm||at&&this.cards.pic(at.id)?at:null,card=this.cards.step(raw,near,calm);
  for(const t of R.things){let g=t.tag;const on=!!t.at&&near===t&&!card;if(!g&&!on)continue;if(!g){g=t.tag=document.createElement('div');g.className='tag relic';F.hud.r.insertBefore(g,F.hud.dark.nextSibling)}if(g.on!==on){g.classList.toggle('on',g.on=on);g.side=null}if(!on)continue;
   const html=`<b>${R.kit[t.id].name}</b><span><kbd>G</kbd><em>${R.held?'change relic':'take up'}</em></span>`;if(g.html!==html){g.innerHTML=g.html=html;g.w=g.h=undefined}if(!A.wield.full)A.wield.room();const q=A.wield.lies(t,this.bodies.get(t.uid));if(q)A.wield.stand(g,q,['left','below','right'])}}
}

before.push(async F=>{if(!F.hero.bring)return;/* the stand-in hero has only his sword: he keeps the old rule */const A=await arm(F,{});
 for(const h of ['l','r'])A.give(h,HOLDS[h]);const at=lie(F),big=Object.values(A.kit.weapons).filter(w=>w.hands==='two');const L=[...at.small.map(p=>['dagger',p]),...at.big.slice(0,big.length).map((p,i)=>[big[i].id,p])];for(const [id,[x,z,yaw]] of L)await A.put(id,{x,z,yaw});
 if(F.V.r.isWebGPURenderer)A.thorn=new ThornCleave(A);
 A.wield=new Wielding(F,A);
 /* both buttons together: the move of what he holds (guards, the brand, the fire). A blow that does not say whose it was (F.wound: from) is the one enemy's, under the name he has in his list */const S=skills(A),c=S.caught.bind(S);S.caught=(g,x,z,w)=>c(g,x,z,{...w,from:w.from??'enemy'});
 /* where its ground is not made yet, nobody finds this one (gpu/relic-stomp.js: GROUND) */if(!F.world?.stomp)delete A.kit.relics.stomp;A.bears=new Bearing(F,A,S);await A.bears.strew(lieRelics(F,Object.keys(A.kit.relics).length,at));breaks(F,A);window.ARMS=A});
