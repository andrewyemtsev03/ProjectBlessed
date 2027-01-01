# Handover: THRESHOLD, the Hand's marks, the dust of each place (Agent 154, 2026-12-31)

**Done**
- THRESHOLD (`gpu/foes/door-fx.js`: `burns`, `spills`, `SIGN.stamp/ring` style 3; `gpu/wgsl/door-floor.wgsl`: branch `C.z>2.5`): fire in the joints and cracks, an exact broken rim, a ring closing on him until the blow; then tongues of fire of different reach and height, smoke, embers, small fires along cracks, all gone in about a second. The wave of the last phase uses the same cracks, without the closing ring.
- The Hand (`gpu/wgsl/blow.wgsl`, the `uEye` block and `beat`; `js/fight-hand.js`, `showTap`): a pool of the bottle's liquid, one tongue more with each beat, black with a pale rim once the place is final; bone dust from the rim.
- Dust by place (`FLOOR` in `js/fight-show.js`, tints in `gpu/wgsl/grain.wgsl`): ossuary, ringers, choir. Other places as before.

**Proven, on this work before main was merged into it (f1a83f63)**
- `door/test.mjs rules` and `players`; in the game door-win, -hits, -body, -rules, -hero, -view, -seen and hand-win, -rules, -hero, -place, -kill, -sound: all passed.
- `marks.mjs --replay 25`, old code (1eb404e3) against new: the same file for the Door and for the Hand. Shrine, hero struck: five pictures the same byte for byte.
- After the merge only `tools/check/check.mjs` was run: passes.

**Not done**
- No test in the game since main was merged in.
- `hand/timing.mjs` did not run: `tools/vista/raw/hand/raw.glb` is not in this copy.
- `js/hero-moves.js` (`throws`) still throws snow in the ossuary, the loft and the choir with some special strokes: use `fx.floor` there instead of `fx.g`. Left alone, not part of the job.
- The WebGL page (`js/fight-fx.js`) keeps the old marks.

**Next step**: `FIGHT_PAGE=gpu-fight.html node tools/vista/fight/test.mjs door-win door-hits`, then `hand-win hand-rules`, on the merged code.

## The Door's warnings, 31 December, evening (Agent 153)
They break the real bricks of the glassworks: `gpu/wgsl/door-floor.wgsl`, `SIGN` in `gpu/foes/door-fx.js`. A brick belongs to a place when its middle lies inside the rule's shape, so the edge is as crooked as the paving and at most half a brick off. Holes and tilted bricks lie in the G-buffer, so the lamps light them. Inside, cracks run the way the blow goes, one manner for each move (the numbers in `SIGN`). Glass keeps its cold light, now in splinters. After the blow the fire goes out at once and the bricks settle in under half a second. This replaces what is said above about THRESHOLD's rim and closing ring. The rules were not touched. The shared marks (`ground-mark.wgsl`) are not used here: they know one lane or sector at a time, the Door has up to 24 shapes at once.

## The marks of the great beasts, 1 January (Agent 153)
The Tyrant's and the Club-tail's marks have no glowing outline any more: the ground itself breaks. `gpu/wgsl/crust.wgsl` (`slabAt`) cuts it into plates, `ground-mark.wgsl` presses them down, tilts them and opens the cracks as the blow comes near. In water the same net is foam over stirred sand.
- Fair: the edge reaches past the rule's edge by `OUT` (2 cm) and at most `JAG` (18 cm) more, never short of it; the ring of a stamp by at most 9 cm.
- `js/fight-great.js`, `signs()`: a beast only tells `mark()` what is its own. Before, one asleep within 34 m wiped out the mark of the one that was striking, one picture in eight.
- Measure: `node tools/vista/look/marks.mjs <out> tyrant|clubtail|ctyrant|cclubtail|lady|wheel|pack --fair 1 --pics 1` (`OVERLAY=` for older files, `--time`, `--bare 1`, `--late 1`, `--cost 1`). Proven against the old marks for every move on the shore by day and night, and in the Court.
- The Lady (`gpu/wgsl/lady-marks.wgsl`, `glassAt`): the light of her own window falls on the floor where she will strike, on stone that cracks (`slabAt`). The picture is one tall light of `window_light.webp`, washed and laid into the empty strip of the stain atlas (`gpu/crypt.js`, `stain`); the atlas lies upside down on the card, so `lancet()` reads 1-v. `fight-lady.js` tells the show the ground her rules really reach: spin +.1 m, charge .45 m wider on each side and as far as she strikes, glance ±1.24 rad out to 13 m, panes 1.24 m wide up to the first pillar. No rule was changed.
- The Wheels (`gpu/wgsl/wheel-mark.wgsl`, `gpu/wheel-fx.js`): split, sunken paving, two ruts, scores, and sand (Court, sundial, shore) or snow (elsewhere) thrown along the broken edge. By night heat stands in the ruts and cracks.
- Inside her marks it is calm: the bright glass only along the rim (`rimk`), farther in dark stone in big slabs (`c2`, 2.6 times the small ones) with her colours in the cracks and a faint wash; both rise in the last fifth (`beat`). Round the hero the inside steps back (`quiet`), the rim never does. Her gaze and glance are told from the first frame (`fight-lady.js`, `wn`) and lie there whole at .62 of their strength (`lady-fx.js`, `f[19]`).
- `marks.mjs` measures the Lady against her rules, not against what she tells the show: coil, waltz, aim, weep, gaze, glint, loosen. One move a call, `TEST_LIMIT=110` for glint. For gaze and glance only light outside counts as overhang: a pillar's shadow is darker and safe. `--stand 1` puts the hero into her tear or circle for the picture.
