// The bonuses a Mythic gun is given once, when it is awarded: two to six different ones, of the gun and never of the hero. Plain numbers: no three.js, no page, nothing happens on loading.
//   rollGunAffixes(random)   [{id,value},...], whole numbers, in the order of POOL. That array is what is saved
//   validGunAffixes(roll)    is it such an array? Anything else (an old save, a damaged one) counts as no bonuses
//   gunStats(w,roll)         the weapon as it shoots with them: a copy, w stays as it was; w itself without a gun or a valid roll. w is always the plain weapon, never one that came from here
//   gunAffixLines(roll)      what a card says of them
// A gun in the world carries its roll as thing.gunAffixes; TwoHands.arms (weapons.js) gives back the weapon with it. A new roll is a new array: it is not written into the old one.
const pct=(v,p)=>tidy(v*(100+p)/100),tidy=v=>+v.toFixed(6);
const POOL=Object.freeze([
 {id:'damage',min:5,max:15,says:v=>`+${v}% damage`},
 {id:'reload',min:5,max:15,says:v=>`−${v}% reload time`},
 {id:'range',min:5,max:20,says:v=>`+${v}% maximum range`},
 {id:'spread',min:4,max:12,says:v=>`+${v}° spread`},/* degrees of the whole fan */
 {id:'full',min:10,max:30,says:v=>`+${v}% full-damage distance`},
 {id:'edge',min:5,max:15,says:v=>`+${v}% of full damage kept at maximum range`}/* percentage points */
].map(Object.freeze)),FEWEST=2,of=id=>POOL.find(a=>a.id===id);
export function rollGunAffixes(random=Math.random){const whole=(a,b)=>a+Math.min(b-a,Math.floor(random()*(b-a+1))),left=[...POOL],got=[];
 for(let n=whole(FEWEST,POOL.length);n>0;n--)got.push(left.splice(whole(0,left.length-1),1)[0]);
 return POOL.filter(a=>got.includes(a)).map(a=>({id:a.id,value:whole(a.min,a.max)}))}
export function validGunAffixes(roll){return Array.isArray(roll)&&roll.length>=FEWEST&&roll.length<=POOL.length&&Array.from(roll).every(q=>{const a=of(q?.id);return!!a&&Number.isInteger(q.value)&&q.value>=a.min&&q.value<=a.max})&&new Set(roll.map(q=>q.id)).size===roll.length}
export function gunStats(w,roll){if(!w?.scatter||!validGunAffixes(roll))return w;const v=id=>roll.find(q=>q.id===id)?.value??0,s=w.scatter,harm=d=>d.map(n=>pct(n,v('damage')));
 return{...w,damage:harm(w.damage),cooldown:pct(w.cooldown,-v('reload')),scatter:{...s,range:pct(s.range,v('range')),full:pct(s.full,v('full')),edge:tidy(s.edge+v('edge')/100),halfDegrees:s.halfDegrees+v('spread')/2},
  /* a strike takes its damage from its move (weapons.js: begin) */moves:Object.fromEntries(Object.entries(w.moves).map(([h,set])=>[h,set.map(m=>m.damage?{...m,damage:harm(m.damage)}:m)]))}}
export const gunAffixLines=roll=>validGunAffixes(roll)?roll.map(q=>of(q.id).says(q.value)):[];
