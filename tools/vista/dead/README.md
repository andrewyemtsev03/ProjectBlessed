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

**The skeletons have a table of their own** (`light`), because every blow is many times their 6 health and the table above threw them out of the picture. Harder still throws farther:

| Hit | Share | Asked | Comes to lie, with the slide (level ground) |
|---|---|---|---|
| Dagger, torch | 2.8, 3.5 | 4.3, 4.5 m | 5.1, 5.6 m |
| Longsword, critical | 6, 11 | 5.3, 6.4 m | 6.4, 7.5 m |
| Thorn-iron, tap to bury | 12 to 23 | 6.6 to 8.4 m | 7.7 to 9 m |
| Full charge, the Stomp | 34 and more | 9.5 m, never more | 10.7 m |

Whoever is knocked over by a flying one goes at least 3 m (`bowled`). They are thrown **the way the blade really goes** as it meets them (`b.goes`, written by `js/weapons.js` from the blade itself), with a little of it away from the hero (`aside`). A cut from above and a thrust throw straight away from him. An enemy asks for both with `light:true` on its targets; the Wheels do not, and are thrown as before.

Three of the horde stand on the bridge from the first moment and after every restart (`DEAD.bridge`: metres along and across it). They belong to the thirty.

Every hit moves him by its own share, not only the last one. A last blow throws at least 4 m (`finish`). To tune it: `KNOCKBACK` at the top of `js/hit-force.js`. `table` is the list above, `everything` one factor on all of it.

| File | What it is |
|---|---|
| `js/hit-force.js` | The rule and all its numbers, no three.js. |
| `js/thrown.js` | How a thrown body flies, tumbles, lands, slides, breaks and lies. Fixed steps of 1/120 s, the same at every picture rate. |
| `js/fight-dead.js` | The horde: `?enemy=dead` on `gpu-fight.html`. Its numbers stand in `DEAD` at the top. |
| `js/skeleton.js` | Their bodies, from `assets/skeleton/skeleton.glb`: 29 stiff bones, each drawn once for all of them. `skeleton` near, `skeleton_low` from about 5 to 7 metres on and for the shadows. `FEEL` and `SKULL`: how they take light. |
| `js/skeleton-rig.js` | Bone names, and `CLIPS`: which clip of the file is used for what, how much faster and up to where (the claw 1.35 times, the rise 1.5 times, sinking is the rise backwards). |

Every blow goes through `Armed.land` in `js/weapons-fight.js`; one line there (`measure`) writes `b.push` on it: `{share, metres, kind, kills, way, v, spin, speed, rise}`. **An enemy joins in by putting `max` (its full health) on its targets and reading `b.push` in `hurt(b)`.** The skeletons and the small Broken Wheels do. Bosses do neither, so their blows are what they were. That is on purpose: the Bellwraith has only 360 health, and a fully charged thorn-iron would throw it 9 m.

## Tools

    node tools/vista/force/test.mjs            the rule and the flight, in Node, one second
    node tools/vista/dead/remains.mjs         a bone that falls off the bridge does not take the rest of him away. In Node, some seconds
    node tools/vista/dead/rocks.mjs           rock does not throw up who came down on it: the worst throws of the real fight again, on its real ground; and he lies still about a second after his fall. In Node, some seconds
    node tools/vista/dead/test.mjs [part ..]   what is always so about the horde: fights still leaves ends
    node tools/vista/dead/play.mjs [throws|fight] [--shots folder]   with real keys and buttons; throws prints the table of distances
    node tools/vista/dead/swings.mjs [start|ways|fight] [--shots folder]   the three on the bridge as the page opens and after R; which way and how far real strokes throw
    node tools/vista/dead/sound.mjs [--out folder]   every recording that starts when one is struck and lands, and how much each of them rings
    node tools/vista/dead/rock-watch.mjs --out folder [--from 0 --to 12]   ordinary kills onto the rocks beside the walkway in the running game: who comes up again, trembles, or lies in stone, with pictures. --thrown file: with another thrown.js, for before and after (shots/settle.jpg: three of them coming to rest)
    node tools/vista/dead/stills.mjs [folder] [name ..]
    node tools/vista/dead/film.mjs out.mp4 [--strip sheet.jpg]
    (the tests open the page with `bag=0`: with the bag, a weapon given by hand from a script is taken out of his hand again)
    node tools/vista/dead/perf.mjs             speed with nobody, twelve, and twelve and ten in the air
