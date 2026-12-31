// The Club-tail (id: clubtail) in the fight: its clips, what its body cannot know by itself, and its words. Its rules: clubtail-rules.js. How they meet the fight: fight-great.js. cast, enter, Mind, Sound: as in fight-foe.js.
import {GreatMind,GreatVoice,castGreat,enterGreat,own} from './fight-great.js';import {Clubtail,LENGTH} from './clubtail-rules.js';import {cl} from './great-rules.js';
export let Sound=GreatVoice;
export async function cast(o){Sound=(await own('./clubtail-sound.js'))?.ClubtailSound||GreatVoice;return castGreat(o,'clubtail','createClubtail')}
export const enter=enterGreat;
const lr=m=>m.side>0?'_l':'_r';
const K={Rules:Clubtail,LENGTH,one:'clubtail',bulk:[[0,1.3],[-1.4,1.1],[1.6,1]],
 clip(m){const S=m.f.state,n=m.f.move,M=m.W.moves;if(S==='sleep')return['graze',0,true,.6];if(S==='warn')return m.beat<0?[m.see({x:m.look?.[0]??0,z:m.look?.[1]??0}).back>0?'turn_l':'turn_r',0,true,.2]:m.beat<m.W.alarm.sec?['warn',m.W.alarm.sec,false,.15]:['idle',0,true,.25];if(S==='dazed')return['dazed',0,true,.08];if(S==='sag'||S==='stagger')return['sag',m.len,false,.06];if(S==='seized')return['held',0,true,.15];if(S==='die')return['die',0,false,.10];const two=n==='sweep'||n==='drop'?lr(m):'';
  if(n==='hunker')return S==='wind'?['hunker_in',m.T,false,.12]:S==='strike'?['hunker',0,true,.1]:['hunker_out',m.len,false,.1];if(S==='wind')return[n+'_wind'+two,m.T,false,.12];if(S==='strike')return[n+two,n==='shove'?0:m.out,n==='shove',.03];
  if(n==='hammer')return m.stuck?['hammer_stuck',0,true,.05]:['hammer_free',M.hammer.free,false,.06];if(n==='drop')return m.lying?['drop_lie',0,true,.06]:['drop_up',M.drop.rises,false,.10];return[n+'_rest',m.len,false,.06]},
 guide(m){const f=m.f,S=f.state,n=f.move,q=m.hit,A=m.A,sw=q&&S==='strike'&&(n==='sweep'||n==='circle');return{head:n==='shove'||m.hidden||S==='die'?'down':'',lies:m.lying?-m.side*-1:0,low:m.hidden||S==='sag'||S==='die'||S==='dazed'?1:0,tail:S==='warn'?m.bend:sw?n==='sweep'?m.swung:0:n==='sweep'&&S==='wind'?m.side*1.5:n==='hammer'?aside(m):undefined,quick:!!sw||n==='hammer',lift:S==='warn'?raised(m):n==='hammer'&&S==='wind'?cl(f.st/(A.wind*.6)):0,stuck:m.stuck,angry:!!m.cracked}}};
// the club goes up, and down on the sand, twice
const raised=m=>{let v=0,from=0;for(const t of m.W.alarm.at){const k=(m.beat-from)/(t-from);if(k>=0&&k<1)v=k<.8?Math.sin(k/.8*Math.PI/2):1-(k-.8)/.2;from=t}return v*.75};
// which way its club has to lie to be where it came down
const aside=m=>{const q=m.stuck||m.hit;if(!q)return 0;const a=Math.atan2(q.x-m.f.x,q.z-m.f.z)-m.f.face-Math.PI;return Math.atan2(Math.sin(a),Math.cos(a))};
export class Mind extends GreatMind{
 constructor(F){super(F,K)}
 warn(on,at,dt,near){this.m.warns(on,at,dt,near)}
 hears(k,d={}){super.hears(k,d);const f=this.f,X=this.fx;if(!f||!X)return;if(k==='state'&&d.s==='strike'&&d.move==='hammer'&&this.body.pose)this.body.pose.pinned=null/* its body keeps the place of the hammer before, and the club would jump there as it sticks (clubtail-pose.js, goalOf) */;if(k==='wake'&&!this.told.clubtail){this.told.clubtail=1;this.hud.caption('The Club-tail','Horn before, flesh behind.',4.5)}
  if(k==='warns'&&!this.told.warned){this.told.warned=1;this.hud.caption('The Club-tail','It warns you. Keep your distance.',4)}
  if(k==='beats'){const a=f.face+Math.PI+(d.bend||0),r=5*this.m.size,x=f.x+Math.sin(a)*r,z=f.z+Math.cos(a)*r;this.dust(x,z,.7,30);X.booms.push({x,y:f.y,z,r:.2,k:.35,R:5});X.cam.shake=Math.max(X.cam.shake,.7*this.near(18))}}
 step(dt){super.step(dt);const f=this.f;if(this.body.plain&&f.dead&&this.falls&&f.st>this.falls){this.falls=0;this.heard('body_down')}}
}
