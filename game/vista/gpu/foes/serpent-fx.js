// Everything the renderer owes the two-headed serpent of the burning field (js/serpent.js): her lane through the wheat, frost and glow on her hide, her breath, steam, the light and the dust of her waking, what flies when she is struck, her death. field.js makes one of these as soon as somebody says world.serpent = serpent; nothing else has to be done.
// What frost, fire and steam do to the ground is worked out in js/serpent-air.js, for the fight as well as for the picture. Everything else follows from her own data and events.
//   serpent.tell('struck',null,{x,y,z, k, nx,nz, power})   the one thing a fight has to say itself: his weapon landed on her there. k: her place along herself (serpent.near(x,z) gives all of it), nx,nz: away from her hide, power 0..1.5
// The camera: the field widens the view a little while she is near (both heads belong into the picture), and much more while she wakes; he stays in its middle, and the wheel is his. rig.lens is where that happens (js/camera.js, js/fight-show.js)
import {Wear} from './serpent-wear.js';
import {frame} from '../frame.js';import {Gas,FILES as GAS} from './serpent-gas.js';import {Bits,FILES as BITS,SPARK,ICE,EARTH,DROP,RIME,ASH,LICK} from './serpent-bits.js';import {LONG} from '../../js/serpent-spine.js';import {Coat} from './serpent-coat.js';import {airOf} from '../../js/serpent-air.js';
const R=Math.random,TAU=6.2832,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},pm=()=>R()*2-1;
// her place along herself, 0 ice .. 1 fire, in the numbers a lane understands (field-lane.js): 0 leaves frost, .5 only lies there, 1 sets it alight
const mark=k=>k<.5?.5*ss(.22,.50,k):.5+.5*ss(.52,.80,k);
// how far the eye goes back: times the distance he chose, and degrees it looks flatter
const VIEW={wake:[1.0,-10.5],die:[1.18,-4],far:25,min:1,max:1.12}/* not more: he would be a speck among her coils (js/views.js, size) */;
export class SerpentFx{
 static async make(w,field,s){await w.g.load([...GAS,...BITS]);return new SerpentFx(w,field,s)}
 constructor(w,field,s){this.w=w;this.f=field;this.s=s;this.air=airOf(s,{wind:()=>w.wind});const n=Math.floor((s.count-1)/5)+1;this.lane=field.lanes.add({samples:Array.from({length:n},()=>[0,0,0,.5])});
  /* where a breath strikes: a short lane of its own, from where it touches the ground to where it ends */this.strike=['ice','fire'].map(()=>field.lanes.add({samples:[0,1,2].map(()=>[0,0,0,.5]),heavy:.4,soft:true}));
  const lamp=k=>{const l=w.lamps.find(l=>l.breath===k);if(l)l.on.position.y=-90;return{l,now:0,flash:0}};this.lamps={ice:lamp('ice'),fire:lamp('fire')};
  this.coat=new Coat(s);this.gas=new Gas(w,this);this.bits=new Bits(w);w.lays.push(p=>this.gas.drawVeil(p));w.shine.push((p,tD)=>{this.gas.drawFire(p,tD);this.bits.draw(p,tD)});
  this.t=0;this.flare=1;this.flash=0;this.shed=0;this.jolt=0;this.waves=[];this.woke=-1;this.stir=0;this.zoom=1;this.tilt=0;this.debt={};
  this.air.onEvent(e=>{if(e.name==='steam_bursts'){this.gas.pop(e.x,s.ground(e.x,e.z)+.5,e.z,1.4+e.r*.6,.45+.55*e.strength);this.jolt=Math.max(this.jolt,.18*e.strength)}});s.onEvent(e=>this[e.name]?.(e))}

 /* ---- what she tells ---- */
 tip(e,out=0){const h=this.s.heads[e];return[h.pos.x+h.dir.x*out,h.pos.y+h.dir.y*out,h.pos.z+h.dir.z*out]}
 wave(x,z,k,late=0){this.waves.push({x,z,k,r:-late*27})}
 dust(x,z,r,k,n=0){const y=this.s.ground(x,z);this.gas.pop(x,y+.35,z,r,k,1);if(n)this.bits.burst(EARTH,n,x,y+.1,z,r*.4,2.2+3*k,0,2.4+2.5*k,0,1.5,.020,y)}
 // rime and icicles come off her cold neck, n of them
 sheds(n,hard=0){const s=this.s,b=s.body;for(let i=0;i<n;i++){const q=Math.floor((.02+.30*R())*s.count)*4,r=b[q+3],a=R()*TAU,x=b[q]+Math.sin(a)*r,z=b[q+2]+Math.cos(a)*r,y=b[q+1]+pm()*r*.7,g=s.ground(x,z),big=R()<.24+.3*hard;this.bits.throw(big?ICE:RIME,x,y,z,Math.sin(a)*(.4+1.4*hard)+pm()*.3,.2+hard*1.6*R(),Math.cos(a)*(.4+1.4*hard)+pm()*.3,big?1.6+R():1.6+1.8*R(),big?.012+.030*R()*R():.006+.010*R(),g)}}
 tremble(){this.woke=0;this.shed=.35}
 ice_head_up(){this.shed=1;this.sheds(160,.6);const [x,y,z]=this.tip('ice');this.gas.pop(x,this.s.ground(x,z)+.5,z,2.6,.8,3);this.dust(x,z,2.2,.6,30);this.jolt=Math.max(this.jolt,.45)}
 ice_eyes_open(){this.lamps.ice.flash=.55}
 fire_head_up(){/* it tears itself out of its own crust: the ring answers */const [x,y,z]=this.tip('fire'),g=this.s.ground(x,z),b=this.bits;b.burst(SPARK,420,x,y+.3,z,1.1,8,0,5.5,0,2.4,.0095,g);b.burst(EARTH,70,x,y,z,1,4,0,4,0,1.7,.028,g);b.burst(ASH,120,x,y,z,1.4,4,0,3,0,3,.012,g);this.gas.pop(x,g+.4,z,2.8,.9,1);this.torn=.75;this.flash=1.35;this.lamps.fire.flash=1;this.jolt=Math.max(this.jolt,.8);this.wave(x,z,.42);this.scorch=1}
 /* as long as it tears, fire and sparks burst from all along its neck, wherever that has got to */
 tears(dt){if(!(this.torn>0))return;const s=this.s,b=s.body,k=this.torn/.75,row=q=>Math.min(s.count-1,Math.floor(q*s.count))*4;for(let i=this.rate('torn',1500*k,dt);i--;){const j=row(.84+.16*R()),r=b[j+3],a=R()*TAU,c=Math.cos(a),d=Math.sin(a);this.bits.throw(SPARK,b[j]+c*r,b[j+1]+pm()*r,b[j+2]+d*r,c*(2+7*R()),2+7*R(),d*(2+7*R()),.8+2.2*R(),.005+.009*R()*R(),s.ground(b[j],b[j+2]))}for(let i=this.rate('gout',9,dt);i--;){const j=row(.86+.12*R());this.gas.pop(b[j]+pm()*.4,Math.max(b[j+1]-.3,s.ground(b[j],b[j+2])+.4),b[j+2]+pm()*.4,1.1+.8*R(),.45+.45*k,2)}this.torn-=dt}
 fire_eyes_open(){this.lamps.fire.flash=Math.max(this.lamps.fire.flash,.55)}
 scream(){const a=this.tip('ice'),b=this.tip('fire');this.wave(a[0],a[2],1);this.wave(b[0],b[2],1,.42);this.loud=1;this.flash=1.1;this.lamps.ice.flash=1;this.lamps.fire.flash=1.1;this.jolt=1;this.sheds(120,1);const g=this.s.ground(b[0],b[2]);this.bits.burst(SPARK,260,b[0],b[1],b[2],1,7,this.s.heads.fire.dir.x*7,3,this.s.heads.fire.dir.z*7,1.8,.007,g)}
 scream_ends(){this.loud=0}
 ground_hit(e){const k=cl(e.strength??.6,0,1.4);this.jolt=Math.max(this.jolt,.65*k);this.dust(e.x,e.z,1.2+(e.r||1)*.8,.55+.45*k,Math.round(46*k));if(e.x2!==undefined){this.dust(e.x2,e.z2,1.6,.6*k,20);this.dust((e.x+e.x2)/2,(e.z+e.z2)/2,1.6,.6*k,20)}if(k>.6)this.wave(e.x,e.z,.30*k);const h=e.head&&this.s.heads[e.head];if(!h)return;const g=this.s.ground(e.x,e.z);if(h.e)this.bits.burst(SPARK,90,e.x,g+.3,e.z,.6,5,0,3,0,1.4,.007,g);else this.bits.burst(ICE,60,e.x,g+.3,e.z,.6,4.5,0,2.6,0,1.6,.020,g)}
 dying(){this.wave(0,0,.5);this.flash=.9;this.jolt=.8}
 /* each has the other by the throat: ice bursts from one neck and fire from the other, and where they mix it steams */
 bite_each_other(){const a=this.tip('ice'),b=this.tip('fire'),B=this.bits,g=this.s.ground(a[0],a[2]);this.jolt=1;this.wave((a[0]+b[0])/2,(a[2]+b[2])/2,.6);this.lamps.fire.flash=1.1;this.lamps.ice.flash=.9;this.gas.pop(...a,1.8,1,2);this.gas.pop(...b,1.9,1,3);this.gas.pop((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,2.6,1,0);B.burst(SPARK,420,...a,.6,8,0,3,0,2,.008,g);B.burst(DROP,60,...a,.4,4,0,3,0,1.8,.022,g);B.burst(ICE,120,...b,.6,6,0,3,0,1.9,.024,g);B.burst(RIME,160,...b,.8,4,0,2,0,2,.012,g)}
 /* the frost runs up her from one end and the fire from the other */
 dies(dt){const s=this.s;if(s.state!=='die')return;const b=s.body,[ice,fire]=s.front,at=z=>{const j=cl(Math.round(z/LONG*(s.count-1)),0,s.count-1)*4;return[b[j],b[j+1],b[j+2],b[j+3]]},B=this.bits,gone=ss(9.5,7.5,s.bt);
  if(ice>.2&&ice<LONG){const [x,y,z,r]=at(ice),g=s.ground(x,z);for(let i=this.rate('rimes',240*gone,dt);i--;){const a=R()*TAU;B.throw(R()<.25?ICE:RIME,x+Math.cos(a)*r+pm()*.3,y+Math.abs(Math.sin(a))*r,z+Math.sin(a)*r+pm()*.3,Math.cos(a)*(1+2*R()),.6+2*R(),Math.sin(a)*(1+2*R()),1.2+R(),.007+.016*R()*R(),g)}for(let i=this.rate('chill',4*gone,dt);i--;)this.gas.pop(x,y+.3,z,1.5,.42,3)}
  if(fire<LONG-.2&&fire>0){const [x,y,z,r]=at(fire),g=s.ground(x,z);for(let i=this.rate('burns',420*gone,dt);i--;){const a=R()*TAU;B.throw(R()<.1?ASH:SPARK,x+Math.cos(a)*r+pm()*.4,y+Math.abs(Math.sin(a))*r,z+Math.sin(a)*r+pm()*.4,Math.cos(a)*2*R()+pm(),1.5+3.5*R(),Math.sin(a)*2*R()+pm(),1.4+1.8*R(),.005+.008*R()*R(),g)}for(let i=this.rate('flares',7*gone,dt);i--;)this.gas.pop(x+pm()*.5,y+r*.6,z+pm()*.5,1.2+.5*R(),.75,2)}}
 falls({line,strength}){this.impact?.drop();
  this.impact=this.f.lanes.add({samples:line.map(p=>[p.x,p.z,1,.5]),heavy:strength,t:0});
  for(const p of line)this.dust(p.x,p.z,2.3,strength,Math.round(24*strength))}
 falls_still(){const s=this.s,b=s.body;for(const q of [.1,.35,.6,.88]){const j=Math.floor(q*s.count)*4;this.dust(b[j],b[j+2],3,.8,30)}this.wave(b[0],b[2],.4);this.jolt=1}
 recoils(e){if(e.head==='ice')this.sheds(26,.7);else this.crown(SPARK,120,1)}
 // she shakes her crown, scale on scale: rime and splinters fly out of the one, sparks out of the other
 rattle(e){if(e.head==='ice'){this.crown(RIME,110,.7);this.crown(ICE,34,.7);const h=this.s.heads.ice.pos;this.gas.pop(h.x,h.y,h.z,1.5,.34,3)}else if(this.s.skin?.bald){this.crown(ASH,120,.7);this.crown(SPARK,36,.7)}else{this.crown(SPARK,190,.9);this.crown(LICK,16,.6)}}
 /* n of something out of the crown of a head, the upper half of it more than the lower. hard 0..1: how fast */
 crown(kind,n,hard=0){const s=this.s,b=s.body,e=kind===ICE||kind===RIME?0:1,h=s.heads[e],c=s.count-1,v=h.go||[0,0,0];for(let i=0;i<n;i++){const k=.030+.052*R(),j=Math.round((e?1-k:k)*c)*4,m=(j/4+(e?-2:2))*4,x=b[m]-b[j],y=b[m+1]-b[j+1],z=b[m+2]-b[j+2],l=Math.hypot(x,y,z)||1,q=[x/l,y/l,z/l]/* away from the snout, along her neck */,f=Math.hypot(q[0],q[2])||1,w=[q[2]/f,0,-q[0]/f],u=[w[1]*q[2]-w[2]*q[1],w[2]*q[0]-w[0]*q[2],w[0]*q[1]-w[1]*q[0]],sg=u[1]<0?-1:1,a=pm()*(1.25+.5*R()),C=Math.cos(a)*sg,D=Math.sin(a),o=[0,1,2].map(t=>w[t]*D+u[t]*C),r=b[j+3]*(kind===LICK?.90+.32*R():1.02+.42*R()),p=[b[j]+o[0]*r+q[0]*.35,b[j+1]+o[1]*r+q[1]*.35,b[j+2]+o[2]*r+q[2]*.35],g=s.ground(b[j],b[j+2]),t=(.4+R())*(kind===LICK?.5+hard:.6+5*hard),V=[0,1,2].map(i=>o[i]*t+q[i]*t*.6+v[i]*(kind===LICK?.45:.3));
  if(kind===LICK)this.bits.throw(LICK,...p,V[0]*.5,V[1]*.5+.2,V[2]*.5,.26+.34*R(),(.11+.16*R())*(1+1.1*this.stir*this.stir),g);else if(kind===SPARK)this.bits.throw(SPARK,...p,V[0]+pm()*.6,V[1]+.9+1.6*R(),V[2]+pm()*.6,.8+1.7*R(),.0045+.0075*R()*R(),g);else this.bits.throw(kind,...p,V[0]+pm()*.4,V[1]+.5,V[2]+pm()*.4,1.4+R(),kind===ICE?.010+.018*R():.007+.010*R(),g)}}
 // Her burning crown: from the front and from behind one sees little else of her. It smoulders as long as she is awake; before she strikes, while she strikes and when she cries it stands in flames. How much of that: stir 0..1. (Not one of her events: those have names of their own, and 'burns' is one of them)
 glows(dt){if(this.s.skin?.bald)return;/* the burnt head carries no crown */const s=this.s,h=s.heads.fire,S=s.state,A=h.act,up=S==='wake'||S==='fight'?h.eye:0,to=S==='die'?.5*(s.front[2]??1)*h.eye:up*Math.min(1,.30+.14*s.anger+(A==='bite'||A==='threat'||A==='slam'||A==='breath'?.45:A==='stun'?-.22:0)+.55*h.throat+.4*h.rattle);this.stir+=(to-this.stir)*(1-Math.exp(-dt*(to>this.stir?7:1.8)));const p=[h.pos.x,h.pos.y,h.pos.z],w=this.was;if(w&&dt>0)h.go=p.map((v,i)=>cl((v-w[i])/dt,-24,24));this.was=p;const k=this.stir;if(k<.02)return;for(const [n,kind,rate] of [['lick',LICK,44+190*k*k],['fleck',SPARK,40*k+230*k*k]]){const c=this.rate(n,rate*Math.min(1,k*4),dt);if(c)this.crown(kind,c,kind===LICK?.25*k:.35*k)}
  /* and while there is fire in her mouth anyway, true flames: they cost nothing more then */if(k>.6&&this.gas.fire>0)for(let i=this.rate('mane',7*k,dt);i--;){const b=s.body,j=Math.round((1-.045-.035*R())*(s.count-1))*4,g=s.ground(b[j],b[j+2]);this.gas.pop(b[j]+pm()*b[j+3]*.7,Math.max(b[j+1]+b[j+3]*(.5+.4*R()),g+.5),b[j+2]+pm()*b[j+3]*.7,.62+.34*R(),.36+.22*k,2)}}
 // his weapon has landed on her
 struck(e){const k=e.k??.5,p=e.power??1,nx=e.nx||0,nz=e.nz||0,y=e.y??1.2,g=this.s.ground(e.x,e.z),ice=ss(.52,.36,k),hot=ss(.52,.66,k),b=this.bits;if(ice>0){b.burst(ICE,Math.round(120*p*ice),e.x,y,e.z,.16,5,nx*4.5,2.6,nz*4.5,1.6,.015,g);b.burst(RIME,Math.round(130*p*ice),e.x,y,e.z,.25,3,nx*2.5,1,nz*2.5,1.6,.013,g);this.gas.pop(e.x+nx*.4,y,e.z+nz*.4,1.1,.62*p*ice,3)}if(hot>0){b.burst(SPARK,Math.round(150*p*hot),e.x,y,e.z,.12,6,nx*6,3,nz*6,1.5,.0075,g);b.burst(DROP,Math.round(12*p*hot),e.x,y,e.z,.1,2.5,nx*2.5,2,nz*2.5,1.4,.020,g);this.gas.pop(e.x+nx*.3,y,e.z+nz*.3,.7,.34*p*hot,2);this.lamps.fire.flash=Math.max(this.lamps.fire.flash,0)}
  if(ice<.6&&hot<.6){b.burst(EARTH,Math.round(16*p),e.x,y,e.z,.12,3.5,nx*3,2,nz*3,1.2,.014,g);this.gas.pop(e.x+nx*.3,y,e.z+nz*.3,.8,.30*p,0)}}

 /* ---- time ---- */
 // so many of something a second, one by one
 rate(n,k,dt){const d=(this.debt[n]||0)+k*dt,c=Math.floor(d);this.debt[n]=d-c;return Math.min(c,40)}
 // two great lights go with her heads: with the breath of fire, which hangs where the jet has got to and throws shadows, and with the cold of the other mouth
 // over the nearest of her that burns, as seen from him
 hot(){const s=this.s,b=s.body,h=s.hero;let m=1e9,o=null;for(let i=Math.floor((s.count-1)*.64);i<s.count;i+=3){const d=Math.hypot(b[i*4]-h.x,b[i*4+2]-h.z);if(d<m){m=d;o=i*4}}return[b[o],b[o+1]+b[o+3]+1.9,b[o+2]]}
 light(dt){const s=this.s,live=s.state!=='sleep'&&s.state!=='dead';for(const e of ['ice','fire']){const L=this.lamps[e],l=L.l,h=s.heads[e],j=this.air.jet[e];L.flash*=Math.exp(-dt*(e==='ice'?.75:1.15));if(!l)continue;const on=j.to>j.from+.3,f=e==='fire',far=Math.min(1,(j.to-j.from)/5);let k=(on?(j.on?j.k:.6)*far*(f?1:.42):0)+L.flash*.7+(live?h.throat*h.jaw*(f?.62:.16)+(f?(h.jaw>.3?.30*h.jaw*this.stir:0):.035*h.eye):0);const /* out in the wheat, where the ring does not reach, the burning half of her lights the fight herself */out=f&&live&&!on?ss(15,21,Math.hypot(s.hero.x,s.hero.z))*.55:0,hot=out>k?this.hot():null;if(hot)k=out;L.now+=(k-L.now)*(1-Math.exp(-dt*(k>L.now?14:5)));const q=l.on.position;if(L.now>.012){const a=on?j.from+(j.to-j.from)*(f?.45:.62):0,x=on?j.x+j.dx*a:hot?hot[0]:h.mouth.x+h.dir.x*.9,z=on?j.z+j.dz*a:hot?hot[2]:h.mouth.z+h.dir.z*.9,y=on?Math.max(j.y+j.dy*a,j.g+1.5):hot?hot[1]:h.mouth.y,n=q.y<-50?1:1-Math.exp(-dt*(hot?4:16));q.set(q.x+(x-q.x)*n,q.y+(y-q.y)*n,q.z+(z-q.z)*n)}else if(L.now<.008)q.y=-90;/* frost is white, and only its shadows are blue */if(!f)l.color=[.64,.80,1];l.up=L.now*(f?1:1.8);l.on.updateMatrixWorld()}}
 // what comes off her all the time
 loses(dt){this.tears(dt);this.dies(dt);this.glows(dt);const s=this.s,b=s.body,B=this.bits,S=s.state,awake=S!=='sleep'&&S!=='dead',die=S==='die'||S==='dead',near=Math.hypot(s.hero.x-this.at0[0],s.hero.z-this.at0[1])<46;if(!near)return;
  this.shed*=Math.exp(-dt*.42);for(let i=this.rate('shed',(awake?14:3)+150*this.shed,dt);i--;)this.sheds(1,this.shed*.5);
  /* embers out of her cracks, more where she slides fast */const heat=s.heat*(s.front[2]??1);for(let i=this.rate('ember',(awake?46:7)*heat+170*(this.scorch||0),dt);i--;){const q=Math.floor((.62+.36*R())*s.count),j=q*4,v=s.speed[q]||0,a=R()*TAU,r=b[j+3],up=Math.abs(Math.sin(a));B.throw(SPARK,b[j]+Math.cos(a)*r,b[j+1]+up*r*.8,b[j+2]+pm()*r,pm()*.8,.8+1.6*R()+v*.15,pm()*.8,1.2+1.8*R(),.0035+.0045*R()*R(),s.ground(b[j],b[j+2]))}this.scorch=(this.scorch||0)*Math.exp(-dt*1.1);
  if(!die&&awake&&!s.skin?.bald)for(const f of s.heads.fire.fangs){const h=s.heads.fire,g=s.ground(f.x,f.z);for(let i=this.rate('drop'+(f===h.fangs[0]),(2.2+9*h.jaw+10*h.throat),dt);i--;)B.throw(DROP,f.x+pm()*.03,f.y,f.z+pm()*.03,pm()*.15,-.2,pm()*.15,.9+.8*R(),.012+.016*R()*R(),g)}
  const j=this.air.jet.fire;if(j.to>j.from+1)for(let i=this.rate('jet',150,dt);i--;){const l=j.from+(j.to-j.from)*R(),w=this.air.wide(j,l*Math.hypot(j.dx,j.dz)),x=j.x+j.dx*l+pm()*w*.8,z=j.z+j.dz*l+pm()*w*.8,y=Math.max(j.y+j.dy*l,j.g+.4)+pm()*.4;B.throw(SPARK,x,y,z,j.dx*(9+9*R())+pm()*3,1+4*R(),j.dz*(9+9*R())+pm()*3,.7+1.6*R(),.005+.006*R()*R(),j.g)}
  const c=this.air.jet.ice;if(c.to>c.from+.4)this.hail(c,dt)}
 // Fine facets follow the descending core, then fan out at the foot of the jet.
 // Both kinds tumble and take their colour from the existing lights in serpent-bits.
 hail(j,dt){const f=Math.hypot(j.dx,j.dz)||1,dx=j.dx/f,dz=j.dz/f,len=j.to-j.from;
  for(let i=this.rate('hail',340*cl(len/4)*(j.on?j.k:.8),dt);i--;){
   const l=(j.from+len*R()*.86)*f,w=this.air.wide(j,l),h=this.air.lies(j,l),land=ss(1.7,.42,h);
   const across=pm()*.82,side=across*w,x=j.x+dx*l+dz*side,z=j.z+dz*l-dx*side,g=this.s.ground(x,z);
   const y=g+h+pm()*Math.min(.58,w*.55)*(1-.54*land),speed=8+R()*3-4*land,fan=across*(1.6+land)+pm()*.55;
   const vy=j.dy/f*speed*(1-land)+land*(.35+R()*1.3)+pm()*.55;
   this.bits.throw(R()<.37?ICE:RIME,x,y,z,dx*speed+dz*fan,vy,dz*speed-dx*fan,.32+.43*R(),.006+.009*R()*R(),g)
  }}
 // hot air trembles over her burning neck and head
 haze(L){const s=this.s,b=s.body;if(s.state==='dead')return;for(const k of s.state==='sleep'?[.80]:[.955,.84]){const j=Math.floor(k*(s.count-1))*4;L.push({pos:[b[j],b[j+1]+.2,b[j+2]],height:1.7*(.4+.6*cl(s.heat))})}}
 // the cry: two rings that run out over the field
 cry(dt){const W=this.waves=this.waves.filter(w=>(w.r+=27*dt)<58);for(const w of this.waves)if(!w.told&&w.r>=0&&w.k>.7){w.told=true;const n=70;for(let i=0;i<n;i++){const a=i/n*TAU+R()*.1,x=w.x+Math.sin(a)*3,z=w.z+Math.cos(a)*3,g=this.s.ground(x,z);this.bits.throw(R()<.5?EARTH:ASH,x,g+.1,z,Math.sin(a)*(9+9*R()),1.5+3*R(),Math.cos(a)*(9+9*R()),1.4+R(),.012+.012*R(),g)}}const L=W.filter(w=>w.r>0).slice(-2);[frame.uShock,frame.uShockB].forEach((u,i)=>{const w=L[i];if(w)u.value.set(w.x,w.z,w.r,w.k*ss(58,34,w.r));else u.value.set(0,0,0,0)});
  /* the flames of the ring rear up when it reaches them */let up=0;for(const w of W){const d=Math.hypot(w.x,w.z),b=w.r-13.5;if(b>-2-d)up=Math.max(up,w.k*Math.exp(-Math.max(b,0)*.045))}this.flash*=Math.exp(-dt*.55);const S=this.s.state,to=(S==='dead'?.72:1)+1.0*Math.max(this.flash*.75,up*.8)+(S==='sleep'||S==='dead'?0:.10*this.s.anger);this.flare+=(to-this.flare)*(1-Math.exp(-dt*(to>this.flare?6:1.6)))}
 /* once the field knows its bodies */
 after(dt,t){this.cry(dt);this.loses(dt);if(this.w.subject&&this.s.affliction)(this.wear??=new Wear(this.w.subject)).step(this,dt,t);this.bits.flush();this.eye(dt)}
 step(dt,t){const s=this.s,b=s.body,A=this.air,h=s.hero,d=q=>Math.hypot(q.pos.x-h.x,q.pos.z-h.z),n=d(s.heads.ice)<d(s.heads.fire)?s.heads.ice:s.heads.fire;A.step();this.coat.u.crown.value=this.stir;this.coat.step(dt);this.at={x:n.pos.x,y:s.ground(n.pos.x,n.pos.z),z:n.pos.z};const m=(s.count>>1)*4;this.at0=[b[m],b[m+2]];this.light(dt);if(this.woke>=0)this.woke+=dt;
  this.jolt*=Math.exp(-dt*2.6);this.gas.dust=cl(s.shiver*.9+(this.loud||0)*.3)*(s.state==='wake'||s.state==='die'?1:.35);
  // A short outward push along the fallen neck. Neutral lane, no frost or embers.
  const I=this.impact;if(I){I.t+=dt;if(I.t>.35||s.state!=='die'&&s.state!=='dead'){I.drop();this.impact=null}
   else for(const q of I.samples)q[2]=1+1.6*I.heavy*ss(0,.22,I.t)}
  /* she is as heavy as she is: what lies on the ground presses the wheat flat, what is raised leaves it standing */this.lane.samples.forEach((q,i)=>{const j=Math.min(s.count-1,i*5),x=b[j*4],z=b[j*4+2],r=b[j*4+3],g=s.ground(x,z),k=j/(s.count-1),low=b[j*4+1]-r-g<.5&&j>3&&j<s.count-4;q[0]=x;q[1]=z;q[2]=low?r*1.06:0;const v=mark(k);q[3]=s.state==='sleep'?Math.min(v,.62):v});this.lane.off=!s.root.visible;
  this.strike.forEach((L,e)=>{const n=e?'fire':'ice',j=A.jet[n];L.off=!(j.to>j.from+.5);if(L.off)return;const f=Math.hypot(j.dx,j.dz)||1,dx=j.dx/f,dz=j.dz/f,hit=j.dy<0?(j.y-j.g-.9)/-j.dy*f:99,a=Math.max(j.from*f,hit),z=j.to*f;L.samples.forEach((q,i)=>{const l=a+(z-a)*(.12+.80*i/2);q[0]=j.x+dx*l;q[1]=j.z+dz*l;q[2]=z>a+.8?A.wide(j,l)*.72:0;q[3]=e})})}

 /* ---- the eye ---- */
 // He stays in the middle. The eye goes back, along the line it stands on, as far as both heads need, and in the waking further, and flatter, so that they rise against the sky
 eye(dt){const rig=globalThis.VISTA?.rig;if(!rig)return;if(!this.lensF)rig.lens=this.lensF=(c,o)=>this.lens(c,o,rig);if(!(dt>0))return;const s=this.s,S=s.state,h=s.hero,near=Math.hypot(h.x-this.at.x,h.z-this.at.z);let [k,p]=[1,0];if(S==='wake')[k,p]=VIEW.wake;else if(S==='die'||S==='dead'&&near<18)[k,p]=VIEW.die;else if(S==='fight'&&near<26){k=this.fits()}
  /* back quickly, in again slowly: it must not pump */const q=1-Math.exp(-dt*(S==='wake'?.95:k>this.zoom?.9:.35));this.zoom+=(k-this.zoom)*q;this.tilt+=(p-this.tilt)*q}
 // the least that shows both heads, if there is such a distance
 fits(){const c=this.cam;if(!c)return VIEW.min;const {o,u,r}=c,tv=Math.tan(c.fov*Math.PI/360),th=tv*c.aspect,f=[-u[0],-u[1],-u[2]],l=Math.hypot(f[0],f[2])||1,x=[-f[2]/l,0,f[0]/l],y=[-f[1]*f[0]/l,l,-f[1]*f[2]/l];for(let k=VIEW.min;k<=VIEW.max;k+=.06){let ok=true;for(const h of this.s.heads){const d=[h.pos.x-o.x-u[0]*r*k,h.pos.y+.4-o.y-u[1]*r*k,h.pos.z-o.z-u[2]*r*k],z=d[0]*f[0]+d[1]*f[1]+d[2]*f[2],X=d[0]*x[0]+d[2]*x[2],Y=d[0]*y[0]+d[1]*y[1]+d[2]*y[2];if(z<2||Math.abs(X)>z*th*.86-.8||Math.abs(Y)>z*tv*.88-.6){ok=false;break}}if(ok)return k}/* one is behind him or far off: then the eye does not run after it */return 1.06}
 // c: the camera where the game has set it, o: what it looks at
 lens(c,o,rig){const W=this.w.own.wheat;if(W)W.lean=cl(-this.tilt/10);const v=c.position.clone().sub(o),r=v.length();if(r<.01)return;const w=v.clone().divideScalar(r);this.cam={o:o.clone(),u:w.toArray(),r,fov:c.fov,aspect:c.aspect};const a=Math.asin(cl(w.y,-1,1))+this.tilt*Math.PI/180,yaw=Math.atan2(w.x,w.z),R1=Math.max(r,Math.min(r*this.zoom,VIEW.far));c.position.set(Math.sin(yaw)*Math.cos(a),Math.sin(a),Math.cos(yaw)*Math.cos(a)).multiplyScalar(R1).add(o);const g=this.s.ground(c.position.x,c.position.z)+1.6;if(c.position.y<g)c.position.y=g;c.lookAt(o);
  /* the ground trembles, unless he has switched that off (key B in a fight) */const quake=Math.min(1,Math.max(this.s.shiver*.30,this.jolt*this.jolt,(this.loud||0)*.42));if(quake>.004&&this.shakes()){const T=rig.time*29,q=(a,b)=>Math.sin(T*a+b)*.6+Math.sin(T*a*1.71+b*2.3)*.4;c.position.x+=q(1,1)*.085*quake;c.position.y+=q(1.13,4)*.075*quake;c.rotation.z+=q(.9,7)*.011*quake;c.rotation.x+=q(1.21,2)*.006*quake}}
 shakes(){if(!(this.ask-->0)){this.ask=30;this.shake=(new URLSearchParams(location.search).get('shake')??localStorage.getItem('vista-shake'))!=='0'}return this.shake}

 /* ---- on the card, in every picture ---- */
 sim(e,dt){this.gas.step(e,dt)}
 look(e,t,w,h){this.gas.look(e,t,w,h)}
}
