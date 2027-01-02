// The Green Mantis (id: mantis) in the fight: what the water and the ground show of her. Her rules and THE OWNER'S NUMBERS: mantis-rules.js. Her body: mantis.js. How they meet the fight: fight-great.js. cast, enter, Mind, Sound: as in fight-foe.js.
import {GreatMind,castGreat,enterGreat} from './fight-great.js';import {Mantis,LENGTH,FEET} from './mantis-rules.js';import {MantisSound} from './mantis-own-snd.js';
import {waters} from './water-warns.js';
export {MantisSound as Sound};
const R=Math.random,TAU=Math.PI*2,WHITE=.02;
export const cast=o=>castGreat(o,'mantis','createMantis');
export const enter=w=>enterGreat(w);
const K={Rules:Mantis,LENGTH,one:'mantis',falls:1,clip(m){const S=m.f.state,n=m.f.move;return S==='sleep'?['sleep',0,true]:S==='wake'?['wake',m.W.wake]:S==='stagger'?['reel',m.len]:S==='seized'?['held',0,true]:S==='die'?['die',0]:S==='wind'?[n+'_wind',m.T]:S==='strike'?[n,m.out]:['rest',m.len]},guide(){return{}}};
export class Mind extends GreatMind{
 constructor(F){super(F,K);this.body.m=this.m;this.place_=this.arena.w?.place}
 // she never heals: who goes back into the reeds keeps her wounds, and the arm is gone. Only a new fight finds her whole
 settle(at,back){if(back&&!this.f.dead)this.keep=true;super.settle(at,back)}
 reset(){const m=this.m;m.keep_=this.keep?{hp:m.f.hp,one:m.one}:null;this.keep=false;const limb=this.body.limb;this.body.m=m;super.reset();if(m.one&&limb)this.body.limb=limb;m.keep_=null}
 mid(){return 1.5}
 crown(){const f=this.f,[x,z]=this.m.at({ahead:.9});return{x,z,top:f.y+4.1,low:f.y+2.6,r:.5}}
 grips(){const f=this.f;return f.dead?[]:[{id:'enemy',name:'back',x:f.x,y:f.y+2.05,z:f.z,nx:0,ny:1,nz:0,r:.4}]}
 // the two lanes of the scissors lie there together; when one has come down the other is left
 signs(){const m=this.m,q=m.hit,X=this.fx,f=this.f,S=f.state,on=q&&(S==='wind'||S==='strike');let mark=null;const Y=(x,z)=>this.arena.y(x,z)??f.y,L=(o,p)=>({soft:true,x:o.x,y:Y(o.x,o.z),z:o.z,face:o.face,half:o.half,r:0,R:o.R,p});
  if(on){if(q.kind==='lane'){mark=L(q,q.p);if(f.move==='cut'&&m.pair?.length>1){const o=m.pair[m.first>0?1:0],T=m.T+m.W.moves.cut.out+m.W.moves.cut2.wind;mark={...mark,k:1,and:{...L(o,Math.min(1,f.st/T)),k:1}}}}else mark={soft:true,x:q.x,y:Y(q.x,q.z),z:q.z,face:0,a:-Math.PI,b:Math.PI,r:0,R:q.R,spot:true,p:q.p}}/* in the marsh it is the water that warns */if(mark&&this.deep(q.x+Math.sin(q.face||0)*(q.kind==='lane'?1.5:0),q.z+Math.cos(q.face||0)*(q.kind==='lane'?1.5:0))>.06){const w=this.world.own?.sea?.wake,d=(x,z)=>this.deep(x,z),t=Math.min(.05,Math.max(0,f.st-(this.wt??0)));this.wt=f.st;waters(w,d,mark,t);if(mark.and)waters(w,d,mark.and,t);mark=null}else this.wt=f.st;if(mark||this.marked){X.mark(mark);this.marked=!!mark}}

 /* ---- water, mud and leaf ---- */
 deep(x,z){return this.place_?.depth?.(x,z)??0}
 splash(x,z,r,n,k=1){const y=this.arena.y(x,z)??this.f.y,d=this.deep(x,z),g=this.fx.g;if(d<.03)return super.dust(x,z,r*.6,Math.ceil(n/2));this.world.own?.sea?.wake?.drop(x,z,Math.max(.25,r),Math.min(.15,.06*k),.7*k);for(let i=0;i<n;i++){const a=R()*TAU,s=Math.sin(a),c=Math.cos(a),q=r*(.3+R()*.7),v=(.5+R()*1.4)*k;g.puff(x+s*q,y+d+.03,z+c*q,s*v,(.8+R()*2)*k,c*v,.3+R()*.3,.03+R()*.06,.5,WHITE)}}
 dust(x,z,r,n){this.splash(x,z,r,n,1)}
 // where she stands the water is never quite still: that, too, one can see
 sand(){const f=this.f,m=this.m,w=this.world.own?.sea?.wake;if(!w||f.dead)return;if((this.rip=(this.rip||0)-1/60)<0){this.rip=.55+R()*.4;const q=FEET[R()*4|0],[x,z]=m.at({side:q[1],ahead:q[2]});if(this.deep(x,z)>.03)w.drop(x,z,.18,m.asleep?.006:.010,.15)}}
 hears(k,d={}){super.hears(k,d);const f=this.f,X=this.fx;if(!f||!X)return;const shake=(v,r=20)=>{X.cam.shake=Math.max(X.cam.shake,v*this.near(r))},cue=(n,o)=>this.snd.cue?.(n,{x:f.x,z:f.z,k:1,...o});
  if(k==='wake'&&!this.told.mantis){this.told.mantis=1;this.hud.caption('The Green Mantis','The reeds sway. Two of them have stopped.',4.5)}
  else if(k==='arm'){cue('arm');shake(.6);X.cam.fv-=6}
  else if(k==='state'&&d.s==='strike'&&/cut|single/.test(d.move)){const q=this.m.hit;if(q){const s=Math.sin(q.face),c=Math.cos(q.face);for(let i=1;i<6;i++)this.splash(q.x+s*q.R*i/5.4,q.z+c*q.R*i/5.4,.3,6,.9);shake(.4)}}
  else if(k==='state'&&d.s==='rest'&&d.move==='kick'){const b=this.body.stamp;if(b){this.splash(b[0],b[1],.4,14,1);shake(.3)}}}
 heard(n,d){if(!this.f||!this.fx)return;if(n==='foot_down'){if(this.deep(d.x,d.z)>.03)this.world.own?.sea?.wake?.drop(d.x,d.z,.2,.014,.35);else this.fx.world?.trail?.press(d.x,d.z,.08,.5);this.snd.cue?.('step',{x:d.x,z:d.z,k:d.v});return}if(n==='arm'){this.splash(d.x,d.z,.6,18,1.1);this.snd.cue?.('arm_lies',{x:d.x,z:d.z,k:1});return}if(n==='stops')return;super.heard(n,d)}
}
