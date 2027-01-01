// HIT-STOP: the split second the fight holds its breath when a blow of his lands. All of it is set here, by the weight of the weapon, seconds.
// To compare while playing, in the address:   &stop=0  none at all   &stop=old  as it was before this table (each move's own `stop`, .045 to .18, and .16 for a boss's death)   without it: this table
export const STOP={
 dagger:.03,
 longsword:.05,widowhook:.05,
 pistol:0,fategun:0,                       // shots, from whatever hand
 thornblade:.08,mjolnir:.08,harvester:.08,twinchaos:.08,twingrace:.08,fist:.08,   // the spin of the twin blades holds nothing (b.stop 0, unique/twinblade.js)
 giant:.08,                                // every blow of the Giant's Bone, whatever he holds in it
 kill:.02,                                 // on top, if the blow ends him. Not for shots
 most:.08};                                // what has no weapon (a relic) or is named nowhere holds no longer than this
// What holds still: the hero and the enemies (fight.js: step, dt*.03). Rain, camera, effects and sound go on, as they always did.
// One swing holds once, for the first it meets; a move that strikes the same one again (two stabs) holds again. Fire, arcs and rings that go out from a blow, a hook that bites stone, a hammer caught: their own short stop, never longer than the weapon's.
// Blows on the hero (fight.js: wound, .07), a blow he parries (.09) and what an enemy does by himself (the Last Door's stamp) stay as they were; only &stop=0 takes them too.
// The `stop` numbers of weapons.json and of the moves still count for &stop=old and for those side effects; the blades themselves go by this table.
export const MODE=(q=>q==='0'||q==='old'?q:'new')(new URLSearchParams(globalThis.location?.search||'').get('stop'));
// the longest that strike may hold
export const weigh=s=>!s?STOP.most:s.gun?0:s.how==='giant'?STOP.giant:STOP[s.weapon]??STOP.most;
// this blow, if it is the first of its swing
export const holds=(b,kills=false)=>{const s=b.strike,w=weigh(s);if(!w)return 0;return b.event||!(s.weapon in STOP)?Math.min(b.stop||0,w):w+(kills?STOP.kill:0)};

// Put round an armed Fight (weapons-fight.js). F.stop is written in some thirty places, by blades, bones, ice and dying bosses: so the limit stands at F.stop itself, and none of them has to know of it
export function hitStop(F,A,mode=MODE){if(mode==='old')return;
 let left=F.stop||0,cap=null/* the blow that is landing just now may hold so long */,theirs=0/* the enemy's own doing */,swing=null,met=new Set(),at=-9;
 const most=()=>mode==='0'?0:cap??(theirs?Infinity:F.clock-at<.25&&swing===A.hands.now?.id?0/* that swing has held already: not again for the ground it hits */:weigh(A.hands.now));
 Object.defineProperty(F,'stop',{configurable:true,enumerable:true,get:()=>left,set:v=>{left=v<=left?v:Math.max(left,Math.min(v,most()))}});
 const own=(o,k)=>{const f=o[k];o[k]=function(...a){theirs++;const c=cap;cap=null;try{return f.apply(this,a)}finally{theirs--;cap=c}}};own(F.him,'step');own(F,'wound');own(F,'ripple');
 // the sound of the swing waits as long as the blade does
 const hold=F.snd.hold?.bind(F.snd);if(hold)F.snd.hold=s=>{s=Math.min(s,left*.97);if(s>0)hold(s)};
 const land=A.land;A.land=function(b){const id=b.strike.id??b.strike,was=cap,t0=at;if(id!==swing||F.clock-at>1.5){swing=id;met=new Set()}
  const first=!met.size||met.has(b.target)&&b.strike.weapon!=='harvester'/* his scythe and the great one are one blow */,g=this.find(b.target),v=first?holds(b,g?.hp>0&&b.dmg>=g.hp):0;if(first)met=new Set();met.add(b.target);cap=b.stop=mode==='0'?0:v;if(v)at=F.clock;
  try{return land.call(this,b)}finally{cap=was;if(v&&mode!=='0'&&left<v-1e-9){/* nobody was struck after all (fate-execute.js: held) */met.delete(b.target);at=t0}}}}
