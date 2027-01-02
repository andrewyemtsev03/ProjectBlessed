// THE GREEN REGION HEARD: three grounds, and each has another silence (design/world/first-green/BUILD.md: "In his ears"). Cut from what the listener picked by tools/vista/sound/green/ground.py; files and loop points: snd/place/green/sounds.json.
//   the jungle      loud: air, leaves that rub, insects far up, all at once
//   the works       it goes quiet: single creaks of a rope under load, and one chisel far off. Uneven blows, long pauses; it stops for good when he comes near
//   the wet ground  laps of water, and a dry clicking all round him that stops the moment he stops
//   the meadow      between the town and the wood: the quietest. Stalks that touch, far off on one side the falls in the gorge; now and then a swell, one stir in the grass, one dry tick of an insect, and the tall grass when he goes through it. No choir, no flies, no town
// wild-snd.js makes it and says where everything is. Like ShorePlaceSound, and with:
//   works, wet, meadow (x,z)=>metres from the edge of that ground, below 0 inside      gorge [x,z] where the falls of the town are      tall (x,z)=>0..1 how high the grass is that he stands in      yard [x,z] where the chisel is at work      plan (x,z)=>[x,z,how high the ground is] in metres of the plan: for the falls that are drawn there (falls-snd.js)      areas.river is the brook, areas.fall a waterfall
import {ShorePlaceSound,ss,falls} from './shore-place-snd.js';import {held} from './unheard.js';import {fallsAt,FILES,NAMES} from './falls-snd.js';
const R=Math.random,rnd=(a,b)=>a+(b-a)*R(),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),db=x=>10**(x/20),hyp=Math.hypot,DIR=new URL('../snd/place/green/',import.meta.url);
// LUFS as it leaves the page. The old town's rain lies at -40
export const LEVEL={air:-38,insects:-48,ferns:-41,stream:-39,sea_above:-42,beach:-41,shallows:-44,fall:-34,meadow_grass:-49,meadow_air:-48,meadow_far:-38};
const ONCE={wave:{lufs:-35,ref:5,far:60,gap:.9},fern_gust:{lufs:-36,ref:10,far:70,gap:3},rope:{lufs:-39,ref:5,far:45,gap:2},chisel:{lufs:-30,ref:12,far:170,gap:.25},click:{lufs:-37,ref:3,far:16,gap:.02},handful:{lufs:-37,ref:3,far:16,gap:.06},lap:{lufs:-40,ref:3,far:24,gap:.8},call:{lufs:-43,ref:60,far:400,gap:25},
 meadow_gust:{lufs:-41,ref:10,far:60,gap:9},meadow_touch:{lufs:-41,ref:3,far:22,gap:9/* there is one of it */},meadow_tick:{lufs:-47,ref:4,far:26,gap:7},meadow_brush:{lufs:-37,ref:4,far:12,gap:.9},meadow_big:{lufs:-36,ref:4,far:12,gap:5},
 /* wading is the shore's own */wade_slow:{lufs:-29,ref:4,far:30,gap:.12},wade_fast:{lufs:-26,ref:4,far:36,gap:.1}};
/* metres in, loudness and treble out (shore-place-snd.js: mixOf). works, wet: from their edges, below 0 inside */
export function mixOf({sea=99,river=99,jungle=99,works=99,wet=99,fall=99,field=99,gorge=999,wind=.4,gust=0}={}){const m=1-ss(-10,8,field)/* how far he is in the meadow */;const q=1-ss(-6,14,works)/* how quiet it has become */,w=1-ss(-3,9,wet),leaves=(1-ss(0,34,jungle))*(1-.9*q),s=Math.max(0,sea),r=Math.max(0,river),in_=1-ss(-7,3,jungle),g=(n,k,cut)=>[db(LEVEL[n])*k,cut];return{
 air:g('air',leaves**1.2*(1-.35*w),5000+9000*Math.exp(-Math.max(0,jungle)/14)),
 ferns:g('ferns',leaves**1.4*db(-3+3*wind+6*gust),2600+8000*Math.exp(-Math.max(0,jungle)/14)),
 insects:g('insects',(1-ss(-3,15,jungle))*(1-.93*q)*(1-.75*gust)*(1-.5*w),14000),
 stream:g('stream',(1-ss(18,36,r))/(1+(r/7)**2),1900+9000*Math.exp(-r/8)),
 /* from above, through the leaves, until the beach itself is near */sea_above:g('sea_above',(1-ss(60,185,s))*ss(6,34,s)*(1-.3*in_),700+2600*Math.exp(-s/60)),
 beach:g('beach',(1-.4*in_)/(1+(s/14)**1.6)*(1-ss(40,70,s)),1100+10000*Math.exp(-s/22)),
 shallows:g('shallows',w,4800),
 meadow_grass:g('meadow_grass',m*db(-3+4*wind+4*gust),9000),
 /* nothing but air over it, and less and less of that toward the gate, where the falls take over: behind him the rush, before him the quiet field */meadow_air:g('meadow_air',m*ss(90,300,gorge),5000),meadow_far:g('meadow_far',m*(1-ss(150,520,gorge))/(1+gorge/140),250+1500*Math.exp(-gorge/260)),
 fall:g('fall',falls(fall),13000*Math.exp(-Math.max(0,fall-2)/13)+750)}}
export class GreenSound extends ShorePlaceSound{
 constructor(ear,{works=()=>99,wet=()=>99,meadow=()=>99,gorge=null,tall=null,yard=null,plan=null,...o}={}){const quiet=held('meadow'),field=quiet?()=>99:meadow;super(ear,{...o,dir:DIR,once:ONCE,mix:A=>this.pours(mixOf({...A,works:this.shop=works(this.p.x,this.p.z),wet:this.damp=wet(this.p.x,this.p.z),field:this.field=field(this.p.x,this.p.z),gorge:gorge?hyp(gorge[0]-this.p.x,gorge[1]-this.p.z):999})),
   files:()=>Promise.all([fetch(new URL('sounds.json',DIR)).then(r=>r.json()),fetch(new URL('../shore/sounds.json',DIR)).then(r=>r.json()),plan?FILES():[]]).then(([a,b,c])=>[...c,...a.filter(l=>(l.group!=='fall'||o.areas?.fall)&&!(quiet&&/^meadow_/.test(l.group))),...b.filter(l=>/^wade_/.test(l.group)).map(l=>({...l,file:'../shore/'+l.file}))])});
  this.yard=yard;this.plan=plan;this.gorge=gorge;this.tall=tall;this.shop=this.damp=this.field=99;this.blows=0;this.still=0;this.goes=0;this.near_=false;Object.assign(this.due,{rope:rnd(3,8),chisel:rnd(4,10),click:0,lap:2,swell:rnd(5,14),stir:rnd(3,8),tick:rnd(6,16)});this.dry=new Set()}
 ground(){return this.damp<0?'wet':this.shop<0?'works':this.at&&this.at.jungle<0?'jungle':this.field<0?'meadow':'open'}
 // the falls that are drawn in the open country: each a bed like the others. Behind the sheet of the Fern Steps the country outside is hardly there
 pours(M){if(!this.plan)return M;const [X,Z,y]=this.plan(this.p.x,this.p.z),{beds,left}=fallsAt(X,Z,y),ox=X-this.p.x,oz=Z-this.p.z;if(left<1)for(const n in M)M[n][0]*=left;for(const n of NAMES)if(this.beds[n]){const b=beds[n];M[n]=b?[b[0],b[1],b[2]&&[b[2].x-ox,b[2].z-oz]]:[0,800]}return M}
 // what falls lies on one side of him, and goes round him as he turns
 bed(n,a,dt){super.bed(n,a,dt);const from=n==='meadow_far'?this.gorge:a[2];if(!from||!this.p)return;const q=this.beds[n];if(!q?.src)return;if(q.from!==q.src){q.from=q.src;q.side?.disconnect();q.side=this.c.createStereoPanner();q.gain.disconnect();q.gain.connect(q.side);q.side.connect(this.out)}
  const x=from[0]-this.p.x,z=from[1]-this.p.z;q.side.pan.setTargetAtTime(cl((x*this.rx+z*this.rz)/(hyp(x,z)+20),-1,1)*.7,this.c.currentTime,.3)}
 // a boot in tall grass: the stalks close behind it. Not at every step, and never two the same way apart
 foot(x,z,run=false){const wet=super.foot(x,z,run);if(wet||!(this.field<0)||!this.tall)return wet;const h=this.tall(x,z);if(h>0&&R()<(run?.5:.62)){if(!(run&&h>.9&&R()<.35&&this.play('meadow_big',x,z,{k:rnd(.6,1),delay:.03})))this.play('meadow_brush',x,z,{k:(run?1:.62)*(.55+.45*h)*rnd(.7,1),rate:run?rnd(1.08,1.25):rnd(.9,1.05),delay:rnd(.03,.07),vary:2})}return wet}
 // the waves come as on the shore: each once, where it breaks. A page that draws them says wave(x,z,k) itself
 comes(x,z,k){return this.play('wave',x,z,{k:(.4+.6*k)*(this.open??1),rate:1.1-.18*k})}up(x,z,k){return this.comes(x,z,k)}back(){return null}
 // THE CLICKING LISTENS TO HIM. It is asked every picture, not every twentieth of a second: it has to stop with his foot
 step(dt){const was=this.p;super.step(dt);const p=this.p,c=this.c;if(!p||!was||!(dt>0)||!c)return;const v=hyp(p.x-was.x,p.z-was.z)/dt,goes=v>.35;
  if(goes){this.still=0;this.goes+=dt}else if((this.still+=dt)>.10&&(this.goes>0||this.dry.size)){/* all of it, in the same moment */this.goes=0;const T=c.currentTime;for(const s of this.dry){try{s.stop(T+.02)}catch{}}this.dry.clear()}
  if(!(this.damp<2)||c.state!=='running'||!goes){if(!goes)this.after=rnd(1.1,2.2);return}
  /* and begins again when it has got used to him: one at first, then more and more of them, round him, never one place twice running */if(this.goes<(this.after??1.5))return;const full=ss(0,5,this.goes-this.after);if((this.due.click-=dt)>0)return;this.due.click=rnd(.05,.16)+(1-full)*rnd(.3,.9)+(R()<.12?rnd(.3,.8):0);
  const a=this.from=(this.from??0)+rnd(1.3,5),d=rnd(1.8,10),X=p.x+Math.sin(a)*d,Z=p.z+Math.cos(a)*d,s=/* nothing clicks out in the water */this.sea(X,Z)<0?null:this.play(R()<.3+.25*full?'handful':'click',X,Z,{k:rnd(.35,1),rate:rnd(.9,1.12),vary:3});if(s){this.dry.add(s);const e=s.onended;s.onended=()=>{this.dry.delete(s);e?.()}}}
 lives(A,{x,z,gust,rises,due,near}){if(!this.sets.fern_gust)return;const quiet=1-ss(-6,14,this.shop);
  if(this.own&&due('wave',A.sea<45,2.4,3.2))this.comes(...this.line(x,z,rnd(-16,16)),rnd(.2,1));
  if((rises||due('leaf',A.jungle<40,10,16))&&A.jungle<50&&quiet<.5){const q=near(6,16);this.play('fern_gust',...q,{k:(.5+.21*gust)/* the strongest are 3 dB less than they were: they sounded like sheets of rain */*(1-ss(12,50,A.jungle))*(1-quiet)})}
  /* a rope takes the weight, somewhere among the scaffolds: 6 to 20 s apart */if(due('rope',this.shop<-2,6,5)){this.due.rope=Math.min(this.due.rope,20);const q=near(5,15);this.play('rope',...q,{k:rnd(.4,1),y:2.5,rate:rnd(.82,1),vary:2})}
  /* one man, one chisel, out of the yard: one to five blows, no two the same way apart, then nothing for a long while. Whoever comes within 30 m has been heard: he stops, and does not begin again until one has gone far away */
  if(this.yard){const d=hyp(this.yard[0]-x,this.yard[1]-z);if(d<30)this.near_=true;else if(d>110)this.near_=false;
   if(!this.near_&&this.shop<25&&d<400&&(this.due.chisel-=.05)<=0){if(!(this.blows>0))this.blows=1+(R()*5|0);/* as far as he can be and still be heard; the way he lies in */const e=Math.min(1,55/d);this.play('chisel',x+(this.yard[0]-x)*e,z+(this.yard[1]-z)*e,{k:rnd(.45,1),rate:rnd(.88,.97),vary:1.5});this.due.chisel=--this.blows>0?rnd(.55,1.9)+(R()<.25?rnd(.5,1.5):0):rnd(10,30)}}
  if(this.field<0){if(rises&&R()<.5||due('swell',true,15,20))this.play('meadow_gust',...near(7,18),{k:rnd(.45,1)*(.6+.4*gust),rate:rnd(.9,1.06)});if(due('stir',true,14,16))this.play('meadow_touch',...near(2.5,10),{k:rnd(.35,1),vary:2.5,rate:rnd(.88,1.08)});if(due('tick',true,10,16))this.play('meadow_tick',...near(4,14),{k:rnd(.4,1),vary:2})}
  if(due('lap',this.damp<2,1.8,2.6))this.play('lap',...near(3,10),{k:rnd(.4,1),vary:2.5});
  /* only on the island (wild-snd.js) */if(this.calls&&due('call',true,70,110)&&A.jungle<90&&quiet<.3){const a=rnd(0,6.283);this.play('call',x+Math.sin(a)*90,z+Math.cos(a)*90,{rate:rnd(.9,1.02)})}}
}
