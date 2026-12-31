// THE STILL HEART (weapons.json: relics.frost_bind): his breath goes out before him, and every enemy it meets stands frozen solid. The rules; how the ice looks is gpu/frost-bind.js, how it sounds frost-sound.js. fight-arms.js makes one for each fight: F.frost.
//   F.frost.active   who is frozen now, [{id,x,y,z,r,h,left,duration,root,foe,died}]: metres in the world, y the ground under him, seconds. root: his body, null for one of a crowd that is drawn as one. The same object as long as it lasts. blow: [x,y,z], metres a second, and hit: [x,y,z], where he was struck, if he broke with it (the frozen dead): the ice bursts from there, that way. broke: {t,hard,hold}, seconds since then, how hard he was struck, and after how many seconds his body is gone (ICE in fight-dead.js)
//   F.frost.onCast   ({x,y,z,face,range,half,clip}) the breath leaves him, half the angle in radians. clip: how far it gets before something stands in its way, metres, evenly from -half to +half. Called before anybody is in the list
//   F.frost.onEnd    ({entry,died}) one is gone from the list: his time is over, or he died in the ice. Not for a fight that begins anew
//   F.frost.cast(at,face,e)   e: the event in weapons.json, {range,wide (degrees, all of it),for (seconds),light (seconds, for ordinary enemies: see ordinary() below. The bosses have `for`. A blow needs time to reach them: the breath leaves .28 s after the key, a sword lands .3 s after the click)}. Gives back the entries
//   e.front: seconds the breath needs to its full range (comes() below: how far it is by then), e.blows: so long he goes on blowing. Each is frozen as it reaches him, and whoever steps into it while he blows as well. Without them all of them at once, and what cast gives back is everybody; with them only those it has already
// WHAT IT DOES. No harm. Whom it holds neither moves, thinks, warns nor strikes, and what he was about to do is not done afterwards either. Blows meet him as ever, for as much as ever; they neither end the ice nor make it last. One that kills him ends it, and he dies his own death. One creature with several lives (the serpent: both heads and her body) is ended by the last of them.
// The hero, the place and every other enemy go on. What "frozen" is to each of them stands in his own file (fight-foe.js: ices, icy, thaws, melts). The time is the player's: a blow that holds the picture does not lengthen it, a pause does.
import {sees,free} from './scattergun.js';
const RAYS=25,LOW=.6,HIGH=1.8,hyp=Math.hypot,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
// Is an upright cylinder g touched by the piece of a circle that goes out from p along face, half to either side, range far? Exactly its rim: it is not asked for his middle
export function touches(p,face,half,range,g){const x=g.x-p.x,z=g.z-p.z,d=hyp(x,z);if(g.y>p.y+HIGH||g.y+g.h<p.y-LOW)return false;if(d<=g.r)return true;if(Math.abs(turn(Math.atan2(x,z)-face))<=half)return d-g.r<=range;for(const s of [-1,1]){const a=Math.sin(face+s*half),b=Math.cos(face+s*half),k=Math.max(0,Math.min(range,x*a+z*b));if(hyp(x-a*k,z-b*k)<=g.r)return true}return false}
// metres from p along that way until it meets one of those round things, {x,z,r}
export const against=(p,x,z,most,L)=>{for(const s of L){const a=s.x-p.x,b=s.z-p.z,k=a*x+b*z,q=s.r*s.r-(a*a+b*b-k*k);if(k>0&&q>0)most=Math.min(most,Math.max(0,k-Math.sqrt(q)))}return most};
// Who is no boss: the frozen dead (light:true), the small broken wheels of the pack (small:true) and a scarecrow on its stake (planted:true). Whoever has none of these is one: Bellwraith, serpent, Last Door, Bottled Hand, Lady, Broken Wheel, Scythecrow on his feet, Sting-Tailed Beast
export const ordinary=g=>!!(g.light||g.small||g.planted);
// how far of its range the breath has come after t of the T seconds it needs, 0..1: fast out of his mouth, slower the wider it gets. gpu/frost-bind.js, wgsl/frost-map, frost-mark and frost-jet have the same
export const comes=(t,T)=>1-(1-cl(t/T))**2.3;const NEAR=.9;/* metres it fills at once */
export class Frost{
 constructor(F,A){this.F=F;this.A=A;this.active=[];this.wave=null;/* the breath that is on its way: {p,face,e,range,half,t,met} */this.onCast=this.onEnd=null;this.held=new Map();/* body: what of him the card bends */const him=F.him,M=this;
  // the last to be put round his step: whoever else has a hand in it (field-crows.js) is inside
  const st=him.step;him.step=(dt,raw)=>{M.before(raw);st.call(him,dt,raw);M.after()};
  const rs=F.reset;F.reset=(...a)=>{M.clear();return rs.apply(F,a)};
  // nothing takes hold of him, throws him or makes him reel while the ice has him
  for(const k of ['shove','thrown','parried','mired'])if(him[k]){const f=him[k];him[k]=(...a)=>him.iced?undefined:f.apply(him,a)}
  if(him.reels){const f=him.reels;him.reels=(id,k)=>him.iced||M.holds(id)?undefined:f.call(him,id,k)}
  if(him.seized){const f=him.seized;him.seized=o=>him.iced||M.holds(o?.name)?false:f.call(him,o)}
  /* how he does it */this.ready=import('./still-breath.js').then(m=>m.breath(F,A)).catch(e=>{/* then he casts it with a clip he has */const n=A.kit?.relics.frost_bind;if(n)Object.assign(n,{clip:'stagger_ring',clip_two:'thorn_ring'})});import('./frost-sound.js').then(m=>{M.sound=new m.FrostSound(F.snd)},()=>{/* silent */})}
 holds(id){return this.active.some(e=>e.id===id)}

 /* ---- the breath ---- */
 // what stands in the way and is not in the ground's own map (the Lady's pillars: him.standing)
 posts(p){return(this.F.him.standing?.()||[]).filter(s=>s.up===undefined||p.y+1.25<(s.y||0)+s.up*(s.height??1)).filter(s=>hyp(s.x-p.x,s.z-p.z)>s.r)}
 open(p,g,L){if(!sees(this.F.arena,p,g))return false;if(!L.length)return true;const x=g.x-p.x,z=g.z-p.z,d=hyp(x,z);if(d<=g.r)return true;/* as sees: his middle or either side of him */return[0,.65,-.65].some(s=>{const a=x-z/d*g.r*s,b=z+x/d*g.r*s,l=hyp(a,b),far=l-g.r*Math.sqrt(1-s*s);return against(p,a/l,b/l,far,L)>=far-1e-6})}
 meets(p,face,half,range){const him=this.F.him,L=this.posts(p),out=[],hit=g=>touches(p,face,half,range,g)&&this.open(p,g,L),T=this.A.targets(),/* she is one, however long: any place of her will do */long=typeof him.whole==='function'?him.whole().some(hit):null;
  for(const g of T){const who=g.who??(g.planted?null:him);if(!who||!this.lives(who,g)||out.some(o=>o.g.id===g.id))continue;if(who===him&&long!==null?long:hit(g))out.push({g,who})}
  /* those that freeze together */for(const o of [...out])for(const id of o.who.kin?.(o.g.id)||[])if(!out.some(q=>q.g.id===id)){const g=T.find(g=>g.id===id);if(g&&this.lives(o.who,g))out.push({g,who:o.who})}return out}
 lives(who,g){return g.hp>0&&(who.lives?.(g.id)??true)}
 cast(at,face,e){const F=this.F,p={x:at.x,y:at.y,z:at.z},range=e.range,half=e.wide*Math.PI/360,L=this.posts(p);
  this.onCast?.({...p,face,range,half,clip:Array.from({length:RAYS},(_,i)=>{const a=face-half+2*half*i/(RAYS-1);return against(p,Math.sin(a),Math.cos(a),free(F.arena,p,a,range),L)})});this.sound?.cast(p);
  const w={p,face,e,range,half,t:0,met:new Set()};this.wave=e.front?w:null;return this.takes(w,e.front?NEAR:range)}
 // whom the breath w has reached by now, so many metres out. Each only once
 takes(w,far){const F=this.F,e=w.e,long=g=>ordinary(g)&&e.light||e.for,met=this.meets(w.p,w.face,w.half,far).filter(m=>!w.met.has(m.g.id)),out=[],done=new Set();if(!met.length)return out;for(const {g,who} of met){w.met.add(g.id);const had=this.active.find(q=>q.id===g.id);if(had){for(const q of this.active)if(q.key===had.key){q.left=q.duration=long(q.foe);q.fresh=true}out.push(had);continue}
   const kin=who.kin?.(g.id)||[g.id],key=kin.length>1?'one '+kin.join(' '):g.id;if(!done.has(key)){done.add(key);who.ices(g.id);this.sound?.freeze({id:key,x:g.x,z:g.z,big:kin.length>1||g.id==='enemy'&&(g.h>2.2||g.r>.8)})}
   const b=who.frame?.(g.id),q={id:g.id,x:g.x,y:g.y,z:g.z,r:g.r,h:g.h,left:long(g),duration:long(g),root:b?.root??null,foe:g,died:false};Object.defineProperties(q,{who:{value:who},key:{value:key},body:{value:b},fresh:{value:true,writable:true}});this.active.push(q);out.push(q);if(b)this.hold(b)}
  if(out.length)F.note('frost',{ids:out.map(q=>q.id),for:Math.max(0,...out.map(q=>q.duration))});return out}

 /* ---- every moment ---- */
 // it runs on when he is struck meanwhile; but then nobody new steps into it once it is all the way out
 runs(raw){const w=this.wave;if(!w)return;w.t+=raw;const {front:T,blows:b=0}=w.e;if(w.t>=T+raw&&(w.t>b||this.F.state!=='skill')){this.wave=null;return}this.takes(w,Math.max(NEAR,w.range*comes(w.t,T)))}
 before(raw){this.runs(raw);if(!this.active.length)return;this.dead();for(const q of this.active)if(q.fresh)q.fresh=false;else q.left=Math.max(0,q.left-raw);
  const over=this.active.filter(q=>q.left<=1e-6);if(!over.length)return;this.active=this.active.filter(q=>q.left>1e-6);const done=new Set();for(const q of over){if(!done.has(q.key)){done.add(q.key);q.who.thaws(q.id);this.sound?.thaw({id:q.key,x:q.x,z:q.z})}this.ends(q,false)}}
 after(){if(!this.active.length)return;this.dead();for(const q of this.active){q.y=q.foe.y;if(q.body&&this.active.find(o=>o.body===q.body)===q)this.stays(q.body)}}
 // who died in it. Those that froze together are one (the serpent): while any of her lives the ice stays on all of her, on a dead head too, and nothing is told. It bursts once, when the last of her dies, or thaws from all of her at once
 dead(){const T=this.A.targets(),lost=q=>q.who.lives?.(q.id)===false||q.key===q.id&&(!T.some(g=>g.id===q.id)||q.foe.hp<=0),held=new Set(this.active.filter(q=>!lost(q)).map(q=>q.key)),gone=this.active.filter(q=>!held.has(q.key));if(!gone.length)return;this.active=this.active.filter(q=>held.has(q.key));const done=new Set();for(const q of gone){q.died=true;const b=q.who.who?.(q.id)?.broke;if(b){q.blow=b.v;q.hit=b.at;q.broke=b}if(!done.has(q.key)){done.add(q.key);q.who.melts(q.id);/* a boss does not shatter: his ice melts off a death of his own (gpu/frost-bind.js), and that is what is heard */if(!ordinary(q.foe))this.sound?.thaw({id:q.key,x:q.x,z:q.z});else this.sound?.shatter({id:q.key,x:q.x,z:q.z,big:q.key!==q.id||q.id==='enemy'&&(q.h>2.2||q.r>.8)})}this.ends(q,true)}}
 ends(q,died){q.died=died;this.F.note('thaw',{id:q.id,died});this.onEnd?.({entry:q,died})}
 clear(){this.wave=null;for(const q of this.active)q.who.melts(q.id);this.active=[];this.held.clear();this.sound?.clear()}

 /* ---- the picture of one who does not move. Where his points were a moment ago is where they are: or his last step would smear for as long as the ice lasts ---- */
 hold(b){const L=[b.bend,...(b.softs||[]),...(b.bends||[]).map(m=>m.userData?.bend)];this.held.set(b,{softs:(this.F.world?.soft||[]).filter(s=>L.includes(s.b)),y:b.root?.position?.y??0});
  b.root?.traverse?.(m=>{const a=m.isInstancedMesh&&m.geometry.attributes.aPrevM;if(a&&a.array.length===m.instanceMatrix.array.length){a.array.set(m.instanceMatrix.array);a.needsUpdate=true}})}
 stays(b){const h=this.held.get(b);if(!h)return;const y=b.root?.position?.y??0,d=y-h.y;h.y=y;for(const s of h.softs){if(d&&s.b.last)s.b.last[13]+=d;s.due=true}}
}
