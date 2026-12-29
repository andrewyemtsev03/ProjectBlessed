// Tier rules apply to instances, independently of the weapon or relic id.
// Affixes and unique moves are descriptions only. No rolls, stats or save data here.
export const INFUSIONS=Object.freeze(['Chaos','Bless','Fate']);
export const TIER_RULES=Object.freeze({
 Common:Object.freeze({minAffixes:0,maxAffixes:0}),
 Uncommon:Object.freeze({minAffixes:1,maxAffixes:1}),
 Rare:Object.freeze({minAffixes:0,maxAffixes:6}),
 Mythic:Object.freeze({minAffixes:0,maxAffixes:6,infusions:INFUSIONS}),
 Unique:Object.freeze({specialMoves:true})
});
export const RARITIES=Object.freeze(Object.keys(TIER_RULES));

const descriptions=a=>Array.isArray(a)&&a.every(s=>typeof s==='string'&&s.trim());
export function validMetadata({rarity,affixes=[],infusion=null,uniqueMoves=[]}={}){
 if(!RARITIES.includes(rarity)||!descriptions(affixes)||!descriptions(uniqueMoves))return false;
 const rule=TIER_RULES[rarity];
 if(rule.infusions?!rule.infusions.includes(infusion):infusion!==null)return false;
 if(rule.specialMoves)return uniqueMoves.length>0; // no affix count specified for Unique
 return !uniqueMoves.length&&affixes.length>=rule.minAffixes&&affixes.length<=rule.maxAffixes;
}

// Only Cinder Maw is confirmed. Leave items without authored affixes or infusions
// out of Uncommon and Mythic until those properties exist.
const common={rarity:'Common'},rare={rarity:'Rare'};
const defaults={
 weapon:{torch:common,longsword:common,dagger:common,thornblade:rare,pistol:{rarity:'Mythic',infusion:'Chaos'}},
 relic:{ember_step:common,stagger_ring:common,stomp:rare,giants_bone:rare,
  hanged_hand:{rarity:'Unique',uniqueMoves:['Seize the enemy']},
  dead_king:{rarity:'Unique',uniqueMoves:['Echo your swings']}}
};

export function metadataFor(kind,id,instance){
 const items=Object.hasOwn(defaults,kind)&&defaults[kind];
 const base=items&&Object.hasOwn(items,id)?items[id]:common;
 const rarity=instance?.rarity??base.rarity;
 const source=rarity===base.rarity?base:{};
 const item={rarity,affixes:instance?.affixes??[],infusion:instance?.infusion??source.infusion??null,uniqueMoves:instance?.uniqueMoves??source.uniqueMoves??[]};
 const data=validMetadata(item)?item:base;
 return {rarity:data.rarity,affixes:[...(data.affixes||[])],infusion:data.infusion??null,uniqueMoves:[...(data.uniqueMoves||[])]};
}
export function rarityFor(kind,id,instance){return metadataFor(kind,id,instance).rarity}
