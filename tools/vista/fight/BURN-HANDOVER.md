# Fire lasts as long as the burn: handover (Agent 156, 1 Jan 2027)

Owner's rule: whoever takes burn damage visibly burns; when the damage stops, the fire is out. Damage and durations stay as they are.

## Done: the hero, burnt by the serpent
- `js/fight-serpent.js` `get ablaze()` gives `{left: seconds, beat: 1 as it bites}` or null, straight from the rule (`this.burn`).
- `gpu/pair-fx.js` `own()` draws it: flames on his own skin (`skin`, `sets`), no clock of its own. Dies down over the last .25 s; if the rule ends early (roll) it goes out at once with smoke and sparks (`douse`).
- `wgsl/pair-burn.wgsl` `HIS`: the hero's flames are instances 288 and up (= PINS*BODIES in pair-fx.js; change both together). Thin before his chest, so that he stays visible.
- `wgsl/pair-cling.wgsl`: reads the hero's points, four numbers each. The old flame flecks and belt light in `gpu/foes/serpent-wear.js` are gone; soot and frost stay.
- `hero-chain.js`, `hero-pair.js`: one `!b.own` each, so that his own fire is not turned down while he strikes.

## Done since
- Enemies (`pair-fx.js` `burns()`): flames for as long as `A.fire.on` has them, down over the last .25 s. Twelve bodies at once (`BODIES`). This covers everything that burns through `Burning` (weapons.js): torch, its pair moves, the chain moves, Ember Step, a torch in the giant's hand, the Last Door and the Beast as targets.
- Ember Step (`gpu/ember-step.js`): the path dies down from .2 s (`LAST`) before the rules' fire is out; whoever it caught burns by his own burn. `wanes()` is gone.
- The Lady (`fight-lady.js` `ablaze`, `hot`): burns while her look or a pool takes health from him, and .25 s more. The same for burning wheat (`fight-serpent.js` `stands`).
- By day the lamp of whoever burns is nearly off: on sand it was a pale spot.

## Looked through, no burn rule there
Thorn-iron and the Cinder Maw: single blows, nothing ticks. The Last Door's own fire strikes once.

## Open
- The scorpion's venom (12 in 4 s) is poison, not fire: a few green drops that thin out while it still hurts (`scorpion-fx.js`, `S.venom`). The owner has not been asked.
- Chill: frost on the hero follows the rule's own `chill`, from reading only.
