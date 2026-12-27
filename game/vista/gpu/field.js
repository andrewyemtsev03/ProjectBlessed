// What the burning field (js/place-field.js) has and no other place: 44,000 clumps of wheat in the wind (field-wheat.js), a ring of low fire and its smoke (field-fire.js), sparks and ash (field-embers.js), and a red moon that is the key light and wanders with the clock (below).
// main.js loads this file for the field alone and hands it to the world, as crypt.js for the crypt: prepare(g) before the first shader, then the world calls start, step and before, the renderer grow (the wheat, into the G-buffer) and tiles.
import * as THREE from 'three';import {frame,TIERS} from './frame.js';import {HOURS} from './look.js';import {Wheat,FILES as WHEAT} from './field-wheat.js';import {Blaze,Smoke,FILES as FIRE} from './field-fire.js';import {Embers,FILES as EMBERS} from './field-embers.js';
export const FILES=['thru-field','taa-field','moon-disc',...WHEAT,...FIRE,...EMBERS];
// A fight draws a little under the size of the screen and adds the frames up to it (fight-fx.js: .9). Wheat, smoke and ring besides an enemy ask for more of that here; ?full draws every pixel as everywhere. Before straw and torn earth nobody counts the looks into a shadow: fewer of them, and the frames add up
export const prepare=async g=>{if(TIERS.High.scale<1)TIERS.High.scale=.82;Object.assign(TIERS.High,{blk:3,pcf:5,cs:5,sl:1,probes:500});g.alias={thru:'thru-field','wax-none':'blaze',air:'air-field',taa:'taa-field'};await g.load(FILES)};
const V=(...a)=>new THREE.Vector3(...a),R=Math.PI/180;
/* THE CLOCK. It is always the night of the fire here; what changes is the moon and who of the two rules, the moon or the ring. Half past ten is the approved picture. Numbers as in look.js, times what place-field.js says.
   And the moon at each hour. el, az: where it hangs, degrees over the horizon and from the far side to the right. up: how high its light comes from. col, k: colour and strength of the light. disc: how bright one sees it. red: the glow in the clouds. By day it is a dull coin behind the smoke, and the light comes from the whole brown sky */
const NIGHT=[
 {h:.75, el:3.9,  az:53.5,up:35,col:[1,.47,.26],k:1.15,disc:1.05,red:.85, moon:1, sky:.95,fog:.85,grey:0,dens:.95,snow:1,exp:1,   black:1.1, fire:.96,reach:1,  soft:1,  dark:.85},
 {h:3,   el:4.1, az:55,up:47,col:[1,.62,.44],k:1.30,disc:1.15,red:.55, moon:1, sky:.80,fog:.62,grey:0,dens:.8, snow:1,exp:1,   black:1.25,fire:.86,reach:.9, soft:1,  dark:1},
 {h:5,   el:3.6,  az:57.5,up:32,col:[1,.48,.30],k:.85, disc:.9,  red:.65, moon:1, sky:1.15,fog:.95,grey:0,dens:1.1,snow:1,exp:1,  black:1.1, fire:1.0, reach:1,  soft:1.3,dark:.8},
 {h:6.4, el:1.2,  az:60,up:22,col:[1,.40,.24],k:.5,  disc:.6,  red:.7,  moon:1, sky:3.0,fog:2.0,grey:.10,dens:1.35,snow:1,exp:1, black:.8,  fire:1.0, reach:.95,soft:2,  dark:.5},
 {h:9,   el:21, az:48,up:52,col:[1,.62,.40],k:.55, disc:.22, red:.6, moon:1, sky:4.4,fog:2.7,grey:.08,dens:1.5, snow:1,exp:.92,black:.5, fire:.92,reach:.8, soft:5,  dark:.15},
 {h:15.4,el:20, az:42,up:46,col:[1,.58,.36],k:.52, disc:.22, red:.65, moon:1, sky:4.0,fog:2.5,grey:.07,dens:1.5, snow:1,exp:.93,black:.5, fire:.92,reach:.8, soft:5,  dark:.18},
 {h:17.4,el:-3, az:34,up:20,col:[1,.36,.18],k:.40, disc:.5,  red:.9,  moon:1, sky:3.0,fog:2.2,grey:.05,dens:1.5, snow:1,exp:.98,black:.7, fire:1.0, reach:.95,soft:3.5,dark:.35},
 {h:19.2,el:.2, az:38,up:18,col:[1,.25,.10],k:.72, disc:.85, red:1.25,moon:1, sky:1.7,fog:1.5,grey:0,dens:1.2, snow:1,exp:1.02,black:.9, fire:1.08,reach:1.1,soft:1.6,dark:.5},
 {h:20.8,el:1.3,az:41.5,up:22,col:[1,.32,.145],k:.9,disc:.95,red:1.12,moon:1, sky:1.2,fog:1.2,grey:0,dens:1.05,snow:1,exp:1,   black:1,   fire:1.04,reach:1.05,soft:1.2,dark:.6},
 {h:22.5,el:2.7,az:50,at:45,up:27,col:[1,.40,.20],k:1,   disc:1,   red:1,   moon:1, sky:1,  fog:1,  grey:0,dens:1,   snow:1,exp:1,   black:1,   fire:1,   reach:1,  soft:1,  dark:.7}],
 NAMES=['the dead of night','the deepest hour','before dawn','the sky turns brown','smoke before the sun','smoke before the sun','dusk','the red moon rises','night','night'];
const TABLE=NIGHT.map((q,i)=>({...HOURS[0],...q,col:undefined,name:NAMES[i]}));
const now=h=>{const n=NIGHT.length;let i=n-1;while(i>0&&NIGHT[i].h>h)i--;if(h<NIGHT[0].h)i=n-1;const a=NIGHT[i],b=NIGHT[(i+1)%n],H=(b.h-a.h+24)%24,u=((h-a.h+24)%24)/H,s=u*u*(3-2*u),m=k=>a[k]+(b[k]-a[k])*s;return{el:m('el'),az:m('az'),up:m('up'),k:m('k'),disc:m('disc'),red:m('red'),col:a.col.map((v,j)=>v+(b.col[j]-v)*s)}};
const toward=(az,el)=>V(Math.sin(az*R)*Math.cos(el*R),Math.sin(el*R),-Math.cos(az*R)*Math.cos(el*R));
export class Field{
 static weather(w){return new Embers(w)}
 constructor(w){this.w=w;const P=this.p=w.place,g=w.g,F=frame;this.hours=TABLE;this.wheat=new Wheat(w,P.wheat);this.blaze=new Blaze(w,P.blaze,P.fire);this.smoke=new Smoke(w,P.blaze,this.blaze);this.disc=g.draw('moon',['moon-disc'],{targets:['rgba16float'],blend:'over'});this.vx=this.vz=0;this.drift=[.13,.41];F.uFlake.value.set(.0016,.0016,.0020);
  w.lays.push(p=>{this.disc.use(p,{tD:w.pipe.gD});p.draw(6)});w.shine.push((p,tD)=>this.blaze.draw(p,tD));this.power=P.sun.power;this.color=P.sun.color;this.fire=[5.0,2.1,.74];this.glow=[1,.15,.07];this.pale=[.92,.84,.84,.42];this.thick=.5}
 get soil(){return true}get dull(){return true}/* what the fight throws up is earth and straw, no snow (fight-fx.js) */
 resize(){}
 // once, when everything stands: the ring has been burning for a while, and its smoke lies over the field
 start(){this.step(0,0);this.w.flush();this.smoke.warm();this.ready=true}
 step(dt,t){const w=this.w,F=frame,s=w.subject,o=w.hours.now,m=this.m=now(w.clock.hours),W=w.wind,V4=F.uWinP.value;
  // the moon as one sees it, and its light, which comes from higher up
  const see=toward(m.az,m.el),from=toward(m.az,m.up);V4.set(see.x,see.y,see.z,Math.tan(this.p.disc.size*R));if(!this.dir||this.dir.dot(from)<Math.cos(.08*R)){this.dir=from;F.uMoonDir.value.copy(from);w.eyes();this.due=true}
  /* what it throws on the ground is paler than it looks itself, or earth and wheat are nothing but orange */F.uMoonCol.value.set(...m.col.map((v,i)=>v+(this.pale[i]-v)*this.pale[3])).multiplyScalar(this.power*m.k);F.uWinA.value.set(this.glow[0],this.glow[1]*m.col[1]/.40,this.glow[2]*m.col[2]/.20,.15*m.red);this.drift[0]-=W.x*.0011*dt;this.drift[1]-=W.z*.0011*dt;F.uWinB.value.set(...this.drift,.85,.95*m.disc);
  if(s){const q=this.was??={x:s.p.x,z:s.p.z};if(dt>0){let vx=(s.p.x-q.x)/dt,vz=(s.p.z-q.z)/dt;if(Math.hypot(vx,vz)>14)vx=vz=0;const k=1-Math.exp(-dt*14);this.vx+=(vx-this.vx)*k;this.vz+=(vz-this.vz)*k;q.x=s.p.x;q.z=s.p.z}}
  const foe=w.foe?.position,B=[[0,0,.13,3.1],[9.2,1.7,.85,1.15],[-8.3,-6,.42,1.0]];if(foe&&w.foe.visible)B.unshift([foe.x,foe.z,.34,foe.y+1.9]);if(s)B.unshift([s.p.x,s.p.z,.24,s.p.y+1.7]);/* whoever is quick pushes the air before him: the wheat gives way farther off */const fv=this.fan(dt,s?.p,foe&&w.foe.visible?foe:null);this.wheat.bodies([s?[s.p.x,s.p.z,1.15+.95*Math.min(1,fv[0]/6),1.05+.25*Math.min(1,fv[0]/6)]:null,foe?[foe.x,foe.z,1.7+1.3*Math.min(1,fv[1]/7),1.25]:null]);
  const all=o.fire??1;F.uWaxC.value.set(...this.fire,.10);F.uWaxO.value.w=1;F.uWaxS.value.w=this.thick;this.blaze.step(dt,t,all,B);
  // whoever fights here is not lost behind smoke and flame: hero and enemy as standing bodies (feet, how far it opens about them), read by air-field.wgsl and blaze-draw.wgsl (open)
  if(s)F.uDraft.value.set(s.p.x,s.p.y,s.p.z,.62);if(foe&&w.foe.visible)F.uDraftV.value.set(foe.x,foe.y,foe.z,.85);else F.uDraftV.value.w=0;
  // and what covers him of the place
  if(s&&!w.fx){const p=this.q??=V(),A=F.uSeeA.value,B=F.uSeeB.value,cam=F.uP.value.elements;p.set(s.p.x,s.p.y+.1,s.p.z).applyMatrix4(F.uVPn.value);A.x=p.x*.5+.5;A.y=.5-p.y*.5;p.set(s.p.x,s.p.y+1.72,s.p.z).applyMatrix4(F.uVPn.value);B.x=p.x*.5+.5;B.y=.5-p.y*.5;const d=-p.set(s.p.x,s.p.y+.55,s.p.z).applyMatrix4(F.uV.value).z;A.z=cam[5]/cam[0];A.w=d;B.z=.62*cam[5]*.5/Math.max(d,.5);F.uSee.value.z=d>0?1:0}
  // hot air trembles over the four hearts of the fire that stand nearest to the eye
  if(this.ready&&w.view){const c=F.uCam.value,L=this.blaze.lights,H=[];for(const l of L){if(l.k<.5)continue;const d=Math.hypot(l.x-c.x,l.z-c.z);H.push([d,l])}H.sort((a,b)=>a[0]-b[0]);w.haze.length=0;for(const [d,l] of H){if(w.haze.length>3)break;if(d<3||w.haze.some(q=>Math.hypot(q.pos[0]-l.x,q.pos[2]-l.z)<3.4)||!w.view.containsPoint(this.v??=V())&&!w.view.containsPoint(this.v.set(l.x,1,l.z)))continue;w.haze.push({pos:[l.x,.1,l.z],height:1.5*l.k})}}}
 // hero and enemy near the ring: every stride there stirs up ash, and the draught of whoever is quick lifts embers out of the fire next to him. Gives back how fast the two are
 fan(dt,...B){const M=this.fans??=[0,1].map(()=>({v:0,go:0,x:0,z:0,vx:0,vz:0,far:true})),E=this.w.weather,R=this.p.fire;return M.map((m,i)=>{const p=B[i];if(!p){m.far=true;return m.v=0}if(m.far){m.far=false;m.x=p.x;m.z=p.z}if(!(dt>0))return m.v;let vx=(p.x-m.x)/dt,vz=(p.z-m.z)/dt;m.x=p.x;m.z=p.z;if(Math.hypot(vx,vz)>16)vx=vz=0;const k=1-Math.exp(-dt*12);m.vx+=(vx-m.vx)*k;m.vz+=(vz-m.vz)*k;m.v=Math.hypot(m.vx,m.vz);const h=R.hot(p.x,p.z);
   if(h<.012||m.v<1.2){m.go=0;return m.v}m.go+=m.v*dt;const step=i?.55:.9;if(m.go<step)return m.v;m.go=0;const q=R.near(p.x,p.z),hard=Math.min(1.5,.5+m.v*.13);if(i)E.throw(p.x,.03,p.z,m.vx,m.vz,Math.min(.5,h*2),hard,true);this.w.fx?.g.puff(p.x-m.vx*.05,.10,p.z-m.vz*.05,m.vx*.25,.35+Math.random()*.3,m.vz*.25,.9+Math.random()*.6,.22+.10*i,Math.min(.34,.12+h*1.6),.3);/* out of the fire itself: only where it burns, and only if he is quick */if(m.v>2.6&&q.k>.2&&q.d<2.4){const dx=q.x-p.x,dz=q.z-p.z,l=Math.hypot(dx,dz)||1;for(let n=-1;n<2;n++){const t=n*.55+Math.random()*.5-.25;E.throw(q.x-dz/l*t-dx/l*.2,.10+Math.random()*.25,q.z+dx/l*t-dz/l*.2,m.vx*.9-dx/l*.9,m.vz*.9-dz/l*.9,.95,hard*(1.3-.25*q.d/2.4),true)}}return m.v})}
 before(e,dt){this.moon(e);if(this.ready){this.smoke.step(e,dt,this.w.hours.now.fire??1)}}
 // The moon is the key light, so whoever moves has to stand in it as well: what stands still is drawn when the moon has moved on, what moves is laid over it in every picture
 moon(e){const w=this.w,g=w.g,S=w.shadows,n=w.tier.moon;if(this.size!==n){for(const t of [this.still,this.live])t?.destroy();const U=GPUTextureUsage,o={usage:U.TEXTURE_BINDING|U.RENDER_ATTACHMENT|U.COPY_SRC|U.COPY_DST};this.still=g.tex('moon still',n,n,'depth32float',o);this.live=g.tex('moon live',n,n,'depth32float',o);this.size=n;this.due=true}
  if(!S.mg)return;g.d.queue.writeBuffer(S.me,0,new Float32Array(w.moonE.elements));if(this.due){this.due=false;const p=g.pass(e,'moon still',[],{depth:g.view(this.still)});p.setPipeline(S.p.stone);p.setBindGroup(0,S.mg,[0]);S.full(p,[0,1]);p.end()}
  e.copyTextureToTexture({texture:this.still},{texture:this.live},[n,n]);const p=g.pass(e,'moon movers',[],{depth:g.view(this.live),load:true});p.setBindGroup(0,S.mg,[0]);for(const o of S.cast){let on=true;for(let m=o.m;m;m=m.parent)if(!m.visible){on=false;break}if(!on)continue;p.setPipeline(o.kind==='strip'?S.p.strip:S.p.many);p.setBindGroup(1,S.bind(o));p.setIndexBuffer(o.ib,'uint32');p.drawIndexed(o.count,o.copies||1)}p.end();if(g.was?.moon!==this.live)g.share({moon:this.live})}
 grow(e,pipe){this.wheat.grow(e,pipe)}
 tiles(){}
 get res(){return{bz:this.blaze.b,bg:this.blaze.G}}
}
