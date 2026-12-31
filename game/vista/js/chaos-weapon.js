// CHAOS, one of the three infusions: such a weapon does far more harm, and hurts whoever wields it, once for each use, met or missed. That is all it does: no chain, no burn, nothing afterwards.
// The numbers and the rule, plain: no three.js, no page, nothing happens on loading. The inventory card reads CHAOS from here too. A weapon says it itself: "infusion": "Chaos" (weapons.json); its damage there is without this.
export const CHAOS=Object.freeze({damageMultiplier:2,hpCost:5});
// FATE, another: every blow has a chance to execute whoever it meets, once for each body and blow. A boss takes so much more harm of that blow instead (1: twice as much). It costs nothing and its plain harm is the weapon's own. What it does: fate-execute.js
export const FATE=Object.freeze({chance:.12,boss:1});
// THE TRAITS, by the element a weapon has (infusion). Bless has none yet
export const TRAITS=Object.freeze({Chaos:CHAOS,Fate:FATE});
// as a card says it, or null (Chaos has lines of its own there)
export const traitSays=w=>w?.infusion==='Fate'?`Fate: each hit has a ${Math.round(FATE.chance*100)}% chance to execute. Bosses take a heavy blow instead.`:null;
export const chaotic=w=>w?.infusion==='Chaos';
// has he the blood for it? With hpCost or less left the weapon refuses: no shot, no harm, no reload, nothing to be seen
export const affords=(w,hp)=>!chaotic(w)||hp>CHAOS.hpCost;
export const harm=(w,damage)=>chaotic(w)?damage.map(v=>v*CHAOS.damageMultiplier):damage;
