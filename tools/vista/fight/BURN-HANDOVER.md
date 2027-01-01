# Fire lasts as long as the burn: handover (Agent 156, 1 Jan 2027)

Owner's rule: whoever takes burn damage visibly burns; when the damage stops, the fire is out. Damage and durations stay as they are.

## Done: the hero, burnt by the serpent
- `js/fight-serpent.js` `get ablaze()` gives `{left: seconds, beat: 1 as it bites}` or null, straight from the rule (`this.burn`).
- `gpu/pair-fx.js` `own()` draws it: flames on his own skin (`skin`, `sets`), no clock of its own. Dies down over the last .25 s; if the rule ends early (roll) it goes out at once with smoke and sparks (`douse`).
- `wgsl/pair-burn.wgsl` `HIS`: the hero's flames are instances 192 and up (= PINS*BODIES in pair-fx.js; change both together). Thin before his chest, so that he stays visible.
- `wgsl/pair-cling.wgsl`: reads the hero's points, four numbers each. The old flame flecks and belt light in `gpu/foes/serpent-wear.js` are gone; soot and frost stay.
- `hero-chain.js`, `hero-pair.js`: one `!b.own` each, so that his own fire is not turned down while he strikes.

## Not begun
1. Enemies (`pair-fx.js` `burns()`): flames fade from .7 s before the end and drop to 58 % after 1.5 s. Make it the last .25 s and keep them higher.
2. Ember Step, whoever it caught: `gpu/ember-step.js` `wanes()` puts his flames out after 1 s, the rule burns him 3 s. Drop it.
3. Ember Step, the path: seen about 1.5 s (`BURN`), the rule's fire lies 2.8 s (`G.fire.left`). Let the rule end it.
4. The Lady's look and pools (`js/fight-lady.js` `burn`, `scald`): give her an `ablaze` getter, the hero then burns by himself.
5. Still to look through: the Last Door, the burning wheat, Thorn-iron, the Cinder Maw.
6. Chill: frost on the hero is driven by the rule's own `chill` already (`serpent-elements.js`), from reading only. The scorpion's venom is poison with the same numbers (12 in 4 s); whether it is seen that long was not looked at.
