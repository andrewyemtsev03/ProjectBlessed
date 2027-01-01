# Severance (`fategun`), the Fate gun

The Cinder Maw's twin: the same type, moves, reach, reload and plain harm. Fate instead of Chaos: another light, no price in blood, and each hit may execute.

| What | Where |
|---|---|
| Numbers of the trait (12 in 100, a boss takes double) and its words on the card | `game/vista/js/chaos-weapon.js`: `FATE`, `TRAITS`, `traitSays` |
| The colours of its pale fire, pearl warmed as candle smoke is | `game/vista/js/fate-fx.js`: `PALE`, out of `FATE` in `maw-fx.js` (cards and the skill tree keep that one). The flame itself, of the shot, the vanish and the specials (`chain-fx.js`), is `FLAME` beside it: darker in the body, stronger rose and green. `hero-chain.js` and `scattergun-fx.js` take theirs from `PALE` |
| What an execution is: he is held for a beat (`HOLDS`) while the fire climbs him, eaten from hands, feet and skull inward, 0.72 s in all (`TAKES`), a last wisp goes up where he stood, and nothing of him is left after 1.5 s; whoever roams (`roam-beast.js`) goes the same way, in the air too, look at it with `beasts.mjs`; a boss gets a flare where he was struck; on the Tyrant and the Club-tail (`great` in there, `flank` in `fate-fx.js`) it takes hold of the hide on the side he shot from, as large as the part it meets, licks up over the back and goes along with the beast, .4 s and its last thread at .74, look at it with `great.mjs` | `game/vista/js/fate-execute.js`: `TAKES`, `APART` |
| How a body is eaten, edge aglow | `game/vista/gpu/material.js`: `burnt`. Of the Frozen Dead each bone has its own number, in the bottom row of its place (`elements[3]`), of a Wheel all of him has one (`uBurn`), and his shadow goes when he is half eaten (`userData.eaten`, `gpu/shadows.js`). Both are nought at rest |
| What is seen of it | `game/vista/js/fate-fx.js`, `gpu/wgsl/fate-*.wgsl` |
| The shot, the lick over his hand, the fire that takes somebody, the flare on a boss: three kinds in one shader | `fate-blast.wgsl`; its owner's picture: `design/approved/fate-shot-pale-fire.png` |
| What the flame is made of: veils (`fireveil`: `veil` is the Court's own word), their colour (`pale`), rose and green at the end of a tongue (`skin`) | `fate-pearl.wgsl` |
| The light it throws on ground, enemies and him | `fate-shine.wgsl` |
| Streaks and rising embers | `fate-spark.wgsl` |
| How long it lasts: `LIFE` in `fate-fx.js` (1.2 s), the gun's own smoke with it: `brief` in `scattergun-fx.js` | |
| Sword into gun: the crown over the ground | `chain-burst.wgsl`: `fate()` |
| Which gun has whose fire | `game/vista/js/scattergun-fx.js`: `FIRES`, by `infusion` in `weapons.json`; `A.gun.fire('Fate')` |

Another Fate weapon needs only `"infusion": "Fate"` in `weapons.json`: the roll goes with the element of the blow.

    node make.mjs                    the model out of pistol.glb
    python breath.py <snd folder>    the sound of the fire that takes somebody
    node trait.mjs                   the rules, without a browser (all specials of the gun with sword, dagger and torch too)
    node game.mjs [dead|pack|bellwraith]   the same on the page, with the mouse
    node first.mjs [fategun|pistol] [--tier Medium]   does the first shot or the first execution hitch
    node ../maw-cost.mjs --gun fategun [--tier Medium] [--fate]   what it costs the card, only when the card is free
    node great.mjs <folder> tyrant|clubtail [shot leap both two dagger head tail back]   the flare on the great beasts, `--does run|down` while it charges or lies, `--place shore --spot surf|nests|lair` on the Lost Shore, `--cost 1` what it costs (head of the file)
    node giant.mjs <folder>          his shot and the giant's (Giant's Bone), a picture of each
    node card.mjs [folder]           demo=1&hold=fategun, and what its card says
    GAME=<other version>/game node chaos-same.mjs a.json    is the Cinder Maw still what it was: compare two of these files
    node ../maw-look.mjs --gun fategun --chance 1 ...       pictures and films

`gpu-fight.html?demo=1&hold=fategun`; without a bag `?bag=0&hold=fategun` or `?bag=0&hands=longsword+fategun`. `ARMS.fate.chance=1` in the console: every hit executes.

**By day** the shot is another fire than at night (`fate-blast.wgsl`, the branch `day>.5`): a sooty smoke, and in it three sheets of long torn tongues of pale fire that begin in the bore (`gun-stream.wgsl`, shared with the Cinder Maw), because on sunlit sand white is seen only against something dark. The night, the fire on a beast's flank and the executions are as they were. Before and after in any light: `node tools/vista/look/daylight.mjs <folder> shore severance` (header of the file).
