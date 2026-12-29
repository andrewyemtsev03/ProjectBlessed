// The weapons in the real fights. fight.html and gpu-fight.html load this file, and it loads the fight (fight.js); the rules of the weapons are weapons.js, weapons.json and weapons-fight.js, whose arm() is all that is asked here.
// What is in this file: with what he begins, what lies about in each place, the keys Q and E, the two hands on the glass, and that a stroke asks for a list of enemies. The class Bearing is the same for the one relic he can carry. No renderer in here.
// Left click is his left hand, right click his right. Q takes up with the left, E with the right; with something in that hand already the two change places, and held down the key lays it down. What needs both hands takes both, whichever key asked for it.
// Every weapon that lies in the picture has its name beside it, however far off and also in a fight; Q and E stand there only for what he can reach. With the mouse on a name its card opens (js/item-hover.js).
// A relic that has a card (js/relic-cards.js) shows it beside him while he stands at it and the mouse is on no name; its icon stands by his health once it is his. Both pages share the ground labels in relic-drops.js.
// F uses the relic he carries, G takes up the one at his feet and lays the other in its place. (Shift+F and shift+G are the page's own: gpu/main.js.) Only WebGL and the bag=0 test fixture scatter starter equipment. Definitions live in weapons.json.
// What he has when he falls he has when he comes back, and what he laid down lies where he laid it. A relic that he has used is ready again then.
import {groundLabels} from './relic-drops.js';
import {ThornCleave} from './thorn-cleave.js';
import {Frost} from './frost-bind.js';
import {before} from './fight.js';import {stage} from './fight-cast.js';import {arm} from './weapons-fight.js';import {skills} from './weapons-skills.js';import {relicBody} from './relic-bodies.js';import {enterItem} from './held.js';import {breaks} from './fight-glass.js';import {RelicCards} from './relic-cards.js';import {giantsBone} from './relic-bone.js';import {ItemHover} from './item-hover.js';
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
#fight .tag{position:absolute;left:0;top:0;opacity:0;transition:opacity .18s;text-align:center;white-space:nowrap;padding:2px 11px 4px;background:linear-gradient(#33302dee,#191715ee 14%,#100e0dee 86%,#1f1c19ee);border:1px solid #6f675a;border-color:#857b6a #5b5346 #453e34;box-shadow:0 0 0 1px #050404,0 2px 5px #000a;border-radius:1px}#fight .tag.on{opacity:1}#fight .tag b{display:block;font-weight:500;font-size:max(17px,1.6vh);line-height:1.2;color:#d3c8ae}#fight .tag.reach{border-color:#b99c68 #7f6a45 #65543a}#fight .tag.reach b{color:#f0e2bf}#fight .tag.look{border-color:#f0d08c;background:linear-gradient(#4a4032,#241f19 14%,#17130f 86%,#2c251c)}#fight .tag.look b{color:#fff0c9}#fight .tag span{display:block;margin-top:4px;font-size:max(15px,1.4vh);color:#a89c82}#fight .tag kbd{font-size:1em}#fight kbd{font:500 15px Grenze,Georgia,serif;color:#f0dfb4;border:1px solid #7d6c50;border-radius:2px;padding:0 6px;margin:0 5px 0 0;background:#14110ccc}#fight .tag kbd+em{margin-right:10px}#fight .tag em{font-style:normal}
#relic{position:absolute;left:50%;bottom:74px;transform:translateX(-50%);display:flex;align-items:baseline;justify-content:center;gap:9px;padding:0 0 6px;min-width:150px;font-size:18px;font-weight:500;line-height:1.15;color:#d8ccb0;white-space:nowrap;transition:opacity .6s}#relic b{font-weight:500}#fight #relic kbd{margin:0}#relic i{position:absolute;left:0;right:0;bottom:0;height:2px;background:#d99a45;transform-origin:left;box-shadow:0 0 0 1px #000}#relic em{font-style:normal;font-size:20px;color:#fff3d2;min-width:.6em}#relic em:empty{display:none}#relic.waits i{background:#8f7c5c}#relic.waits b,#relic.none b{color:#a89d86}#relic.none i,#relic.none kbd,#relic.none em{display:none}#relic.go b{color:#fff3d2}#relic.no b{color:#c2553f}
/* two lines of words end above his relic and his hands */#fight #say{top:auto;bottom:112px}
.bare #hands,.bare #relic,.bare #fight .tag{display:none}`;

/* for the names of what lies there (Wielding.body). How far his body reaches round its bones, metres; from where to how wide a weapon is, in his hand */const BODY={Hips:.2,Spine:.2,Spine1:.21,Spine2:.22,Neck:.17,Head:.17,HeadTop_End:.12,LeftUpLeg:.15,RightUpLeg:.15,LeftLeg:.13,RightLeg:.13},HELD={dagger:[-.08,.06],longsword:[-.15,.13],torch:[-.19,.07],thornblade:[-.41,.4]};
class Wielding{
 constructor(F,A){this.F=F;this.A=A;this.down={l:0,r:0};this.tags=new Map();this.glass();this.keys();this.sound();this.meets();
  const st=F.step;F.step=(raw,...a)=>{st.call(F,raw,...a);if(raw>0&&!F.paused)this.after(raw)};
  // Both pages finish the camera (including shake) before rendering.
  if(F.world.early)F.world.early.push(()=>this.names());
  else{const step=F.world.step.bind(F.world);F.world.step=(...a)=>{step(...a);F.rig.cam.updateMatrixWorld();this.names()}}
  A.on((k,d)=>{if(k==='swing')this.flash(d.hand,'go');else if(k==='empty')this.flash(d,'no');if(k==='took'||k==='laid')this.write()});this.write()}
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
 // the words the fight says to him (#say: the bone is waking, she has won): [left, top, right, bottom], from the picture in which they are said until they have faded. Measured when they change, and now and then
 said(){const h=this.F.hud,e=h.say,raw=this.F.raw||0;if(!e)return null;if(h.shown)this.fade=.75;else if(!((this.fade=(this.fade||0)-raw)>0)){this.sayKey=null;return null}const k=[e.textContent,innerWidth,innerHeight].join();if(k!==this.sayKey||!((this.sayT-=raw)>0)){this.sayKey=k;this.sayT=.4;const r=e.getBoundingClientRect();this.sayBox=r.width?[r.left-6,r.top-4,r.right+6,r.bottom+4]:null}return this.sayBox}
 // what stands at the top of the page, each piece by itself: the names in the row of the fights; the enemy's name, as wide as its letters, and his bar or her two, with the caps at their ends. #two has no height of its own. Taken from the moment it is to be shown until it has faded. Measured at once when the fight begins, ends or the window changes (turn counts that), a while longer as it fades in and out, and now and then
 top(){const H=this.F.hud,D=document,row=this.row??=D.querySelector('#foes'),two=D.querySelector('#two'),lit=e=>+e?.style.opacity>0,S=[row&&!row.classList.contains('off'),lit(H.foe),lit(two)],k=[...S,innerWidth,innerHeight,D.body.className].join(),t=performance.now();if(k!==this.topKey){this.topKey=k;this.topAt=t;this.turn=(this.turn||0)+1}else if(t-this.topT<(t-this.topAt<1500?90:400))return this.crown;this.topT=t;const L=this.crown=[],seen=(e,on)=>e&&(on||+getComputedStyle(e).opacity>.02),put=(r,x=3,y=3)=>{if(r.width&&r.height)L.push([r.left-x,r.top-y,r.right+x,r.bottom+y])},say=e=>{if(!e)return;const r=D.createRange();r.selectNodeContents(e);put(r.getBoundingClientRect())},bar=e=>{const c=parseFloat(getComputedStyle(e,'::before').width)*.71||0,r=e.getBoundingClientRect();put(r,c+4,Math.max(2,c-r.height/2+2))};
  if(S[0])for(const e of row.children)put(e.getBoundingClientRect());for(const [e,on] of [[H.foe,S[1]],[two,S[2]]])if(seen(e,on)){say(e.querySelector('b'));for(const b of e===two?e.querySelectorAll('.bar'):[e])bar(b)}return L}
 // what else stands on the glass: his health, his relic, the words on the keys, the row of enemies. Looked up now and then, it hardly ever changes
 glassed(){if(!((this.look_=(this.look_||0)-this.F.raw)>0)){this.look_=.4;this.fixed=[];this.vital=[];this.words=[];for(const e of document.querySelectorAll('#hp,#socket,#keys,#hands')){const r=e.getBoundingClientRect();if(r.width&&e.checkVisibility?.({opacityProperty:true,visibilityProperty:true})!==false){this.fixed.push([r.left-4,r.top-4,r.right+4,r.bottom+4]);if(/^(hp|socket)$/.test(e.id))this.vital.push([r.left-4,r.top-26,r.right+4,r.bottom+4]);else this.words.push(this.fixed.at(-1))}}}return this.fixed}
 // he himself as the picture shows him, as many small discs [x, y, radius]: body, cloak, and what he holds, as long and as wide as it is now. He is drawn larger than his bones are (hero.js: modelScale), what he holds has that size already
 body(){const F=this.F,h=F.hero,C=F.rig.cam,p=F.pos,E=h.root.position,S=h.modelScale||1,V=C.matrixWorldInverse.elements,K=C.projectionMatrix.elements[5]*innerHeight/2/Math.max(.5,-(V[2]*p.x+V[6]*(p.y+1)+V[10]*p.z+V[14])),L=this.him=[],dot=(x,y,z,r,s=S)=>{const q=this.at(p.x+(x-E.x)*s,p.y+(y-E.y)*s,p.z+(z-E.z)*s);if(q)L.push([q[0],q[1],r*s*K])};
  this.bones??=h.J.filter(n=>!/^(cape_|root|sword_|belt_)/.test(n.name)).map(n=>[n.matrixWorld.elements,BODY[n.name]||.1,(h.J.includes(n.parent)?n.parent:n).matrixWorld.elements]);for(const [m,r,q] of this.bones){dot(m[12],m[13],m[14],r);/* half way to the joint before */dot((m[12]+q[12])/2,(m[13]+q[13])/2,(m[14]+q[14])/2,r)}for(const c of [h.cape,h.tabard])for(let i=0;i<(c?.p.length||0);i+=3)dot(c.p[i],c.p[i+1],c.p[i+2],.05);
  this.bodyCount=L.length;
  for(const s of ['l','r']){const o=h.holds[s],w=o?.userData.weapon;if(!w||s==='l'&&o===h.holds.r)continue;const M=o.matrixWorld.elements,[a,b]=HELD[w.name]||[-.15,.15],t=h['at_tip_'+s].position.y,r=b*(1+(w.two&&this.A.thorn?.size||0)),n=Math.ceil((t-a)/r*2);for(let i=0;i<=n;i++){const y=a+(t-a)*i/n;dot(M[12]+M[4]*y,M[13]+M[5]*y,M[14]+M[6]*y,r,1)}
   /* the flame over the torch */if(w.name==='torch')for(const [y,r] of [[.12,.15],[.32,.12]])dot(M[12]+M[4]*t-F.vel[0]*y*.1,M[13]+M[5]*t+y,M[14]+M[6]*t-F.vel[1]*y*.1,r,1)}
  const B=this.bound=[Infinity,Infinity,-Infinity,-Infinity];
  for(const [x,y,r] of L){B[0]=Math.min(B[0],x-r);B[1]=Math.min(B[1],y-r);B[2]=Math.max(B[2],x+r);B[3]=Math.max(B[3],y+r)}
 }
 after(raw){const F=this.F,A=this.A,H=A.hands,kit=H.kit.weapons;this.fresh=Math.max(0,(this.fresh||0)-raw);const calm=!F.him.shown()||this.fresh>0;if(calm!==this.calm){this.calm=calm;this.box.style.opacity=calm?1:.85}
  for(const h of ['l','r']){const d=this.down;if(d[h]){d[h]+=raw;if(d[h]>.40){d[h]=0;A.soon(()=>A.lay(h))}}const k=d[h]?cl((d[h]-.08)/.32):h==='l'?H.now?.charge||0:0;if(k!==this.slot[h].k)this.slot[h].lastChild.style.transform=`scaleX(${this.slot[h].k=k})`}}
 // The hover card reads the same frame's projected plates.
 names(){const A=this.A;if(!A.bears?.layout||!A.hover)return;
  this.body();this.glassed();this.saying=this.said();this.top();A.bears.layout();A.hover.step()}
}

/* ---- the one relic he carries: what is his is the Relics of weapons-skills.js; here are its keys, its things on the ground and its mark over his hands ---- */
class Bearing{
 constructor(F,A,S){this.F=F;this.A=A;this.S=S;this.R=S.relic;this.bodies=new Map();this.quiet=0;const g=this.box=document.createElement('div');g.id='relic';g.innerHTML='<kbd>F</kbd><b></b><i></i><em></em>';F.hud.r.insertBefore(g,F.hud.say);[,this.name,this.bar,this.secs]=g.children;this.keys();this.cards=new RelicCards(F,A,g);/* the card, and the icon by his health bar, of every relic that has one */
  A.on((k,d)=>{if(k==='relic took'){this.lies();F.snd.play('clink',{g:.9,r:1.1,w:.05});this.write()}else if(k==='relic')this.flash('go');else if(k==='waits')this.flash('no')});
  /* a relic he used is ready when he stands up again */const rs=F.reset.bind(F);F.reset=s=>{rs(s);this.quiet=0;for(const t of this.R.things)t.left=0};
  const st=F.step;F.step=(raw,...a)=>{st.call(F,raw,...a);if(raw>0&&!F.paused)this.after(raw)};this.write()}
 // every relic there is, in the order of the data, one to a spot
 async strew(spots){const ids=Object.keys(this.R.kit).filter(id=>id!=='frost_bind');for(const [i,s] of spots.entries())await this.put(ids[i],s)}
 async put(id,[x,z,yaw=0]){const F=this.F,o=await relicBody(F.hero.o.as,this.R.kit[id].body);o.rotation.y=yaw;const t=this.R.put(id,{x,y:F.arena.y(x,z)??0,z});this.bodies.set(t.uid,o);this.rest(t,o);enterItem(F.world,o);this.cards.pic(id);return t}
 rest(t,o){o.visible=!!t.at;if(t.at){o.position.set(t.at.x,t.at.y,t.at.z);o.updateMatrixWorld(true)}}
 lies(){for(const t of this.R.things){const o=this.bodies.get(t.uid);if(o)this.rest(t,o)}}
 keys(){addEventListener('keydown',e=>{const c=e.code;if(c!=='KeyF'&&c!=='KeyG'||e.shiftKey&&!this.F.sprints/* he sprints: then it is his relic, not the page's own key */||e.ctrlKey||e.metaKey||e.altKey)return;e.stopImmediatePropagation();if(e.repeat||!this.F.input.live||this.F.paused||this.F.fallen)return;if(c==='KeyF')this.S.use();else if(!this.can||!this.S.take())this.flash('no')},true)}
 // in the grip of an enemy, or falling, he picks nothing up
 get can(){return!['held','plunge'].includes(this.F.state)}
 write(){const q=this.R.relic;this.box.classList.toggle('none',!q);this.name.textContent=q?q.name:'No relic'}
 flash(c){const e=this.box;e.classList.remove('go','no');void e.offsetWidth;e.classList.add(c);clearTimeout(e.w);e.w=setTimeout(()=>e.classList.remove(c),320)}
 after(raw){const F=this.F,A=this.A,R=this.R,left=R.left,n=left>0?Math.ceil(left)+'':'',see=!F.fallen&&(R.held||!F.him.shown())?1:.8;if(see!==this.see)this.box.style.opacity=this.see=see;if(n!==this.n){this.secs.textContent=this.n=n;this.box.classList.toggle('waits',!!n)}const p=R.part.toFixed(3);if(p!==this.p)this.bar.style.transform=`scaleX(${this.p=p})`;
  if(F.state==='slash'||F.state==='skill')this.quiet=1.2;else this.quiet-=raw;const at=F.fallen||A.pick||!this.can?null:R.near(F.pos),calm=this.quiet<=0,near=this.near=calm||at&&this.cards.pic(at.id)?at:null;this.cards.step(raw,A.hover?.thing?null:near,calm)}
}

before.push(async F=>{if(!F.hero.bring)return;/* the stand-in hero has only his sword: he keeps the old rule */const A=await arm(F,{});stage.planted?.arm(F,A);
 for(const h of ['l','r'])A.give(h,HOLDS[h]);
 // Normal GPU fights create their spares directly in inventory-fight.js, before input goes live.
 const ground=!F.V.r.isWebGPURenderer||new URLSearchParams(location.search).get('bag')==='0',at=ground&&lie(F);
 if(ground){const big=Object.values(A.kit.weapons).filter(w=>w.hands==='two');const L=[...at.small.map(p=>['dagger',p]),...at.big.slice(0,big.length).map((p,i)=>[big[i].id,p])];for(const [id,[x,z,yaw]] of L)await A.put(id,{x,z,yaw})}
 if(F.V.r.isWebGPURenderer)A.thorn=new ThornCleave(A);
 A.wield=new Wielding(F,A);
 /* both buttons together: the move of what he holds (guards, the brand, the fire). A blow that does not say whose it was (F.wound: from) is the one enemy's, under the name he has in his list */const S=skills(A),c=S.caught.bind(S);S.caught=(g,x,z,w)=>c(g,x,z,{...w,from:w.from??'enemy'});
 /* the new renderer alone draws its ice (gpu/frost-bind.js). It never lies on the ground: he has it in his bag */if(F.V.r.isWebGPURenderer)F.frost=new Frost(F,A);else delete A.kit.relics.frost_bind;
 /* where its ground is not made yet, nobody finds this one (gpu/relic-stomp.js: GROUND) */if(!F.world?.stomp)delete A.kit.relics.stomp;/* so far only the serpent's fight on the new renderer knows it */if(F.V.r.isWebGPURenderer&&F.him.reels)giantsBone(A);else delete A.kit.relics.giants_bone;/* its water and its arms are drawn by the new renderer only (gpu/relic-hand.js) */if(!F.V.r.isWebGPURenderer)delete A.kit.relics.hanged_hand;A.bears=new Bearing(F,A,S);groundLabels(A.bears);if(ground)await A.bears.strew(lieRelics(F,Object.keys(A.kit.relics).filter(id=>id!=='frost_bind').length,at));breaks(F,A);A.hover=new ItemHover(F,A);window.ARMS=A;/* a trial: js/hero-moves.js */if(new URLSearchParams(location.search).get('moves')==='1'&&F.V.r.isWebGPURenderer)await (await import('./hero-moves.js')).moves(F,A)});
