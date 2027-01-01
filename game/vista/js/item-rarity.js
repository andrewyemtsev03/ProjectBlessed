// Tier rules apply to instances, independently of the weapon or relic id.
// Affixes and unique moves are descriptions only. No rolls, stats or save data here.
// Ids, as items, saves and effects carry them. The player reads elementWord(id): the owner renamed the element Bless to Grace (2 Jan 2027), its id stayed 'Bless'.
export const INFUSIONS=Object.freeze(['Chaos','Bless','Fate']);
export const elementWord=id=>id==='Bless'?'Grace':id;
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

// The ranks, the one place for them; what is not named is Common. Set by the Director for the owner. For now a rank is only shown: none of these has a bonus or a special move of its own, though TIER_RULES would give an Uncommon one its one (that rolling is a feature of its own). A rank here is taken as it stands, only what a thing brings along itself has to keep the rules.
const common={rarity:'Common'};
const defaults={weapon:{longsword:{rarity:'Uncommon'},thornblade:{rarity:'Rare'},pistol:{rarity:'Mythic',infusion:'Chaos'},fategun:{rarity:'Mythic',infusion:'Fate'},widowhook:{rarity:'Unique',uniqueMoves:['the burning chain reaps everyone round you']},harvester:{rarity:'Unique',infusion:'Chaos',uniqueMoves:['Death reaps with every attack']},twinchaos:{rarity:'Unique',infusion:'Chaos',uniqueMoves:['a spin without end']},twingrace:{rarity:'Unique',infusion:'Bless',uniqueMoves:['a spin without end']},mjolnir:{rarity:'Unique',uniqueMoves:['lightning called down into the hammer']}},relic:{stomp:{rarity:'Uncommon'},hanged_hand:{rarity:'Rare'},frost_bind:{rarity:'Rare'},giants_bone:{rarity:'Mythic'},dead_king:{rarity:'Unique'}}};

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
