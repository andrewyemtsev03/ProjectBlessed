// The Night Hunter (id: nighthunter) in the fight: his clips, his ferns as things a blade can cut, and what flies when it does. His rules and THE OWNER'S NUMBERS: hunter-rules.js. How they meet the fight: fight-great.js. cast, enter, Mind, Sound: as in fight-foe.js.
// A PLACE may say where his ferns stand: place.hunterFerns=[{x,z,yaw}], at most five, the first one he sleeps in and his spot on it. Else they are laid round his spot (LAID), each only where the ground is free
import {GreatMind,castGreat,enterGreat} from './fight-great.js';import {Hunter,LENGTH} from './hunter-rules.js';import {HunterSound} from './hunter-own-snd.js';import {stage} from './fight-cast.js';import {prime} from './fight-fx.js';
export {HunterSound as Sound};
const R=Math.random,pn=()=>R()*2-1,hyp=Math.hypot;
/* seen from his spot the way he looks, metres: to his left, ahead; turned (proposal) */
const LAID=[[0,0,0],[-6.6,3.4,1.1],[6.9,2.9,2.3],[-4.3,10.3,3.9],[5.0,9.9,5.2]];
export const cast=async o=>{const L=await castGreat(o,'hunter','createHunter');for(const b of stage.enemy.bodies)b.root.traverse(m=>{if(m.isMesh){m.userData.dynamic=true;m.frustumCulled=false}});return L};
export const enter=w=>{enterGreat(w);for(const b of stage.enemy.bodies)prime(w,b.root)};
const K={Rules:Hunter,LENGTH,one:'hunter',falls:0,like:{turn_l:'idle',turn_r:'idle'},
 // [clip, seconds the rules want it to last (0: as it is), loop, fade]
 clip(m){const S=m.f.state,n=m.f.move,in_=m.hid>=0;if(S==='sleep')return[in_||!m.ferns.length?'hide':'rest',0,true];if(S==='wake')return['peeks',m.W.wake];if(S==='fetch')return['fetch',m.len];if(S==='stagger')return['reel',m.len];if(S==='seized')return['held',0,true];if(S==='die')return['die',0];if(S==='wind')return[n==='spear'&&!m.hand?'again_wind':n==='spear'&&m.again_?'again_wind':n+'_wind',m.T];if(S==='strike')return[n,m.out];return[n==='spear'?in_?'spear_sinks':'spear_rest':n+'_rest',m.len]},
 guide(){return{at:null}}};
export class Mind extends GreatMind{
 constructor(F){super(F,K);this.body.m=this.m;const A=this.arena,P=A.w.place;
  this.m.H.ferns=home=>{const [x,z,a]=home,s=Math.sin(a),c=Math.cos(a),n=this.body.ferns.length;if(P.hunterFerns)return P.hunterFerns.slice(0,n);return LAID.slice(0,n).map(([u,w,y])=>({x:x+c*u+s*w,z:z-s*u+c*w,yaw:a+y})).filter(q=>A.on(q.x,q.z,.5))}}
 // he never heals: who goes back into his fern keeps his wounds, and what is cut is cut. Only a new fight finds him and his glade whole
 settle(at,back){if(back&&!this.f.dead)this.keep=true;super.settle(at,back)}
 reset(){const m=this.m,k=this.keep;this.keep=false;if(k)m.keep_={hp:m.f.hp};else m.whole();this.body.m=m;super.reset();m.keep_=null}
 homeward(){return this.m.bare&&this.m.ferns.length?super.homeward():true}
 // in a fern he keeps still, whichever way he looks; out of it he runs low from one to the next
 plays(){const m=this.m,f=this.f;m.again_=!!m.linked_;if(f.state==='hunt'){const k=m.hid>=0?'hide':m.to>=0?'run':null;if(k){if(this.now!==k)this.act(k,0,true);this.calm=true;this.gait=k;this.ran='hunt';return}}super.plays()}

 /* ---- whom a blow can meet: him, in a fern only from close by, and every fern that stands ---- */
 targets(){const m=this.m,p=this.pos,f=this.f,L=m.hid>=0&&hyp(p.x-f.x,p.z-f.z)>2.9&&f.state!=='wind'&&f.state!=='strike'&&f.state!=='rest'?[]:super.targets();if(!f.dead)for(const q of m.ferns)if(!q.cut&&hyp(q.x-p.x,q.z-p.z)<7)L.push({id:'fern'+q.i,light:true,plant:true,x:q.x,y:f.y,z:q.z,r:.55,h:.95,hp:q.hp,max:m.W.ferns.hp,open:true,hurt:b=>this.mows(q,b.dmg,b.way),burn:d=>this.mows(q,d),parried(){},thrown(){}});return L}
 mows(q,dmg,way=[0,0]){if(q.cut)return;const l=hyp(...way)||1,y=this.f.y;this.body.chaff.burst(q.x,y+.6,q.z,7,{r:.5,out:1,up:2.2,vx:way[0]/l*2.2,vz:way[1]/l*2.2});this.m.cutFern(q.i,dmg)}
 fern_(id){return/^fern/.test(id||'')?this.m.ferns[+id.slice(4)]:null}
 /* the ice takes a fern whole */ices(id){const q=this.fern_(id);if(q)return this.mows(q,999);super.ices(id)}melts(id){if(!this.fern_(id))super.melts(id)}thaws(id){if(!this.fern_(id))super.thaws(id)}
 lives(id){const q=this.fern_(id);return q?!q.cut:!this.f.dead}
 kin(){return['enemy']}
 grips(){const f=this.f;return f.dead||this.m.hid>=0?[]:[{id:'enemy',name:'back',x:f.x,y:f.y+1.45,z:f.z,nx:0,ny:1,nz:0,r:.36}]}
 mid(){return this.m.hid>=0?.8:1.25}
 crown(){const f=this.f;return{x:f.x,z:f.z,top:f.y+2.2,low:f.y+1.2,r:.5}}

 /* ---- leaf and dust ---- */
 puff(x,y,z,vx,vy,vz,size,life,a=.5){const A=this.fx.world?.weather;if(A?.puff)A.puff(x,y,z,vx,vy,vz,size,life,a,-1);else this.fx.g.puff(x,y,z,vx,vy,vz,life,size*.5,a*.4,.3)}
 cloud(x,z,n,out){const y=this.arena.y(x,z)??this.f.y;for(let i=0;i<n;i++){const a=i/n*6.283+pn()*.3,v=out*(.4+R()*.8);this.puff(x+Math.sin(a)*.3,y+.2+R()*.7,z+Math.cos(a)*.3,Math.sin(a)*v,.25+R()*.7,Math.cos(a)*v,.45+R()*.5,.9+R()*.8,.62)}}
 dust(x,z,r,n){void r;void n;this.cloud(x,z,6,.8)}
 // where he runs the litter flies up behind him; and before he throws, the blade catches the sun
 sand(){const m=this.m,f=this.f,v=hyp(f.vx,f.vz),dt=1/60;if(v>3&&m.hid<0&&R()<v*dt*2.2){this.body.chaff.burst(f.x-Math.sin(f.face)*.3,f.y+.06,f.z-Math.cos(f.face)*.3,1+(R()<.4),{r:.18,out:.5,up:1.5});if(R()<.4)this.puff(f.x,f.y+.1,f.z,pn()*.3,.3,pn()*.3,.25+R()*.2,.6+R()*.4,.35)}
  if(f.state==='wind'&&f.move==='spear'&&f.st>m.T*.42){const t=this.body.tip,k=(f.st/m.T-.42)/.58;if(R()<.35+.5*k)this.fx.g.bit(t.x,t.y,t.z,0,0,0,.10+R()*.08,.010+.012*k,3,1)}}
 hears(k,d={}){super.hears(k,d);const f=this.f,X=this.fx,B=this.body;if(!f||!X)return;const shake=(v,r=20)=>{X.cam.shake=Math.max(X.cam.shake,v*this.near(r))},cue=(n,o)=>this.snd.cue?.(n,{x:f.x,z:f.z,k:1,...o});
  if(k==='state'){this.m.linked_=d.s==='wind'&&d.linked&&d.move==='spear'||d.s!=='wind'&&this.m.linked_}
  if(k==='wake'&&!this.told.hunter){this.told.hunter=1;this.hud.caption('The Night Hunter','One of these ferns is not a fern.',4.5)}
  else if(k==='throws'){B.chaff.burst(f.x,f.y+.9,f.z,6,{r:.5,out:1,up:1.4,vx:Math.sin(f.face)*2.5,vz:Math.cos(f.face)*2.5});cue('throws')}
  else if(k==='sticks'){B.chaff.burst(d.x,(this.arena.y(d.x,d.z)??f.y)+.05,d.z,7,{r:.12,out:1.2,up:2.4});this.cloud(d.x,d.z,4,.7);shake(.25);cue('sticks',{x:d.x,z:d.z})}
  else if(k==='plucks'){B.chaff.burst(d.x,(this.arena.y(d.x,d.z)??f.y)+.05,d.z,4,{r:.1,out:.8,up:1.8});cue('plucks')}
  else if(k==='leaves'||k==='hides'){const q=this.m.ferns[d.i];B.chaff.burst(q.x,f.y+.5,q.z,k==='hides'?7:5,{r:.7,out:.9,up:1.6});cue(k,{x:q.x,z:q.z})}
  else if(k==='leaf')cue('leaf',{x:d.x,z:d.z});
  else if(k==='fells'){B.chaff.burst(d.x,f.y+.5,d.z,16,{r:.8,out:1.6,up:2.2});shake(d.him?.5:.2);cue('fells',{x:d.x,z:d.z});if(d.him){this.fx.cam.fv-=6}}}
 heard(n,d){if(!this.f||!this.fx)return;const f=this.f,B=this.body;if(n==='foot_down'){this.fx.world?.trail?.press(d.x,d.z,.16,.4);this.snd.cue?.('step',{x:d.x,z:d.z,k:(d?.v??.5)});return}
  if(n==='scatters'){/* a handful up and round him, and the dust of the litter */const s=Math.sin(f.face),c=Math.cos(f.face);B.chaff.burst(f.x+s*.3,f.y+1.2,f.z+c*.3,24,{r:.35,out:2.6,up:2.6});this.cloud(f.x,f.z,13,1.5);return this.snd.cue?.(n,{x:f.x,z:f.z,k:1})}
  super.heard(n,d)}
}
