// Everything the renderer owes the two-headed serpent of the burning field (js/serpent.js): her lane through the wheat, frost and glow on her hide, her breath, steam, the light and the dust of her waking, her death. field.js makes one of these as soon as somebody says world.serpent = serpent; nothing else has to be done.
// What frost, fire and steam do to the ground is worked out in js/serpent-air.js, for the fight as well as for the picture.
import {frame} from '../frame.js';import {Gas,FILES as GAS} from './serpent-gas.js';import {airOf} from '../../js/serpent-air.js';
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
// her place along herself, 0 ice .. 1 fire, in the numbers a lane understands (field-lane.js): 0 leaves frost, .5 only lies there, 1 sets it alight
const mark=k=>k<.5?.5*ss(.22,.50,k):.5+.5*ss(.52,.80,k);
export class SerpentFx{
 static async make(w,field,s){await w.g.load(GAS);return new SerpentFx(w,field,s)}
 constructor(w,field,s){this.w=w;this.f=field;this.s=s;this.air=airOf(s,{wind:()=>w.wind});const n=Math.floor((s.count-1)/5)+1;this.lane=field.lanes.add({samples:Array.from({length:n},()=>[0,0,0,.5])});
  /* where a breath strikes: a short lane of its own, from where it touches the ground to where it ends */this.strike=['ice','fire'].map(()=>field.lanes.add({samples:[0,1,2].map(()=>[0,0,0,.5]),heavy:.4}));
  this.lamp=w.lamps.find(l=>l.breath);this.glow=0;if(this.lamp)this.lamp.on.position.y=-90;
  this.gas=new Gas(w,this);w.lays.push(p=>this.gas.drawVeil(p));w.shine.push((p,tD)=>this.gas.drawFire(p,tD));s.air=this.air;this.air.onEvent(e=>{if(e.name==='steam_bursts')this.gas.pop(e.x,s.ground(e.x,e.z)+.5,e.z,1.4+e.r*.6,.45+.55*e.strength)})}
 // on the card, in every picture: what she breathes
 sim(e,dt){this.gas.step(e,dt)}
 look(e,t,w,h){this.gas.look(e,t,w,h)}
 /* once the field knows its bodies */after(dt,t){}
 // a breath of fire is a great moving light: it hangs where the jet has got to, over the ground, and throws shadows
 light(dt){const l=this.lamp;if(!l)return;const j=this.air.jet.fire,on=j.to>j.from+.3,k=on?(j.on?j.k:.6)*Math.min(1,(j.to-j.from)/5):0;this.glow+=(k-this.glow)*(1-Math.exp(-dt*(k>this.glow?14:5)));if(on){const a=j.from+(j.to-j.from)*.45,x=j.x+j.dx*a,z=j.z+j.dz*a,y=Math.max(j.y+j.dy*a,j.g+1.5),q=l.on.position,e=this.glow<.05?1:1-Math.exp(-dt*16);q.set(q.x+(x-q.x)*e,q.y+(y-q.y)*e,q.z+(z-q.z)*e)}else if(this.glow<.01)l.on.position.y=-90;l.up=this.glow;l.on.updateMatrixWorld()}
 step(dt,t){this.light(dt);const s=this.s,b=s.body,A=this.air,h=s.hero,d=q=>Math.hypot(q.pos.x-h.x,q.pos.z-h.z),n=d(s.heads.ice)<d(s.heads.fire)?s.heads.ice:s.heads.fire;A.step();this.at={x:n.pos.x,y:s.ground(n.pos.x,n.pos.z),z:n.pos.z};
  /* she is as heavy as she is: what lies on the ground presses the wheat flat, what is raised leaves it standing */this.lane.samples.forEach((q,i)=>{const j=Math.min(s.count-1,i*5),x=b[j*4],z=b[j*4+2],r=b[j*4+3],g=s.ground(x,z),k=j/(s.count-1),low=b[j*4+1]-r-g<.5&&j>3&&j<s.count-4;q[0]=x;q[1]=z;q[2]=low?r*1.06:0;const v=mark(k);q[3]=s.state==='sleep'?Math.min(v,.62):v});this.lane.off=!s.root.visible;
  this.strike.forEach((L,e)=>{const n=e?'fire':'ice',j=A.jet[n];L.off=!(j.to>j.from+.5);if(L.off)return;const f=Math.hypot(j.dx,j.dz)||1,dx=j.dx/f,dz=j.dz/f,hit=j.dy<0?(j.y-j.g-.9)/-j.dy*f:99,a=Math.max(j.from*f,hit),z=j.to*f;L.samples.forEach((q,i)=>{const l=a+(z-a)*(.12+.80*i/2);q[0]=j.x+dx*l;q[1]=j.z+dz*l;q[2]=z>a+.8?A.wide(j,l)*.72:0;q[3]=e})})}
}
