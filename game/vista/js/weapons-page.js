// The page to try the weapons on (gpu-weapons.html). The fight is fight.js as it is; weapons-fight.js puts the weapons into its hero's hands. Here is what belongs to this page alone:
// the things on the ground and in his hands, two figures of straw and sacking to strike, the keys Q, E and F, and what stands on the glass. Everything is joined to the renderer through World.join; no shader, no renderer in here.
import * as THREE from 'three';
import {surface} from './material.js';import {block,lathe,tube,at,smooth,n3} from './kit.js';import {mergeGeometries} from '../lib/addons/utils/BufferGeometryUtils.js';
import {stage} from './fight-cast.js';import {arm} from './weapons-fight.js';
const $=s=>document.querySelector(s),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),R=Math.random,pn=()=>R()*2-1,TAU=Math.PI*2;
// where everything is: the landing before the bridge, lit by its lanterns, out of sight of whoever sleeps at the shrine. x, z, and which way it lies or looks
const SPOT={hero:[6.9,4.55,-2.2],lie:{torch:[6.15,4.75,.6],longsword:[7.6,5.1,2.2],dagger:[[8.55,4.6,.4],[8.95,5.3,1.1]]},figures:[[3.9,1.5],[6.2,2.62]]};

/* ---- bodies ---- */
const merged=(m,...g)=>{const q=new THREE.Mesh(mergeGeometries(g.flat().map(x=>{x=x.index?x.toNonIndexed():x;for(const k in x.attributes)if(!['position','normal','uv'].includes(k))x.deleteAttribute(k);return x})),m);q.userData.dynamic=true;return q};
const bend=(g,f)=>{const p=g.attributes.position,v=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);f(v);p.setXYZ(i,v.x,v.y,v.z)}return smooth(g)};
// A thief of straw: sacking over a stake, a hood pulled down, arms bound along a crossbar. He is struck and swings back; nothing brings him down
class Figure{
 constructor(id,x,z,y,yaw,mats){this.id=id;this.x=x;this.z=z;this.y=y;this.r=.30;this.h=1.95;this.yaw=yaw;this.max=this.hp=300;this.open=false;this.rest=9;this.s=[0,0,0];this.v=[0,0,0];this.show=0;this.seed=x*3.1;const r=this.root=new THREE.Group();r.position.set(x,y,z);const S=this.seed,fold=(v,k,f=8)=>{const a=Math.atan2(v.x,v.z),q=1+k*(.55*Math.sin(a*f+n3(a*2,S,v.y*3,3)*5)+.5*(n3(v.x*9+S,v.y*7,v.z*9,5)-.5)*2);v.x*=q;v.z*=q};
  const {wood,sack,hood,rope,straw,iron}=mats,sway=this.sway=new THREE.Group(),top=this.top=new THREE.Group();r.add(sway);sway.add(top);
  sway.add(merged(wood,at(block(.105,2.05,.10,{r:.018,bump:.010,bow:.03,seed:3+x|0,wood:true}),0,.80,-.10),at(block(.30,.09,.28,{r:.03,bump:.02,seed:8}),0,.03,-.08,0,.4,0),at(block(.09,.75,.08,{r:.015,bump:.008,seed:5,wood:true}),.17,.26,-.02,.12,0,.55)));
  // the body: wider at the shoulders, drawn in by the ropes, frayed below
  top.add(merged(wood,at(block(1.22,.075,.075,{r:.014,bump:.008,bow:.02,seed:11,wood:true}),0,1.38,-.05,0,0,.045)));
  top.add(merged(sack,bend(lathe([[.13,.56],[.215,.58],[.225,.70],[.205,.84],[.178,.95],[.205,1.05],[.235,1.20],[.225,1.36],[.150,1.47],[.07,1.53],[0,1.54]],110),v=>{fold(v,.15*(1-cl((v.y-1.35)/.2)*.6),11);v.multiplyScalar(1+.05*(n3(v.x*16+S,v.y*13,v.z*16,6)-.5));v.z*=.80;if(v.y<.62)v.y-=.12*n3(Math.atan2(v.x,v.z)*3,S,1,8);v.x+=.02*Math.sin(v.y*5+S)}),
   ...[1,-1].map(s=>bend(at(lathe([[.060,-.46],[.095,-.44],[.085,-.28],[.100,-.12],[.125,.04],[.09,.12],[0,.14]],32),0,0,0,0,0,s*-1.52),v=>{v.x+=s*.0;const k=Math.abs(v.x);v.y+=1.36-.05*Math.sin(k*5)+.03*(n3(v.x*8+S,v.y*8,v.z*8,2)-.5)+s*v.x*0;v.y+=v.x*.045;v.z=v.z*.85-.03;v.x+=s*.12}))));
  // the head: a sack stuffed round and tied off, sunk onto one shoulder
  const side=Math.sin(S*3)>0?1:-1;top.add(merged(hood,bend(lathe([[.060,-.10],[.085,-.07],[.070,-.045],[.100,-.02],[.128,.05],[.133,.12],[.118,.19],[.078,.24],[.030,.262],[0,.265]],56),v=>{fold(v,.13,6);v.multiplyScalar(.95+.16*(n3(v.x*11+S,v.y*11,v.z*11,4)-.5));const k=cl((v.y+.1)/.36);v.z+=.03+k*.12;v.y-=k*k*.05;v.x+=side*.10*k*k;v.y+=1.57})));
  const wind=(y,rx,n,t)=>tube(Array.from({length:n*12+1},(_,i)=>{const a=i/12*TAU,q=1+.03*Math.sin(i*2.1+S);return[Math.sin(a)*rx*q,y+i/12*t+.012*Math.sin(a*2+S),Math.cos(a)*rx*.83*q]}),.0125,n*20,6);top.add(merged(rope,wind(.905,.200,3,.030),wind(1.50,.100,2,.026),...[1,-1].map(s=>at(wind(0,.088,3,.026),s*.46,1.355+s*.02,-.03,0,0,Math.PI/2))));
  // straw where the sacking is torn
  const blades=[];for(let i=0;i<150;i++){const w=i%5,a=R()*TAU,l=.07+R()*.12,g=new THREE.PlaneGeometry(.0055,l);g.translate(0,l/2,0);if(w<2)at(g,(w?1:-1)*(.58+R()*.03),1.36+(w?.03:-.03)+pn()*.05,-.03+pn()*.05,pn()*.7,R()*3,(w?-1:1)*(1.57+pn()*.55));else if(w<4)at(g,Math.sin(a)*.19,.58+R()*.03,Math.cos(a)*.15,Math.PI+pn()*.5,a,pn()*.5);else at(g,Math.sin(a)*.08,1.46+R()*.04,.02+Math.cos(a)*.08,Math.cos(a)*1.1,0,-Math.sin(a)*1.1);blades.push(g)}top.add(merged(straw,...blades));
  // whoever was here before left this in him
  const nail=at(lathe([[0,-.22],[.006,-.2],[.008,0],[.020,.004],[.020,.014],[0,.018]],10),-.07,1.17,.20,Math.PI/2-.25,0,.12);top.add(merged(iron,nail));r.rotation.y=yaw;r.traverse(m=>{if(m.isMesh){m.frustumCulled=false}})}
 hurt(b){this.push(b.way,b.weight*(b.crit?1.5:1));this.take(b.dmg)}
 take(d){this.hp=Math.max(0,this.hp-d);this.rest=0;this.show=1}
 push([x,z],k){const c=Math.cos(this.yaw),s=Math.sin(this.yaw),l=Math.hypot(x,z)||1,lx=(x*c-z*s)/l,lz=(x*s+z*c)/l;this.v[0]+=lz*3.6*k;this.v[2]-=lx*3.6*k;this.v[1]+=lx*2.4*k}
 step(dt,gust){this.rest+=dt;if(this.rest>2.6)this.hp=Math.min(this.max,this.hp+dt*this.max*1.4);if(this.rest>4)this.show=0;const t=this.t=(this.t||0)+dt,w=[.012+.03*gust,.02*gust*Math.sin(t*1.7+this.seed),.02*gust*Math.sin(t*2.3+this.seed*2)];const n=Math.max(1,Math.ceil(dt/.008)),h=dt/n;for(let j=0;j<n;j++)for(let i=0;i<3;i++){this.v[i]+=((w[i]-this.s[i])*(i===1?120:170)-this.v[i]*6.2)*h;this.s[i]=cl(this.s[i]+this.v[i]*h,-.5,.5)}
  /* the stake stands in frozen ground and gives a little; what is bound to it swings further */this.sway.rotation.set(this.s[0]*.35,0,this.s[2]*.35);this.top.rotation.set(this.s[0]*.75,this.s[1],this.s[2]*.75)}
}

async function boot(){while(!window.FIGHT?.ready){if($('#load.bad'))return;await new Promise(r=>setTimeout(r,40))}
 const F=FIGHT,X=VISTA,W=X.world,A=stage.ctx.assets,hero=F.hero,arena=F.arena,y=(x,z)=>arena.y(x,z)??0;
 F.spots={first:SPOT.hero,again:SPOT.hero};F.reset(SPOT.hero);
 const arms=await arm(F,{}),H=arms.hands,[linen,iron,rock]=await Promise.all([A.set('rough_linen'),A.set('rust_coarse_01'),A.set('rock_face_03')]);

 /* ---- the figures ---- */
 const cloth={...linen,scale:.42,normalScale:1.9,rough:.95,glaze:0,porous:.35,film:.2,vary:1.1,cloth:.4,detail:{map:linen.normal,scale:5,strength:.6}},mats={sack:surface({...cloth,tint:[.165,.118,.078],snow:.5}),hood:surface({...cloth,tint:[.115,.082,.060],snow:.55}),wood:surface({...rock,scale:.5,tint:[.20,.145,.11],saturation:.5,normalScale:1.1,rough:.95,snow:.6,glaze:.3,porous:.5,vary:.6}),rope:surface({...cloth,scale:.1,tint:[.12,.085,.055],snow:.35}),straw:surface({tint:[.30,.20,.085],rough:.85,snow:.1,glaze:0,porous:.2,film:0,vary:.7,doubleSided:true,foliage:.3}),iron:surface({...iron,scale:.2,tint:[.12,.10,.09],metal:.7,rough:.7,snow:.2,glaze:0})};
 for(const [i,[x,z]] of SPOT.figures.entries()){const f=new Figure('figure'+(i+1),x,z,y(x,z),Math.atan2(SPOT.hero[0]-x,SPOT.hero[1]-z)+(i?.25:-.2),mats);arms.marks.push(f);W.join(f);arena.sol.push([x,z,f.r])}
 /* ---- the things ---- */
 for(const [id,l] of Object.entries(SPOT.lie))for(const [x,z,yaw] of Array.isArray(l[0])?l:[l])await arms.put(id,{x,z,yaw});

 /* ---- straw and sacking under steel. The sounds are the wheel's oak, the sword's and the pole's ---- */
 arms.bring('oak',3,'fight/wheel/oak','wav',0);arms.bring('straw',3,'fight/crow/crowhit','wav',0);arms.bring('clink',9,'chain_clink_0','mp3');
 arms.on((k,b)=>{if(k==='hit'){number(b.target,b.dmg,b.crit?'crit':'',b.p);tally(b);if(b.target==='foe')return;const g=F.fx.g,[px,py,pz]=b.p,l=Math.hypot(...b.way)||1,x=b.way[0]/l,z=b.way[1]/l,w=b.weight,C=b.crit,cam=F.fx.cam;
   for(let i=0;i<(C?52:26)*(.5+w*.5);i++){const v=.6+R()*4;g.bit(px+pn()*.12,py+pn()*.2,pz+pn()*.12,x*v+pn()*1.3,.4+R()*2.8,z*v+pn()*1.3,.7+R()*1.1,.007+R()*.005,4,1.1)}for(let i=0;i<8*w;i++)g.puff(px+pn()*.1,py+pn()*.15,pz+pn()*.1,x*(.8+R()*1.4)+pn()*.4,.2+R()*.5,z*(.8+R()*1.4)+pn()*.4,.5+R()*.4,.09+R()*.11,.26);for(let i=0;i<14;i++)g.bit(px+pn()*.2,py+.2+R()*.3,pz+pn()*.2,x*R()*2+pn(),.4+R()*1.4,z*R()*2+pn(),.6+R()*.6,.004+R()*.004,0,1);
   if(b.burn)for(let i=0;i<46;i++){const v=1+R()*4.5;g.bit(px+pn()*.08,py+pn()*.1,pz+pn()*.08,x*v+pn()*1.6,.4+R()*3.2,z*v+pn()*1.6,.3+R()*.8,.003+R()*.003,1,1.2)}
   F.fx.spark=Math.max(F.fx.spark,b.burn?1.1:C?.8:.35);stage.hitAt.position.set(px+(F.pos.x-px)*.35,py+.25,pz+(F.pos.z-pz)*.35);cam.shake=Math.max(cam.shake,(C?.58:.32)*(.45+.55*w));cam.fv-=(C?14:7)*(.4+.6*w);F.snd.play('straw',{w:.05,g:.55+.35*w,r:1.25-.25*w});F.snd.play('oak',{w:.08,g:.35+.5*w,r:1.18-.2*w+(b.strike.dir>0?.03:-.03)});if(C)F.snd.play('crit',{w:.10,g:.7})}
  else if(k==='burn'){const m=q=>q==='foe'?[F.f.x,F.f.y+1.3,F.f.z]:(f=>[f.x,f.y+1.3,f.z])(arms.marks.find(f=>f.id===q));number(b.target,b.dmg,'fire',m(b.target));tally({...b,strike:null})}
  else if(k==='took'){F.snd.play(b.took.id==='torch'?'flare':'clink',{g:b.took.id==='torch'?.9:1.1,w:.05,r:b.took.id==='dagger'?1.25:.9});if(b.took.id==='torch'){const p=arms.way(b.hand).tip;for(let i=0;i<40;i++)F.fx.g.bit(p[0]+pn()*.06,p[1]+pn()*.06,p[2]+pn()*.06,pn()*1.3,.8+R()*2.6,pn()*1.3,.3+R()*.8,.003+R()*.003,1,1.1)}write()}
  else if(k==='laid'){if(b.thing.id==='torch'){F.snd.play('flare',{g:.6,w:.05,r:.8});const a=arms.lying.torch.position;for(let i=0;i<30;i++)F.fx.g.bit(a.x+pn()*.08,a.y-.15,a.z+pn()*.08,pn()*1.6,.4+R()*1.8,pn()*1.6,.3+R()*.7,.003+R()*.003,1,1.1)}else F.snd.play('clink',{g:.8,w:.05,r:.8});write()}
  else if(k==='grip'){if(b.ok)F.snd.play('clink',{g:.6,w:.04,r:.75});else flash(H.l.thing?'l':'r','no');write()}
  else if(k==='empty')flash(b,'no');else if(k==='swing'){flash(b.hand,'go');beat(b)}});

 /* ---- keys. Q and F mean something else in gpu/main.js (quality, pictures a second), so they are caught before it hears them; the quality is on X here. All others are those of gpu-fight.html: N and shift N the hour, T stops time ---- */
 const down={l:0,r:0};const key=e=>{const c=e.code;const h=c==='KeyQ'?'l':c==='KeyE'?'r':null;if(!h&&c!=='KeyF'&&c!=='KeyX')return;if(e.ctrlKey||e.metaKey||e.altKey)return;e.stopImmediatePropagation();if(e.repeat)return;if(c==='KeyX'){const a=Object.keys(X.TIERS);X.setTier(a[(a.indexOf($('#tier').textContent)+1)%a.length]);return}if(F.paused||F.fallen)return;if(c==='KeyF')return void arms.soon(()=>arms.grip());
   /* an empty hand takes at once. A full one: let go of soon it swaps, held it lays down */if(H[h].thing||H.two)down[h]=1e-3;else arms.soon(()=>arms.take(h))};const up=h=>{if(down[h]&&H.near(F.pos)[h])arms.soon(()=>arms.take(h));down[h]=0};addEventListener('keydown',key,true);addEventListener('keyup',e=>{if(e.code==='KeyQ')up('l');if(e.code==='KeyE')up('r')},true);addEventListener('blur',()=>{down.l=down.r=0});

 /* ---- on the glass ---- */
 const slot={l:$('#hands .slot.l'),r:$('#hands .slot.r')},btn={l:$('#hands .mouse .l'),r:$('#hands .mouse .r')},tags=$('#tags'),tag=new Map(),kit=H.kit.weapons;
 const flash=(h,c)=>{const s=slot[h];s.classList.remove('go','no');void s.offsetWidth;s.classList.add(c);clearTimeout(s.w);s.w=setTimeout(()=>s.classList.remove(c),c==='no'?380:150);if(c==='go'){btn[h].classList.add('go');clearTimeout(btn[h].w);btn[h].w=setTimeout(()=>btn[h].classList.remove('go'),110)}};
 const MOVES={longsword:'slash, back stroke',torch:'swing, fire',dagger:'stab, stab, lunge'};
 const write=()=>{const two=H.two&&kit[H.two];for(const h of ['l','r']){const t=H[h].thing,s=slot[h],n=two?two.of?kit[two.of].name:two.name:t?kit[t.id].name:'Empty hand';s.classList.toggle('none',!two&&!t);s.children[1].textContent=n;s.children[2].textContent=two?(h==='l'?'both hands: cleave':'both hands: thrust'):t?MOVES[t.id]:h==='l'&&H.can2()?'F: both hands on the sword':h==='l'?'left hand':'right hand'}
  $('#how').innerHTML='<b>Left click</b> left hand, <b>right click</b> right hand<br><kbd>Q</kbd> take up with the left <kbd>E</kbd> with the right, hold to lay down<br>'+(H.can2()||H.two?`<kbd>F</kbd> ${H.two?'one hand again':'both hands on the sword'}<br>`:'')+'<kbd>WASD</kbd> run <kbd>space</kbd> roll'};
 const eye=V(),onGlass=(x,y,z)=>{eye.set(x,y,z).project(F.rig.cam);return eye.z<1?[(eye.x*.5+.5)*innerWidth,(.5-eye.y*.5)*innerHeight]:null},nums=[];
 const number=(who,n,c,p)=>{const d=document.createElement('div');d.className='num '+c;d.textContent=n;tags.append(d);nums.push({d,p:[p[0]+pn()*.16,p[1]+.35+R()*.1,p[2]],t:0,x:pn()*18,T:c==='crit'?1:.75});if(nums.length>24)nums.shift().d.remove()};
 const bars=arms.marks.map(m=>{const d=document.createElement('div');d.className='wood';d.innerHTML='<i></i>';tags.append(d);return{m,d}});
 // how quickly he strikes and what it does, over the last seconds: for tuning
 let swings=[],harm=[],shown=0;const beat=s=>{/* after a pause it is counted anew */if(swings.length&&F.clock-swings.at(-1).t>1.3){swings=[];harm=[]}swings.push({t:F.clock,h:s.hand});},tally=b=>{harm.push({t:F.clock,d:b.dmg})},pace=()=>{const T=F.clock;swings=swings.filter(q=>T-q.t<4);harm=harm.filter(q=>T-q.t<4);const el=$('#pace');if(swings.length<3){if(T-shown>2.5)el.style.opacity=0;return}shown=T;const L=Math.max(1,T-Math.min(swings[0].t,harm[0]?.t??1e9)),n=swings.length,alt=swings.filter((q,i)=>i&&q.h!==swings[i-1].h).length/(n-1);el.style.opacity=1;el.innerHTML=`<b>${((n-1)/Math.max(.3,swings[n-1].t-swings[0].t)).toFixed(1)}</b> strikes a second, ${alt>.75?'hand after hand':alt<.25?'one hand':'mixed'}<br><b>${Math.round(harm.reduce((s,q)=>s+q.d,0)/L)}</b> harm a second`};
 const glass=raw=>{const near=F.fallen?{l:null,r:null}:H.near(F.pos);for(const t of H.things){let g=tag.get(t.uid);const L=near.l===t,E=near.r===t,on=!!t.at&&(L||E);if(!g&&!on)continue;if(!g){g=document.createElement('div');g.className='tag';tags.append(g);tag.set(t.uid,g)}g.classList.toggle('on',on);if(!on)continue;const s=(L?`<kbd>Q</kbd><em>${H.l.thing?'swap left':'left hand'}</em>`:'')+(E?`<kbd>E</kbd><em>${H.r.thing?'swap right':'right hand'}</em>`:'');const html=`<b>${kit[t.id].name}</b><span>${s}</span>`;if(g.html!==html)g.innerHTML=g.html=html;const p=onGlass(t.at.x,t.at.y,t.at.z);/* under the thing, so that it never lies over him */if(p)g.style.transform=`translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px) translate(-50%,16px)`}
  for(const h of ['l','r']){if(down[h]){down[h]+=raw;if(down[h]>.40){down[h]=0;arms.soon(()=>arms.lay(h))}}slot[h].children[0].style.transform=`scaleX(${down[h]?cl((down[h]-.08)/.32):0})`}
  for(const {m,d} of bars){d.style.opacity=m.show;d.children[0].style.transform=`scaleX(${(m.hp/m.max).toFixed(3)})`;if(m.show){const p=onGlass(m.x,m.y+2.05,m.z);if(p)d.style.transform=`translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`}}
  for(const n of nums){n.t+=raw;const k=n.t/n.T,p=onGlass(...n.p);if(p)n.d.style.transform=`translate(${(p[0]+n.x*k).toFixed(1)}px,${(p[1]-46*(1-(1-cl(k))**2)).toFixed(1)}px) translate(-50%,-50%)`;n.d.style.opacity=cl((1-k)*2.4)}while(nums.length&&nums[0].t>nums[0].T)nums.shift().d.remove();for(let i=nums.length;i--;)if(nums[i].t>nums[i].T)nums.splice(i,1)[0].d.remove();pace()};
 // once a frame, after the rules and before the picture
 const st=F.step;F.step=(raw,...a)=>{st.call(F,raw,...a);if(!(raw>0)||F.paused)return;const dt=F.stop>0?raw*.12:raw;for(const m of arms.marks)m.step(dt,W.wind.gust(m.x,m.z));for(const f of arms.marks)f.root.updateMatrixWorld(true);glass(raw)};
 write();document.body.classList.add('armed');window.ARMS=Object.assign(arms,{ready:true,SPOT});void V}
boot().catch(e=>{console.error(e);const l=$('#load');l.classList.remove('gone');l.classList.add('bad');l.querySelector('p').textContent='The weapons could not be brought out: '+e.message});
