# The twin blades

Two Uniques that share the endless spin and nothing else. `twinchaos` "Ruinwheel" (Chaos, dark crescents) is finished. `twingrace` "Vesper Halo" (Grace, pale gold swords; the inner id of the element stays `Bless`) has had its own round as well. Both names are proposals. Both are in the demo bag. To try one at once: `gpu-fight.html?enemy=dead&arsenal=1&hold=twinchaos` or `hold=twingrace`.

## Both: the spin
| Button | Move |
|---|---|
| right held | the whirlwind: he draws back, then goes round twice a second for as long as it is held, at nearly his full run, wherever the keys say. 2.4 m reach, everyone in it struck at every pass: the dead are flung out, the living dragged round by the rim. A tap is one turn |
| let go | he runs out of speed onto the cursor and stands; the wheel is gone within a second |
| roll in the spin | breaks it at any moment |

Owner, 2 Jan: it must read as a man swinging a heavy two-bladed weapon, not as a ring. So: haft and blades stay bare and lit; each blade drags a trail of its own (`gpu/wgsl/twin-wheel.wgsl`, `whirl` in `twinblade-fx.js`, hung on where the two points really are), a quarter turn long, brightest at the steel and the rim, and between the two there is ground. His turn is not even: `FEEL.heave` faster as a blade comes by before him (that is where he goes, or the cursor), and the clip `twin_spin` is laid on it, hips first. There the air, a streak and a small push in the camera: the beat. The first two a blade meets it drags through (`FEEL.drag`); only the first bursts.

## Ruinwheel: it hooks, and gathers them
| Button | Move | Clip |
|---|---|---|
| left, 1 | the reap: wide and flat from his right to his left, the hollow edge first. Whoever lives through it is drawn nearer | `twin_reap` |
| left, 2 | back again low, at their legs, and nearer still | `twin_low` |
| left, 3 | the wheel: the haft turned over once upright beside him, two blows, and these throw them away | `twin_mill` |
| left in the spin | the haul: a crescent into the ground before the cursor, its fire runs on under the ground, he tears it back, and whoever stood there comes to his feet | `twin_haul` |

## Vesper Halo: it goes along a line
| Button | Move | Clip |
|---|---|---|
| left, 1 | a thrust forward, right shoulder first: through everyone between him and the point | `twin_thrust` |
| left, 2 | the other blade straight back, into who stands behind him; he does not turn round | `twin_back` |
| left, 3 | that blade over the top and straight down before him; the ground opens along the line | `twin_cleave` |
| left in the spin | the lance: he runs 3.6 m behind the point, through everyone on the line | `twin_lance` |

A thrust leaves a spear of fire along its way (`gpu/wgsl/twin-line.wgsl`, `line` in `twinblade-fx.js`) and strikes whoever stands on that line, each once (`pierces`). In these four moves his chest is turned to his left: turned the other way his arms cross and the rear blade lies in his shoulder. The gold in the blades (`both.swell`) breathes at rest, gathers before a blow, flares and cools.

All numbers the owner sets are `NUMBERS` at the top of `twinblade.js`; how it feels is `FEEL` below it. Hit-stop is in `js/hit-stop.js` (both .08): the blows and the haul hold, the spin holds nothing, its turn drags instead (`FEEL.drag`).

## The pull
A blow with `b.draw={to,most,dead}` is measured by `drawn` in `js/hit-force.js`: toward the hero instead of away, no nearer than `to`, no farther than `most`, less the heavier he is. `dead`: those it kills are torn along as well (the haul); else they fly as ever. `way` instead of `to`: dragged that way, `most` metres (the rim of the spin). Who has a staged reaction (the great ones) does not move.

## Files
- `twinblade.js` rules, both weapons (`TWINS`: name, model, own moves), the spin, his body and boots in it. `twinblade-fx.js` the air. `assets/twinblade/moves.json` clips, written by `tools/vista/weapons/twinblade/clips.mjs`; `shape.mjs` there is the weapon in numbers, for what it may not go through.
- Models: `assets/weapons/twinblade-chaos` and `twinblade-grace`. `about` in `TWINS` turns the file about its haft so that blade A bulges to +X.
- The spin's clip does not turn: the code turns him, and sets his boots one by one (`feet`). `s.spins()` on a strike tells `hero-faces.js` to leave his facing alone.
- Pictures: `tools/vista/weapons/twinblade/item.mjs` cuts the approved paintings, `tools/vista/ui/items.mjs` makes the sizes.

## Open
- Sound: all borrowed (Thorn-iron). Wanted for both: a heavy double-bladed whoosh that can come 4 times a second, one for each blade that comes by without sounding like a machine (6 takes), getting it moving (2), running out (2), a quick cut in passing on bone, flesh, wood and bell (4 each). For Ruinwheel: the crescent into stone (3), stone torn open toward him, half a second (3), bodies dragged over stone and sand (3 each). For Vesper Halo: a straight thrust through air (4) and through a body (3).
- The Giant's Bone refuses both ("finds no hold"): they have no giant form.
