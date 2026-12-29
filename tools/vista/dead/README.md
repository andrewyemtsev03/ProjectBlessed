# The Frozen Dead, and how far a hit throws

The owner's rule: **if one hit kills it, it is thrown very far. If it takes two, just far.** What counts is the **share**: the damage of this hit against the enemy's full health.

| Share | What it means | On flat ground |
|---|---|---|
| under .10 | ten hits or more | nothing |
| .20 | five hits | .8 m, a stagger |
| .33 | three hits | 3 m |
| .50 | two hits | 8 m |
| 1 | one hit | 18 m |
| 2 | twice what he has | 22 m |
| 6 / 15 / 40 | far too much | 26.5 / 31 / 37 m, and never more |

Every hit moves him by its own share, not only the last one. A last blow throws at least 4 m (`finish`). To tune it: `KNOCKBACK` at the top of `js/hit-force.js`. `table` is the list above, `everything` one factor on all of it.

| File | What it is |
|---|---|
| `js/hit-force.js` | The rule and all its numbers, no three.js. |
| `js/thrown.js` | How a thrown body flies, tumbles, lands, slides, breaks and lies. Fixed steps of 1/120 s, the same at every picture rate. |
| `js/fight-dead.js` | The horde: `?enemy=dead` on `gpu-fight.html`. Its numbers stand in `DEAD` at the top. |
| `js/skeleton.js` | Their bodies, drawn all at once. `MODEL=''` is a stand-in; set it to `'assets/skeleton/skeleton.glb'` when the real one is there. |
| `js/skeleton-rig.js` | Bone names, clips and their lengths, and what the real model has to bring (top of the file). |

Every blow goes through `Armed.land` in `js/weapons-fight.js`; one line there (`measure`) writes `b.push` on it: `{share, metres, kind, kills, way, v, spin, speed, rise}`. **An enemy joins in by putting `max` (its full health) on its targets and reading `b.push` in `hurt(b)`.** The skeletons and the small Broken Wheels do. Bosses do neither, so their blows are what they were. That is on purpose: the Bellwraith has only 360 health, and a fully charged thorn-iron would throw it 9 m.

## Tools

    node tools/vista/force/test.mjs            the rule and the flight, in Node, one second
    node tools/vista/dead/test.mjs [part ..]   what is always so about the horde: fights still leaves ends
    node tools/vista/dead/play.mjs [throws|fight] [--shots folder]   with real keys and buttons; throws prints the table of distances
    node tools/vista/dead/stills.mjs [folder] [name ..]
    node tools/vista/dead/film.mjs out.mp4 [--strip sheet.jpg]
    node tools/vista/dead/perf.mjs             speed with nobody, twelve, and twelve and ten in the air
