// The Moss Sloth (id: sloth) in the fight: what the ground shows of it, and the moss. Its rules and THE OWNER'S NUMBERS: sloth-rules.js. Its body: sloth.js. How they meet the fight: fight-great.js. cast, enter, Mind, Sound: as in fight-foe.js.
import {GreatMind,castGreat,enterGreat} from './fight-great.js';import {Sloth,LENGTH} from './sloth-rules.js';import {SlothSound} from './sloth-snd.js';
export {SlothSound as Sound};
const R=Math.random,pn=()=>R()*2-1;
export const cast=o=>castGreat(o,'sloth','createSloth');
export const enter=w=>enterGreat(w);
const K={Rules:Sloth,LENGTH,one:'sloth',falls:1,clip(m){const S=m.f.state,n=m.f.move;return S==='sleep'?['sleep',0,true]:S==='wake'?['wake',m.W.wake]:S==='stagger'?['reel',m.len]:S==='seized'?['held',0,true]:S==='die'?['die',0]:S==='wind'?[n+'_wind',m.T]:S==='strike'?[n,m.out]:['rest',m.len]},guide(){return{}}};
export class Mind extends GreatMind{
 constructor(F){super(F,K);this.body.m=this.m}
 // it never heals: who lies down again keeps its wounds, and its moss stays on the ground. Only a new fight finds it whole
 settle(at,back){if(back&&!this.f.dead)this.keep=true;super.settle(at,back)}
 reset(){const m=this.m;m.keep_=this.keep?{hp:m.f.hp}:null;this.keep=false;this.body.m=m;super.reset();m.keep_=null}
 mid(){return 1.3}
 crown(){const f=this.f,[x,z]=this.m.at({ahead:1.6}),up=/^(wind|strike)$/.test(f.state)&&/pull|mow/.test(f.move)?4.4:2.9;return{x,z,top:f.y+up,low:f.y+up*.6,r:.6}}
 grips(){const f=this.f;return f.dead?[]:[{id:'enemy',name:'back',x:f.x,y:f.y+2.1,z:f.z,nx:0,ny:1,nz:0,r:.9}]}
 // its two hands come down side by side: the way between them stays free, and one sees it
 signs(){const m=this.m,f=this.f,S=f.state;if(f.move==='pull'&&m.two&&(S==='wind'||S==='strike')){const L=m.two.map(q=>({x:q.x,y:this.arena.y(q.x,q.z)??f.y,z:q.z,face:0,a:-Math.PI,b:Math.PI,r:0,R:q.R,spot:true,p:m.hit?.p??1,k:1}));this.fx.mark({...L[0],and:L[1]});this.marked=true;return}super.signs()}
 // earth and crumbs of moss
 crumbs(x,y,z,n,v=1){const g=this.fx.g;for(let i=0;i<n;i++)g.bit(x+pn()*.3,y+pn()*.15,z+pn()*.3,pn()*1.6*v,.4+R()*1.6*v,pn()*1.6*v,.5+R()*.6,.006+R()*.014,2,.55)}
 sand(){super.sand();const m=this.m,f=this.f,b=this.body;/* moss falls off the arm that goes out to the side */if(f.state==='wind'&&/mow/.test(f.move)&&f.st>.25&&R()<.5){const l=b.limbs[m.side>0?0:1],s=Math.sin(f.face),c=Math.cos(f.face),k=.3+R()*.7,x=l.hp.x*k,z=l.hp.z*k;this.crumbs(f.x+x*c+z*s,f.y+l.hp.y,f.z-x*s+z*c,2,.3)}
  /* hair slides, and earth runs off under it */if(f.state==='wind'&&f.move==='sit'&&f.st>.5&&R()<.4){const [x,z]=m.at({ahead:-1.9,side:pn()*.8});this.crumbs(x,f.y+1.1,z,2,.3)}}
 hears(k,d={}){super.hears(k,d);const f=this.f,X=this.fx;if(!f||!X)return;const shake=(v,r=22)=>{X.cam.shake=Math.max(X.cam.shake,v*this.near(r))};
  if(k==='wake'&&!this.told.sloth){this.told.sloth=1;this.hud.caption('The Moss Sloth','One of the stones was asleep.',4.5)}
  else if(k==='state'&&d.s==='strike'&&/mow/.test(d.move))shake(.5);
  else if(k==='state'&&d.s==='rest'&&/mow/.test(d.move)){const q=this.m.at({ahead:1.4,side:-this.m.side*3.6});this.dust(q[0],q[1],.5,12)}}
 heard(n,d){if(!this.f||!this.fx)return;if(n==='moss'){this.crumbs(d.x,(this.arena.y(d.x,d.z)??this.f.y)+.1,d.z,26,.8);this.fx.world?.trail?.press(d.x,d.z,.3,.5);this.snd.cue?.('moss',{x:d.x,z:d.z,k:1});return}if(n==='sets'){this.fx.world?.trail?.press(d.x,d.z,.2,.6);this.snd.cue?.('sets',{x:d.x,z:d.z,k:d.v});return}if(n==='holds'||n==='breathes'){this.snd.cue?.(n==='holds'?'holds':d.in?'in':'out',{x:this.f.x,z:this.f.z,k:1});return}super.heard(n,d)}
}
