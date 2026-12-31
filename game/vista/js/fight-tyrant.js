// The Tyrant (id: tyrant) in the fight: its clips, what its body cannot know by itself, and its words. Its rules: tyrant-rules.js. How they meet the fight: fight-great.js. cast, enter, Mind, Sound: as in fight-foe.js.
import {GreatMind,GreatVoice,castGreat,enterGreat,own} from './fight-great.js';import {Tyrant,LENGTH} from './tyrant-rules.js';import {cl} from './great-rules.js';
export let Sound=GreatVoice;
export async function cast(o){Sound=(await own('./tyrant-sound.js'))?.TyrantSound||GreatVoice;return castGreat(o,'tyrant','createTyrant')}
export const enter=enterGreat;
const lr=m=>m.side>0?'_l':'_r';
const K={Rules:Tyrant,LENGTH,one:'tyrant',bulk:[[0,1.5],[2.2,1.1],[-2.2,.9],[4,.7],[5.8,.8]],
 // [clip, seconds the rules want it to last (0: as it is), loop, fade]
 clip(m){const S=m.f.state,n=m.f.move;if(S==='sleep')return['sleep',0,true,.8];if(S==='wake')return['wake',m.W.wake,false,.2];if(S==='dazed')return['dazed',0,true,.08];if(S==='kneel')return['kneel',m.len,false,.08];if(S==='stagger')return['kneel',m.len,false,.06];if(S==='seized')return['held',0,true,.15];if(S==='die')return['die',0,false,.10];
  if(n==='roar')return S==='wind'?['roar',m.W.moves.roar.wind+m.W.moves.roar.out+m.W.moves.roar.rest,false,.14]:['roar',0,false,0];const foot=n==='stamp'||n==='tail';if(S==='wind')return[n==='bite'&&m.linked?'bite_again':n+'_wind'+(foot?lr(m):''),m.T,false,.12];if(S==='strike')return[n+(foot?lr(m):''),n==='run'?0:m.out,n==='run',.03];return[n+'_rest',m.len,false,.06]},
 // on its blind side it hears and smells him
 idles:m=>m.hung>.6?'sniff':'idle',
 guide(m){const f=m.f,S=f.state,n=f.move,down=['kneel','dazed','stagger','seized','die'].includes(S)||['bite','plough','run'].includes(n)&&S!=='wind'||n==='plough'||n==='run',q=m.hit,slam=n==='slam',swings=q&&(n==='tail'||slam)&&S==='strike';return{head:down?'down':'',lies:S==='sleep'||S==='die'&&f.st>1.6?-1:0,low:S==='kneel'?1:0,foot:n==='stamp'?m.side:slam?-1:0,up:(n==='stamp'||slam)&&S==='wind'?(slam?.35:1)*cl(f.st/(m.T*.5)):0,tail:swings?n==='tail'?q.lead:cl(q.lead+m.A.at+Math.PI,0,1.2):n==='tail'&&S==='wind'?m.side*1.2:undefined,quick:!!swings,slam:slam&&q?q.lead+m.A.at:null/* what of its right side strikes just now, radians from straight ahead */,lean:!slam?0:S==='wind'?cl(f.st/(m.T*.6)):S==='strike'?-1:-cl(1-f.st/.5)/* 1 over its left leg, -1 thrown to its right */,blind:m.hung>.3}}};
export class Mind extends GreatMind{
 constructor(F){super(F,K)}
 plays(){/* the roar is one clip over its three parts */if(this.f.move==='roar'&&this.now==='roar'&&this.f.state!=='wind'){this.calm=false;return}super.plays()}
 hears(k,d={}){super.hears(k,d);const f=this.f,X=this.fx;if(!f||!X)return;if(k==='wake'&&!this.told.tyrant){this.told.tyrant=1;this.hud.caption('The Tyrant','Its right eye is blind.',4.5)}
  if(k==='state'&&d.s==='strike'&&d.move==='roar'){this.snd.cue?.('roar',{x:f.x,z:f.z,k:1});X.booms.push({x:f.x,y:f.y,z:f.z,r:.5,k:.7,R:18});X.jolt(Math.sin(f.face),Math.cos(f.face),12*this.near(26))}}
 step(dt){super.step(dt);const f=this.f;if(f.move==='roar'&&f.state==='strike'){const X=this.fx,k=cl((1.5-f.st)/.4);X.cam.shake=Math.max(X.cam.shake,.6*k*this.near(28))}/* the stand-in tells of no fall */if(this.body.plain&&f.dead&&this.falls&&f.st>this.falls){this.falls=0;this.heard('body_down')}}
}
