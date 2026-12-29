# The Frozen Dead, and the strength of a hit

The owner's rule: **the strength of your hit against the enemy's strength.** What is left over moves him. As strong as he is: he hardly flinches. A bit stronger: a step back. Far stronger: he flies.

| File | What it is |
|---|---|
| `js/hit-force.js` | The rule and all its numbers, no three.js. `STRENGTH.hero` is the one number for how strong the hero is (1 today): raise it and everything flies farther. `ENEMIES` says how strong each enemy is. |
| `js/thrown.js` | How a thrown body flies, tumbles, lands, slides, breaks and lies. Fixed steps of 1/120 s, the same at every picture rate. |
| `js/fight-dead.js` | The horde: `?enemy=dead` on `gpu-fight.html`. Its numbers stand in `DEAD` at the top. |
| `js/skeleton.js` | Their bodies, drawn all at once. `MODEL=''` is a stand-in; set it to `'assets/skeleton/skeleton.glb'` when the real one is there. |
| `js/skeleton-rig.js` | Bone names, clips and their lengths, and what the real model has to bring (top of the file). |

Every blow goes through `Armed.land` in `js/weapons-fight.js`; one line there (`measure`) writes `b.push` on it: `{strength, enemy, ratio, metres, kind, way, v, spin}`. An enemy moves only if its `hurt(b)` reads that. So far only the skeletons do. A new light enemy gets a `strength` in `ENEMIES` (or on its target) and throws itself with `thrown.js`, as `fight-dead.js: kill` does.

## Tools

    node tools/vista/force/test.mjs            the rule and the flight, in Node, one second
    node tools/vista/dead/test.mjs [part ..]   what is always so about the horde: fights still leaves ends
    node tools/vista/dead/play.mjs [throws|fight] [--shots folder]   with real keys and buttons; throws prints the table of distances
    node tools/vista/dead/stills.mjs [folder] [name ..]
    node tools/vista/dead/film.mjs out.mp4 [--strip sheet.jpg]
    node tools/vista/dead/perf.mjs             speed with nobody, twelve, and twelve and ten in the air
