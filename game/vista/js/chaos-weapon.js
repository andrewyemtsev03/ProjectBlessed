// CHAOS, one of the three infusions: such a weapon does far more harm, and hurts whoever wields it, once for each use, met or missed. That is all it does: no chain, no burn, nothing afterwards.
// The numbers and the rule, plain: no three.js, no page, nothing happens on loading. The inventory card reads CHAOS from here too. A weapon says it itself: "infusion": "Chaos" (weapons.json); its damage there is without this.
export const CHAOS=Object.freeze({damageMultiplier:2,hpCost:5});
export const chaotic=w=>w?.infusion==='Chaos';
// has he the blood for it? With hpCost or less left the weapon refuses: no shot, no harm, no reload, nothing to be seen
export const affords=(w,hp)=>!chaotic(w)||hp>CHAOS.hpCost;
export const harm=(w,damage)=>chaotic(w)?damage.map(v=>v*CHAOS.damageMultiplier):damage;
