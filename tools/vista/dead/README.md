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

**The skeletons have a table of their own** (`light`), because the table above threw them out of the picture. It says how far the blow that *ends* one throws him; one he lives through drives him back over his heels:

| Last blow | Share | Asked | Comes to lie, with the slide (level ground) |
|---|---|---|---|
| Dagger, torch | .34, .42 | 4.7, 5.0 m | 5.9, 6.1 m |
| Longsword, critical | .74, 1.3 | 5.8, 7.1 m | 7.0, 7.8 m |
| Thorn-iron, tap to bury | 1.5 to 2.8 | 7.3 to 9 m | 8.2 to 9.9 m |
| Full charge | 4.1 and more | 10 m, never more | 10.8 m |

## How many blows he takes

`DEAD.hp` in `js/fight-dead.js` is **50**: the longsword (31 to 42) needs exactly two, whatever the dice say. Later passives that add damage bring one-shots back by themselves. Asked of real strokes by `blows.mjs` (least harm / most harm):

| Weapon | Blows |
|---|---|
| Longsword, either hand | 2 / 2 (a crit, 56 to 76, may end him at once: so chosen) |
| Dagger | 4 / 3 |
| Torch | 3 / 2 |
| Cinder Maw, close and at 4 m; at 5.5 m | 1; 2 |
| Thorn-iron, any stroke | 1 |
| Both buttons: Brand; two longswords; two daggers | 2 hits of one move; 2 hits of one move; 3 / 2 hits |
| Gout of fire | 3 (at the least harm its fire ends him) |
| Ember step; Hanged Hand; Stagger ring | 2 and its fire; 4 / 3; 9 / 5 |
| Specials of two presses: sword then gun, the gun from above; gun then sword, the lunge | 1 (126 and more; 53 and more) |
| two swords, the round cut | 1 or 2 (43 to 59) |
| Widow's Hook (`?arsenal=1`): swung; slammed; hauled in | 2 / 2; 1; none: he is dragged unharmed, and gets up without what he had lost |
| Chaos Harvester: he and Death together; Death alone, farther out; the full circle | 2 hits of one move; 1; 1, close by at the least harm 2 hits of one move |
| In the ice (Still Heart) | 1, whatever strikes him |

**The first blow** breaks what it meets off him for good. A heavy one (`weight` .75 and more, and two fifths of his health) always takes the ribs of one side in one piece, mostly the forearm with its hand too, now and then the jaw: they go up out of the dust, over and over, and are clear of him already while the picture holds (`lead` in `loses`). A light one takes a rib, a hand or nothing. So one sees from the game's camera what is gone; and he is driven back, steps and catches himself, never twice running the same way. **The last** takes him apart from where he was struck. All of it, with its numbers (`HITS`), is `js/bone-hits.js`.

A body that flies into another does 20 to him (`HITS.bowl`): it breaks a whole one and ends one who is broken already. They are thrown **the way the blade really goes** as it meets them (`b.goes`, written by `js/weapons.js` from the blade itself), with a little of it away from the hero (`aside`). A cut from above and a thrust throw straight away from him. An enemy asks for both with `light:true` on its targets (what bursts up and out of a point, like the Hook's slam, throws each away from that point, also towards the hero); the Wheels do not, and are thrown as before.

**How big they are** is one number, `SIZE` in `js/skeleton-rig.js` (1.1). The body, broken bones, how thick they are to the ground, where and how high he is met follow it by themselves. In metres beside it, to be changed with it: `near`, `apart`, `reach`, `step` in `DEAD`, `back` in `HITS`, `light` in `KNOCKBACK` (its last line stays at 10 m, or he leaves the picture).

Three of the horde stand on the bridge from the first moment and after every restart (`DEAD.bridge`: metres along and across it). They belong to the thirty.

Every hit moves him by its own share, not only the last one. A last blow throws at least 4 m (`finish`). To tune it: `KNOCKBACK` at the top of `js/hit-force.js`. `table` is the list above, `everything` one factor on all of it.

| File | What it is |
|---|---|
| `js/hit-force.js` | The rule and all its numbers, no three.js. |
| `js/thrown.js` | How a thrown body flies, tumbles, lands, slides, breaks and lies. Fixed steps of 1/120 s, the same at every picture rate. |
| `js/fight-dead.js` | The horde: `?enemy=dead` on `gpu-fight.html`. Its numbers stand in `DEAD` at the top. |
| `js/bone-hits.js` | What a blow does to him: the first, the last, splinters, dust, camera. Laid over the Mind of `fight-dead.js`. |
| `js/bone-cut.js`, `js/bone-rig.js` | Where the bones break, and the points and joints of what flies. |
| `js/skeleton.js` | Their bodies, from `assets/skeleton/skeleton.glb`: 29 stiff bones, each drawn once for all of them. `skeleton` near, `skeleton_low` from about 5 to 7 metres on and for the shadows. `FEEL` and `SKULL`: how they take light. |
| `js/skeleton-rig.js` | Bone names, and `CLIPS`: which clip of the file is used for what, how much faster and up to where (the claw 1.35 times, the rise 1.5 times, sinking is the rise backwards). |

Every blow goes through `Armed.land` in `js/weapons-fight.js`; one line there (`measure`) writes `b.push` on it: `{share, metres, kind, kills, way, v, spin, speed, rise}`. **An enemy joins in by putting `max` (its full health) on its targets and reading `b.push` in `hurt(b)`.** The skeletons and the small Broken Wheels do. Bosses do neither, so their blows are what they were. That is on purpose: the Bellwraith has only 360 health, and a fully charged thorn-iron would throw it 9 m.

## Tools

    node tools/vista/force/test.mjs            the rule and the flight, in Node, one second
    node tools/vista/dead/remains.mjs         a bone that falls off the bridge does not take the rest of him away. In Node, some seconds
    node tools/vista/dead/rocks.mjs           rock does not throw up who came down on it: the worst throws of the real fight again, on its real ground; and he lies still about a second after his fall. In Node, some seconds
    node tools/vista/dead/test.mjs [part ..]   what is always so about the horde: fights still leaves ends
    node tools/vista/dead/blows.mjs [sword|table|chain|trial]   how many blows he takes: the longsword at every harm with either hand, and every weapon; chain: the specials of sword and gun; trial: Widow's Hook and Chaos Harvester. The last two also measure which way his bones go
    node tools/vista/dead/hits.mjs --only along,three --strip|--film --out folder [--dist 6]   the two blows looked at, scene by scene, with every weapon, relic and fire (the Hook: --query arsenal=1, the Harvester: --query "arsenal=1&hold=harvester"); --join makes one film of them
    node tools/vista/dead/play.mjs [throws|fight] [--shots folder]   with real keys and buttons; throws prints the table of distances
    node tools/vista/dead/swings.mjs [start|ways|fight] [--shots folder]   the three on the bridge as the page opens and after R; which way and how far real strokes throw
    node tools/vista/dead/sound.mjs [--out folder]   every recording that starts when one is struck and lands, and how much each of them rings
    node tools/vista/dead/rock-watch.mjs --out folder [--from 0 --to 12]   ordinary kills onto the rocks beside the walkway in the running game: who comes up again, trembles, or lies in stone, with pictures. --thrown file: with another thrown.js, for before and after (shots/settle.jpg: three of them coming to rest)
    node tools/vista/dead/stills.mjs [folder] [name ..]
    node tools/vista/dead/film.mjs out.mp4 [--strip sheet.jpg]
    (the tests open the page with `bag=0`: with the bag, a weapon given by hand from a script is taken out of his hand again)
    node tools/vista/dead/perf.mjs             speed with nobody, twelve, and twelve and ten in the air

## How alive they are

`js/skeleton-alive.js` lays over the clips what makes one of them another than the next: stance, gaze, planted feet, loose weight, habits. It throws its own dice and no rule asks it anything.

- `alive.mjs` films them from near and measures gaze, slipping feet and the farthest jump of any joint in one picture (`GAME=<older copy>/game` films that one).
- `same.mjs save`, then `same.mjs check`: the same fight with the same dice in an older copy and in this one, to the last figure.
