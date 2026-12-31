# Severance (`fategun`), the Fate gun

The Cinder Maw's twin: the same type, moves, reach, reload and plain harm. Fate instead of Chaos: another light, no price in blood, and each hit may execute.

| What | Where |
|---|---|
| Numbers of the trait (12 in 100, a boss takes double) and its words on the card | `game/vista/js/chaos-weapon.js`: `FATE`, `TRAITS`, `traitSays` |
| The colours of Fate, pearl | `game/vista/js/maw-fx.js`: `FATE`, `fateColours()`. `chain-fx.js` and `hero-chain.js` take theirs from there |
| What it does: held by the thread, cut, gone | `game/vista/js/fate-execute.js` |
| What is seen of it | `game/vista/js/fate-fx.js`, `gpu/wgsl/fate-*.wgsl` |
| The shot: its body of spun pearl, the threads out of it, the light it throws on stone and enemies | `fate-blast.wgsl`, `fate-skein.wgsl`, `fate-shine.wgsl` |
| How mother-of-pearl takes the light (rose, blue, gold-green): every Fate shader asks there | `fate-pearl.wgsl` |
| The threads from above and the cut | `fate-thread.wgsl`; how long he hangs: `HOLDS`, `APART`, `STILL` in `fate-execute.js` |
| Sword into gun: the crown over the ground | `chain-burst.wgsl`: `fate()` |
| Which gun has whose fire | `game/vista/js/scattergun-fx.js`: `FIRES`, by `infusion` in `weapons.json`; `A.gun.fire('Fate')` |

Another Fate weapon needs only `"infusion": "Fate"` in `weapons.json`: the roll goes with the element of the blow.

    node make.mjs                    the model out of pistol.glb
    python snap.py <snd folder>      the sound of the thread
    node trait.mjs                   the rules, without a browser (all specials of the gun with sword, dagger and torch too)
    node game.mjs [dead|pack|bellwraith]   the same on the page, with the mouse
    node first.mjs [fategun|pistol] [--tier Medium]   does the first shot or the first execution hitch
    node ../maw-cost.mjs --gun fategun [--tier Medium] [--fate]   what it costs the card, only when the card is free
    node giant.mjs <folder>          his shot and the giant's (Giant's Bone), a picture of each
    node card.mjs [folder]           demo=1&hold=fategun, and what its card says
    GAME=<other version>/game node chaos-same.mjs a.json    is the Cinder Maw still what it was: compare two of these files
    node ../maw-look.mjs --gun fategun --chance 1 ...       pictures and films

`gpu-fight.html?demo=1&hold=fategun`; without a bag `?bag=0&hold=fategun` or `?bag=0&hands=longsword+fategun`. `ARMS.fate.chance=1` in the console: every hit executes.
