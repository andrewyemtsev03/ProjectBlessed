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

## Every other lasting harm (looked at in the game, 1 Jan 2027)

| State | Rule | Seen | |
|---|---|---|---|
| Beast's venom on the hero | 4 s, 12 harm; a roll or his death ends it | was: a few grains that thinned out. Now full strength for 4 s, gone .15 s after; a roll flings it off | fixed: `gpu/foes/venom-wear.js`, driven by `S.venom` |
| Chill on the hero (serpent) | held up to 3 s, thaws in 1 s | rime and breath follow `chill` to nought, also when it is weak (.31) | follows |
| Frozen enemies (Still Heart) | 3 s, bosses 1 s | ice at .2 s left, off after | follows |
| Held by the Hanged Man's Hand | 4 s after the last hand closes | arms hold them to the end, then sink | follows |
| Burning enemies, twelve at once | 2 to 4 s by weapon | all twelve to the end | follows; flames at the tips of tails are smaller now |
| Dazed (Club-Tail 1.8 s, Beast 2.2 s at a wall) | the state itself plays the clip | from reading only | follows |
| Guard broken by a caught blow (`bare`) | 1 to 1.3 s open | a beast of the beach reels only .5 s | not harm; left, its length is a rule |

No bleeding rule exists. The brand's `blinds` is only a word for its flash: nobody is blinded.

## Open
- Flames for twelve enemies at once (`BODIES`); a thirteenth burns without.
