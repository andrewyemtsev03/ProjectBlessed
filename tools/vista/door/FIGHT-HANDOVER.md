# The Last Door, the fight: where it stands (Agent 146, 30 Dec 2026)

NOT READY TO MERGE. The fight runs, but he is SILENT (js/door-sound.js is a stand-in) and his new moves play old clips until Agent 145's body is in.

## Audit of the old fight
1900 health (older bosses fall in 7-15 s); only four moves; one change, at half health; the works play no part but for jars he walks or kicks through; effects are generic grains and snow puffs from the shrine; flank and back nearly always safe; no phases on his bar.

## Move plan (all rules written: game/vista/js/door-rules.js)
Phase 1: pull (ADMIT ONE), kick (HINGE KICK), stamp (THRESHOLD, then roof glass in marked places), clap (both leaves, splinters run on), fall (THE DRAWBRIDGE, he lies open), beam (LAST LIGHT).
Phase 2, from .66, a hinge tears: reap (torn leaf swept low), knock (three knocks, roof comes down), glass in the draught, beam goes there and back, two kicks.
Phase 3, from .33, he burns: brace (jets under the shut door, then where there was room), ring after the stamp, half-hall beam, three kicks.
Grip broken after 20 blows: 5.6 s open, blows count 1.75. 6000 health, size 1.6. Never heals in a fight.

## Finished and proven
- Rules: `node tools/vista/door/test.mjs rules` all pass (every tell at least .6 s, a roll in time saves, leash, phases, no healing).
- Simulated players (`sim.mjs 60`): fair wins 37 of 100 (91-106 s); careful 80 of 100 (159-227 s), just under the target of 82. The `players` part of test.mjs was never run.

## Half done
- js/fight-door.js: the fight rebuilt on the rules. Only clap and fall were seen in the real game (console clean, WebGPU, game camera).
- gpu/foes/door-fx.js + wgsl/door-{at,map,floor,bits}.wgsl: floor warnings, scorch map, dust, flame, sparks, oak, brick, glass. Only clap and fall looked at, two rounds. Effects of all other moves are written but NEVER SEEN.
- Last look, still wrong: flames along the flanks of the fall are white tubes in the first moment; crushed brick reads pale pink; the clap's border still a little drawn-on.
- Body: the old one, drawn at 1.6 by a fallback in fight-door.js (GROWN); missing clips borrow others (LIKE). In the clap and fall pictures he does not clap or fall.

## Not begun
- Sounds (prefix door-, unique names) and death-sounds.mjs; nobody on the crew can hear, check by numbers.
- js/lastdoor-light.js and wgsl/door.wgsl still have literals for the old size and narrow sweep.
- Phase marks on his bar: `marks:[.66,.33]` in the door's line of js/fight-foes.js.
- Hit zones against the body, old door tests (tools/vista/fight, door/check.mjs), tools/check/check.mjs, frame rate (UNMEASURED), films, stills, preview.

## Exact next step
`node tools/vista/door/play.mjs --out DIR --only clap,fall` (needs playwright-core and sharp in tools/vista/node_modules), fix the three faults above, then the same for the other moves two at a time; sheet.mjs puts the pictures side by side. Then sounds, then Agent 145's body.

## Agreed with Agent 145
play(name,{wind,rest,side,fury,beats,len,back}); clips clap, fall, tear, reap, brace, knock, rage, reel{len}; the fight sets d.phase 1-3, d.beamRange, d.beamAim={angle,strength}|null, d.down each step. Body numbers stay in lastdoor.js, fight numbers in door-rules.js.
