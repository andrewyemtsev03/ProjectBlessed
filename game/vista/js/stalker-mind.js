// THE SURF STALKERS' NUMBERS, AND WHAT EACH OF THEM MEANS TO DO (design/shore/DINOSAURS.md, sections 2 and 4). No three.js, no page: tools/vista/shore-foes/stalker/turns.mjs runs it in Node. How a pack hunts and whose turn it is stays roam-pack.js's affair; here stands only what an animal of the water adds, spoken in the pack's own words (q.order, q.comes) and through the rules' two doors for that (own.held, own.step).
//   surges    who may come in goes to within 6 m of him in the wet and throws itself at him from there, as often as it walks up and snaps
//   behind    he is behind it, within its tail: every other time it does not turn. It looks round at him and takes its time, then the tail comes. After that it does turn
//   waits     who does not come in lies off the shore in the wet, seaward of him, each with room beside it, and they change places to and fro. The land side stays his. Of those who come, as many go up to him as may strike at once; the next one holds off to the side
//   water     after a surge it goes back into it. In it they lie low: under when he is first seen and on the way in, with a wave before them; waiting, only eyes, nostrils and sail show
//   air       never low for longer than LOW.most seconds while he is within LOW.near metres
import {STALKER as TRIAL} from './roam-trial.js';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),hyp=Math.hypot,TAU=Math.PI*2;
export const LOW={most:4.6,near:10,up:[2.2,4],waits:.40/* metres deeper than it floats: only sail, eyes and nostrils are out */,under:.62/* only the tip of the sail */,needs:1.0/* metres of water */},SURGE={share:.34,at:6.1,wet:2,wait:3.5},BACK={far:3.8,near:1.1,arc:1.0,waits:1.3,share:.45},HOLD=5.3,ROUND={room:1.7,far:4,turn:2.2};const TRUNK=[1.6,.6,-.5,-1.6],TRUNK_OWN=[0,1.4];
const A=(n,o)=>({...TRIAL.attacks.find(q=>q.name===n),clip:undefined,...o});
// at: seconds from the start of the strike until the jaws, the tail are where he is, in the clip and so in the rules. The reaches belong to SIZE.stalker 1.1 (tools/vista/shore-foes/stalker/reach.mjs)
export const TABLE={...TRIAL,id:'stalker',name:'Surf stalker',apart:2.4,steps:1e9/* its feet tell for themselves */,rises:.7,see:1/* he can stand behind it: it opens round him (roam.js: bulk) */,fade:.1,varies:.045,
 pack:{...TRIAL.pack,does:['rest'],roams:[22,40]},
 moves:Object.fromEntries('idle walk run rest watch ready circle alert hurt step fly down up die'.split(' ').map(n=>[n,n])),
 attacks:[A('snap',{at:.08,clips:['snap_wind','snap','snap_rest'],from:4.4,inner:1.4,reach:4.4}),A('surge',{clips:['surge_wind','surge','surge_rest'],near:4.6,from:7.6,length:8.1,half:.8,nose:3.3,cool:[.9,1.5]}),A('slap',{at:.15,clips:['slap_wind','slap','slap_rest'],from:3.9,inner:1.2,reach:3.9})]};
export class Mind{
 // water(x,z): metres from the edge, below 0 in the wet    depth(x,z): how deep it is there    swim(x,z): metres a swimmer can still go, where he cannot follow (place-shore.js); rides(x,z): how high such a one is for the rules
 constructor({water=null,depth=null,swim=null,rides=null,rnd=Math.random}={}){this.water=water;this.depth=depth||(()=>0);this.swim=swim;this.rides=rides;this.rnd=rnd;this.worlds=new Map()}
 takes(q){q.mind=this;q.low=0;q.rest=this.rnd()*3;q.dive=0;q.under=false;q.W=this.world(q.W);return q}
 // the rules know only the ground he walks on. Where a place says how far one who swims can go, that is theirs besides
 world(W){if(!this.swim)return W;let w=this.worlds.get(W);if(w)return w;const S=this.swim,Y=this.rides;w=Object.create(W);w.on=(x,z,p=0)=>W.on(x,z,p)||S(x,z)>p;w.y=(x,z)=>{const y=W.y(x,z);return S(x,z)>0?Math.max(y??-99,Y?.(x,z)??-.35):y};w.keep=(p,R,was)=>{if(S(p.x,p.z)<=R*.5)W.keep(p,R,was)};w.line=(a,b,c,d)=>{const n=Math.ceil(hyp(c-a,d-b)/.4);for(let i=0;i<=n;i++)if(!w.on(a+(c-a)*i/n,b+(d-b)*i/n,.45))return false;return true};w.path=(a,b,c,d)=>S(a,b)>0?null:W.path(a,b,c,d);this.worlds.set(W,w);return w}
 wet(x,z){return this.water?.(x,z)??9}
 // out to sea from there
 out(x,z){const e=.4,a=this.wet(x+e,z)-this.wet(x-e,z),b=this.wet(x,z+e)-this.wet(x,z-e),l=hyp(a,b);return l>1e-4?[-a/l,-b/l]:[0,0]}
 seaward(x,z,to){for(let i=0;i<12&&this.wet(x,z)>to;i++){const [a,b]=this.out(x,z),s=Math.min(1.2,this.wet(x,z)-to+.1);x+=a*s;z+=b*s}return[x,z]}
 // a place in the wet to throw itself at him from: as near as may be to where it is
 from(q){const h=q.W.hero,a=Math.atan2(q.x-h.x,q.z-h.z);for(let i=0;i<9;i++){const w=a+(i%2?1:-1)*(i+1>>1)*.34,x=h.x+Math.sin(w)*SURGE.at,z=h.z+Math.cos(w)*SURGE.at;if(this.wet(x,z)<=SURGE.wet&&q.W.on(x,z,.6))return[x,z]}return null}

 /* ---- before it moves: own.held. It gives back a way only when it is to stand still ---- */
 plan(q,dt){const o=q.order;if(o?.meant)q.order=o.meant;const r=this.means_to(q,dt);if(!r&&q.free&&q.pack?.mode==='hunt')this.round(q);return r}
 // another one's trunk lies across its way: it goes round it, on the side it is on already. Where it is really going stays in order.meant
 round(q){const o=q.order;if(o?.x===undefined)return;const gx=o.x-q.x,gz=o.z-q.z,g=hyp(gx,gz);if(g<(o.stop||.4)+.3)return;const ux=gx/g,uz=gz/g,far=Math.min(ROUND.far,g+1);let side=0;for(const b of q.pack.live){if(b===q||b.absent||hyp(b.x-q.x,b.z-q.z)>7)continue;const s=Math.sin(b.face),c=Math.cos(b.face);let k=0,e=0;for(const p of TRUNK)for(const n of TRUNK_OWN){const x=b.x+s*p-q.x-ux*n,z=b.z+c*p-q.z-uz*n,on=x*ux+z*uz,off=x*uz-z*ux;if(on<-.3||on>far||Math.abs(off)>ROUND.room)continue;const v=(1-Math.abs(off)/(ROUND.room*1.4))*(1-Math.max(0,on)/(far+1));if(v>k){k=v;e=off}}if(k)side+=k*(Math.abs(e)<.25?(q.n<b.n?1:-1):-Math.sign(e))}if(!side)return;const a=cl(side*ROUND.turn,-1.45,1.45),c=Math.cos(a),s=Math.sin(a),x=q.x+(ux*c+uz*s)*2.4,z=q.z+(uz*c-ux*s)*2.4;if(q.W.on(x,z,.6))q.order={...o,x,z,stop:.1,hero:false,meant:o}}
 means_to(q,dt){const p=q.pack;if(q.hiss>0){q.hiss-=dt;return[0,0]}if(!p||p.mode!=='hunt'){q.how=null;q.back=0;return}const h=q.W.hero;if(!q.free)return;const dx=h.x-q.x,dz=h.z-q.z,d=hyp(dx,dz),behind=Math.abs(turn(Math.atan2(dx,dz),q.face+Math.PI));
  if(d<BACK.far&&d>BACK.near&&behind<BACK.arc&&!h.down&&q.cool<1.2&&(q.heeds||0)<BACK.waits&&(q.tail??=this.rnd()<BACK.share)){q.heeds=(q.heeds||0)+dt;q.comes=true;q.tired=false;q.order={pose:'ready',look:null};return}if(behind>BACK.arc+.3||d>BACK.far+1){q.heeds=Math.max(0,(q.heeds||0)-dt);if(!q.heeds)q.tail=undefined}
  if(q.back>0){q.back-=dt;if(this.wet(q.x,q.z)<-2.5)q.back=0;else{const [x,z]=this.seaward(q.x,q.z,-3.2);if(q.W.on(x,z,.6)){q.order={x,z,pace:'run',stop:.4};return}q.back=0}}
  if(!q.comes){q.how=null;q.goes=false;const s=this.lies(q,h);if(s)q.order={x:s[0],z:s[1],pace:hyp(s[0]-q.x,s[1]-q.z)>2.6?'run':'walk',stop:.6,look:'hero',side:true};return}if(!q.how){this.means(q,this.rnd()<SURGE.share&&this.from(q)?'surge':'snap');q.held_=0}
  if(q.how==='surge'){const s=(q.held_+=dt)<SURGE.wait&&this.from(q);if(s)q.order={x:s[0],z:s[1],pace:'run',stop:.5,look:'hero',hero:true};else this.means(q,'snap')}
  if(q.how==='snap'&&q.order?.hero){/* as many as have a turn go up to him, the one that is at him first, then who was going already, then the nearest, and each from a side of its own. The others stand off, well to the side of those: two that would wait for each other are never both kept off */const S=b=>b.due||b.striking&&b.now&&b.t<b.now.wind+b.now.strike+.35?0:b.goes?2:3,C=p.live.filter(b=>b===q||!S(b)||b.comes&&b.free&&b.how!=='surge').map(b=>[b,S(b)*20+hyp(b.x-h.x,b.z-h.z)+b.n*.01]).sort((a,b)=>a[1]-b[1]).map(b=>b[0]),k=C.indexOf(q),aw=b=>Math.atan2(b.x-h.x,b.z-h.z),o=C.slice(0,k).find((b,i)=>k>=p.turns(p.live)||Math.abs(turn(aw(q),aw(b)))<1.05);q.goes=!o;if(o&&!q.due){const a=Math.atan2(q.x-h.x,q.z-h.z),b=Math.atan2(o.x-h.x,o.z-h.z),e=turn(a,b),w=Math.abs(e)<1.25?b+(e<0?-1.25:1.25):a;let x=h.x+Math.sin(w)*HOLD,z=h.z+Math.cos(w)*HOLD;if(!q.W.on(x,z,.6)){x=q.x;z=q.z}q.order={x,z,pace:'run',stop:.5,look:'hero',side:d<HOLD+1.5}}}}
 // where it waits: a place of its own along the shore, off him
 lies(q,h){if(!this.water)return null;const p=q.pack,L=p.live.filter(b=>!b.comes&&b.free&&!b.striking),i=L.indexOf(q);if(i<0)return null;const at=b=>b.lat??0,[ox,oz]=this.out(h.x,h.z);if(!ox&&!oz)return null;for(const b of p.live)b.lat=(b.x-h.x)*-oz+(b.z-h.z)*ox;const O=[...L].sort((a,b)=>at(a)-at(b)),k=O.indexOf(q),n=O.length,busy=p.live.filter(b=>!L.includes(b)).map(at);let s=(n===1?(at(q)<0?-1:1)*3.4:-5.4+10.8*k/(n-1))+1.7*Math.sin(p.t*.45+q.n*2.1);for(const b of busy)if(Math.abs(s-b)<2.6)s=b+(s<b?-2.6:2.6);
  const w=this.wet(h.x,h.z),far=Math.sqrt(Math.max(4,36-s*s));for(const f of [1,.7,.45]){let x=h.x-oz*s*f+ox*far,z=h.z+ox*s*f+oz*far;[x,z]=this.seaward(x,z,Math.min(-1.8,w-3));if(q.W.on(x,z,.7))return[x,z]}return null}
 // one that has made up its mind to walk up and snap does not throw itself at him on the way
 means(q,how){q.how=how;q.all??=q.A;q.A=how==='surge'?q.all:q.all.filter(A=>A.name!=='surge')}
 /* ---- after it has moved: own.step ---- */
 minds(q,dt){if(!q.lives){q.dive=0;return}const S=q.state,p=q.pack,hunt=p?.mode==='hunt',h=q.W.hero,d=hyp(h.x-q.x,h.z-q.z),deep=this.depth(q.x,q.z);if(q.was!=='strike'&&S==='strike'){q.how=null;q.heeds=0;q.surged=q.now?.name==='surge'}else if(q.was==='strike'&&S!=='strike'&&q.surged){q.surged=false;q.back=2.6}q.was=S;
  /* it was seen going under, and comes up where he is */if(q.under){if(S==='stay'||S==='go'){q.low+=dt;if(d<6.4||deep<.8||q.low>(d<LOW.near?LOW.most:9)||!hunt)return this.ups(q,hunt)}else if(S!=='alert')this.ups(q,false)}
  const can=deep>LOW.needs&&(S==='stay'||S==='go')&&!q.under;if(q.under)q.dive=LOW.under;else if(can&&hunt&&!q.comes&&d>4&&!(q.rest>0)){q.dive=LOW.waits;q.low+=dt;if(q.low>LOW.most*(.7+.3*(q.n*.618%1))&&d<LOW.near){q.low=0;q.rest=LOW.up[0]+(LOW.up[1]-LOW.up[0])*this.rnd()}}else{q.dive=0;q.rest=Math.max(0,(q.rest||0)-dt);if(!(q.rest>0))q.low=0}}
 // called by the body when it hears of him in deep water: it goes under
 downs(q){q.under=true;q.low=0;q.dive=LOW.under}
 ups(q,rises){q.under=false;q.dive=0;q.low=0;q.rest=LOW.up[1];if(rises&&q.free){q.surfaces=true;q.alerted(0,true)}}
 // he is let go: it stops, hisses after him, and then goes home
 calls_off(q){if(q.free&&this.wet(q.x,q.z)>-1)q.hiss=1.2}

 /* ---- where they lie while nobody disturbs them: some on the sand by the edge, the others afloat before it, and a wide space between long bodies ---- */
 settle(p,rnd=this.rnd){const W=p.W,a=p.area,L=p.live;if(p.seated===L.length&&p.mode==='calm'){const q=L[rnd()*L.length|0];q.seat=this.seat(p,q,q.seat[2]??1,rnd);q.sat=false;return}p.seated=L.length;p.at=[a.x,a.z];for(const q of L)q.seat=null;
  const O=[...L].sort((x,y)=>(x.kept||0)-(y.kept||0)||rnd()-.5);O.forEach((q,i)=>{const watch=i===0;if(watch)q.kept=(q.kept||0)+1;q.role=watch?'watch':'rest';q.seat=this.seat(p,q,i%2,rnd);q.shift=1e9;q.sat=false;const [ox,oz]=this.out(...q.seat);q.out=watch?Math.atan2(-ox,-oz)+(rnd()-.5)*.8:Math.atan2(ox,oz)+Math.PI/2*(rnd()<.5?1:-1)+(rnd()-.5)*.9});void W}
 seat(p,q,sand,rnd){const a=p.area,W=p.W;let best=[a.x,a.z],k=1e9;for(let i=0;i<60;i++){const w=rnd()*TAU,r=(a.r+1.5)*Math.sqrt(rnd()),x=a.x+Math.sin(w)*r,z=a.z+Math.cos(w)*r;if(!W.on(x,z,.9))continue;const e=this.wet(x,z),band=sand?Math.max(0,.5-e,e-2.2):Math.max(0,e+1.5)+2.5*Math.max(0,1.2-this.depth(x,z)),near=p.live.reduce((m,o)=>o===q||!o.seat?m:Math.min(m,hyp(o.seat[0]-x,o.seat[1]-z)),9),s=band+1.5*Math.max(0,4.4-near)+rnd()*.3;if(s<k){k=s;best=[x,z]}}return[...best,sand]}
}
TABLE.own={held:(q,dt)=>q.mind?.plan(q,dt),step:(q,dt)=>q.mind?.minds(q,dt)};
