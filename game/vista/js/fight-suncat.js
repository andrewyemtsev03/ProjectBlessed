// The Sun Cat (id: suncat) in the fight: what the ground shows of it, grass, dust. Its rules and THE OWNER'S NUMBERS: suncat-rules.js. Its body: suncat.js. How they meet the fight: fight-great.js. cast, enter, Mind, Sound: as in fight-foe.js.
import {GreatMind,castGreat,enterGreat} from './fight-great.js';import {SunCat,SUNCAT,LENGTH} from './suncat-rules.js';import {SuncatSound} from './suncat-snd.js';
export {SuncatSound as Sound};
const R=Math.random,pn=()=>R()*2-1;
export const cast=o=>castGreat(o,'suncat','createSuncat');
export const enter=w=>enterGreat(w);
const K={Rules:SunCat,LENGTH,one:'suncat',falls:1.4,clip(m){const S=m.f.state,n=m.f.move;return S==='sleep'?['sleep',0,true]:S==='wake'?['wake',SUNCAT.wake]:S==='climb'?['climb',.9]:S==='stagger'?['reel',m.len]:S==='seized'?['held',0,true]:S==='die'?['die',0]:S==='wind'?[n+'_wind',m.T]:S==='strike'?[n,m.out]:[n==='leap'?'leap_rest':'rest',m.len]},guide(){return{}}};
export class Mind extends GreatMind{
 constructor(F){super(F,K);this.body.m=this.m;this.m.looks=()=>F.face}
 // it never heals: who lies down again keeps its wounds. Only a new fight finds it whole
 settle(at,back){if(back&&!this.f.dead)this.keep=true;super.settle(at,back)}
 reset(){const m=this.m;m.keep_=this.keep?{hp:m.f.hp}:null;this.keep=false;this.body.m=m;super.reset();m.keep_=null}
 mid(){return this.m.lies?.55:.95}
 crown(){const f=this.f,[x,z]=this.m.at({ahead:.4}),h=this.m.lies?1.15:1.65;return{x,z,top:f.y+h,low:f.y+h*.5,r:.5}}
 grips(){const f=this.f;return f.dead?[]:[{id:'enemy',name:'back',x:f.x,y:f.y+(this.m.lies?.6:1.15),z:f.z,nx:0,ny:1,nz:0,r:.5}]}
 // the way of its leap, and the place where it comes down
 signs(){const m=this.m,f=this.f,S=f.state,q=m.hit;if(f.move==='leap'&&q&&m.end&&(S==='wind'||S==='strike')){const y=this.arena.y(q.x,q.z)??f.y,e=m.end;this.fx.mark({x:q.x,y,z:q.z,face:q.face,half:q.half,r:0,R:q.R,p:q.p,and:{x:e.x,y:this.arena.y(e.x,e.z)??y,z:e.z,face:0,a:-Math.PI,b:Math.PI,r:0,R:e.R,spot:true,p:q.p,k:1}});this.marked=true;return}super.signs()}
 // blades and dust, low over the ground, out from it
 grass(x,z,r,n,v=1){const g=this.fx.g,y=this.arena.y(x,z)??this.f.y;for(let i=0;i<n;i++){const a=R()*6.283,s=Math.sin(a),c=Math.cos(a),q=r*(.5+R()*.6);g.bit(x+s*q,y+.05+R()*.12,z+c*q,s*(1+R()*2)*v,.3+R()*1.1*v,c*(1+R()*2)*v,.4+R()*.5,.004+R()*.007,2,.5)}}
 sand(){super.sand();const m=this.m,f=this.f;/* before the leap the grass round it lies flat */if(f.state==='wind'&&f.move==='leap'&&f.st>.15&&f.st<.75){this.grass(f.x,f.z,1.3,3,.7);if(R()<.10)this.fx.world?.trail?.press(f.x+pn()*1.1,f.z+pn()*1.1,.35,.5)}
  if(f.state==='rest'&&f.move==='leap'&&f.st<.45)this.skid(5)}
 skid(n){const f=this.f,g=this.fx.g;for(let i=0;i<n;i++){const u=pn()*.55,s=Math.sin(f.face),c=Math.cos(f.face),x=f.x+s*.7+c*u,z=f.z+c*.7-s*u,y=this.arena.y(x,z)??f.y;g.puff(x,y+.10,z,s*1.5+c*u*2,.3+R()*.7,c*1.5-s*u*2,.5+R()*.4,.16+R()*.2,.26,.3);g.bit(x,y+.05,z,s*3+pn(),.8+R()*1.6,c*3+pn(),.4+R()*.4,.005+R()*.008,2,.7)}}
 hears(k,d={}){super.hears(k,d);const f=this.f,X=this.fx;if(!f||!X)return;const shake=(v,r=18)=>{X.cam.shake=Math.max(X.cam.shake,v*this.near(r))};
  if(k==='wake'&&!this.told.suncat){this.told.suncat=1;this.hud.caption('The Sun Cat','It goes where you are not looking.',4.5)}
  else if(k==='coughs')this.snd.cue?.('coughs',{x:f.x,z:f.z,k:1});
  else if(k==='lands_'){this.snd.cue?.(d.hard?'lands':'down',{x:d.x,z:d.z,k:1});this.dust(d.x,d.z,.5,d.hard?16:9);this.grass(d.x,d.z,.6,d.hard?26:12,1.2);shake(d.hard?.55:.25)}
  else if(k==='state'&&d.s==='strike'&&d.move!=='back')shake(.3)}
 heard(n,d){if(!this.f||!this.fx)return;const at={x:d.x??this.f.x,z:d.z??this.f.z};if(n==='foot_down'){this.fx.world?.trail?.press(at.x,at.z,.13,.35);this.snd.cue?.(d.run?'runs':'step',{...at,k:d.v});if(d.run)this.grass(at.x,at.z,.15,5,1.1);return}if(n==='breathes'){if(d.asleep||d.blown>.35)this.snd.cue?.(d.in?'in':'out',{...at,k:d.asleep?.5:d.blown});return}if(n==='slides')return;super.heard(n,d)}
}
