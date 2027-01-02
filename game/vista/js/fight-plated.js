// The Plated One (id: plated) in the fight: what the ground shows of it, mud, plates. Its rules and THE OWNER'S NUMBERS: plated-rules.js. Its body: plated.js. How they meet the fight: fight-great.js. cast, enter, Mind, Sound: as in fight-foe.js.
import {GreatMind,castGreat,enterGreat} from './fight-great.js';import {Plated,PLATED,LENGTH} from './plated-rules.js';import {PlatedSound} from './plated-snd.js';
export {PlatedSound as Sound};
const R=Math.random,pn=()=>R()*2-1;
export const cast=o=>castGreat(o,'plated','createPlated');
export const enter=w=>enterGreat(w);
const K={Rules:Plated,LENGTH,one:'plated',falls:2,clip(m){const S=m.f.state,n=m.f.move;return S==='sleep'?['sleep',0,true]:S==='wake'?['wake',PLATED.wake]:S==='stagger'?['reel',m.len]:S==='seized'?['held',0,true]:S==='die'?['die',0]:S==='wind'?[n+'_wind',m.T]:S==='strike'?[n,m.out]:['rest',m.len]},guide(){return{}}};
export class Mind extends GreatMind{
 constructor(F){super(F,K);this.body.m=this.m}
 // it never heals: who coils up again keeps its wounds, and its plates stay where they fell. Only a new fight finds it whole
 settle(at,back){if(back&&!this.f.dead)this.keep=true;super.settle(at,back)}
 reset(){const m=this.m,b=this.body,k=this.keep,fell=k?b.r.map(r=>r.fell):null;m.keep_=k?{hp:m.f.hp,lost:m.lost,worn:m.worn,T:m.P.map(p=>[p[0],p[1]])}:null;this.keep=false;b.m=m;super.reset();m.keep_=null;if(fell)b.r.forEach((r,i)=>r.fell=fell[i])}
 mid(){return .62}
 met(b,q){this.m.wears(q.id,b.dmg);super.met(b,q)}
 crown(){const m=this.m,f=this.f,y=f.y+m.hu;return{x:m.hx,z:m.hz,top:y+1.1,low:y+.5,r:.45}}
 grips(){const m=this.m,f=this.f;return f.dead?[]:[5,13,22,31].filter(i=>m.U[i]<.9).map(i=>({id:'body',name:'ring'+i,x:m.P[i][0],y:f.y+.85,z:m.P[i][1],nx:0,ny:1,nz:0,r:.42}))}
 // wet earth, thrown low
 mud(x,z,n,v=1){const g=this.fx.g,y=this.arena.y(x,z)??this.f.y;for(let i=0;i<n;i++)g.bit(x+pn()*.3,y+.04,z+pn()*.3,pn()*2.2*v,.5+R()*2*v,pn()*2.2*v,.35+R()*.5,.005+R()*.011,2,.55)}
 sand(){super.sand();const m=this.m,f=this.f,S=f.state;/* it ploughs the ground as it runs round him and draws tight */if(f.move==='ring'&&(S==='wind'||S==='strike'))for(let k=0;k<3;k++){const p=m.P[R()*36|0];this.mud(p[0]+pn()*.3,p[1]+pn()*.3,2,S==='strike'?1.1:.8);if(R()<.3)this.fx.world?.trail?.press(p[0],p[1],.28,.5)}
  /* what hangs over him drips */if(S==='wind'&&f.move==='head'&&f.st>.3&&R()<.5)this.fx.g.bit(m.hx+pn()*.25,f.y+m.hu+.3,m.hz+pn()*.25,pn()*.2,-.4,pn()*.2,.6,.006+R()*.006,2,.5)}
 hears(k,d={}){super.hears(k,d);const f=this.f,X=this.fx;if(!f||!X)return;const shake=(v,r=20)=>{X.cam.shake=Math.max(X.cam.shake,v*this.near(r))};
  if(k==='wake'&&!this.told.plated){this.told.plated=1;this.hud.caption('The Plated One','Look for the gap.',4.5)}
  else if(k==='shuts'){this.snd.cue?.('shuts',{x:d.x,z:d.z,k:1});shake(.9);for(const p of this.m.P)if(R()<.5)this.mud(p[0],p[1],5,1)}
  else if(k==='claps'){const p=this.m.P[d.i];this.snd.cue?.('claps',{x:p[0],z:p[1],k:1});shake(.45);this.mud(p[0]+Math.sin(this.m.out_)*.6,p[1]+Math.cos(this.m.out_)*.6,18,1.1)}
  else if(k==='breaks'){const p=this.m.P[[7,20,32][d.row]];this.snd.cue?.('breaks',{x:p[0],z:p[1],k:1});shake(1.1,26);this.F.stop=Math.max(this.F.stop||0,.10)}}
 heard(n,d){if(!this.f||!this.fx)return;if(n==='feet'){this.snd.cue?.('feet',{x:d.x,z:d.z,k:d.k});if(R()<.35)this.mud(d.x+pn()*.3,d.z+pn()*.3,2,.5*d.k);return}if(n==='plate'){this.snd.cue?.('plate',{x:d.x,z:d.z,k:d.k});this.mud(d.x,d.z,5,.6);return}super.heard(n,d)}
}
