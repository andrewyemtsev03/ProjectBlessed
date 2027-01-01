# The animals of the green region

Made like the shore's (`../shore-foes/`), whose steps are used where they fit. The game's file is `game/vista/assets/world/foes/<kind>/<kind>.glb`; the animal is `js/hog.js` (body and senses), `hog-pose.js` (how it moves), `hog-clips.js` (the moves as tables), `hog-snd.js` (sounds), `roam-hog.js` (how it fights, with THE OWNER'S NUMBERS on top).

## The Tusk hog, from the sculpt to the game

`W` is a work folder on a big drive, `S` is `tools/vista/shore-foes`, `K` is `tools/vista/world-foes/hog`. `HERO_MODULES` is a folder with the node packages; steps with * also need `@gltf-transform/functions`.

1. `node $S/1_shape.mjs` *: the sculpt, 2.0 m long, nose along +x
2. `node $K/2_mid.mjs $W 200000`
3. `python $K/3_shell.py $W`: the fur combed flat to a skin, its longest tufts written down
4. `python $K/4_weights.py $W` (the bones: `rig.py`)
5. `node $S/5_near.mjs $W 14500 '[[0.62,1.01,2.6],[0.50,0.62,1.6]]'`: the head keeps more
6. `python $S/6_bake.py $W unwrap '[[0.60,1.01,1.7]]'`, `python $K/5_strip.py $W` (room for the bristles at the right edge), then `6_bake.py $W bake color 2048 .09`, `normal 2048 .09`, `rm 2048 .05`, `ao 2048 .05`
7. `python $K/7_paint.py $W`: the colours. How dark the coat and how pale the crest are stand in `coat`
8. `python $K/8_dump.py $W`: rest pose, lids, 5000 bristles
9. `FOE_DIR=world/foes node $S/9_pack.mjs $W` *

To look: `node $K/sketch.mjs out.jpg "charge:0-1"` draws the moves without a browser; `node $K/look.mjs stand|fight|near|dead|pair|toss` takes pictures of the running game.

## To place a pack

In a place that is opened with `?roam=<name>` (`js/roam-places.js`) add to its `pack` anchors `{id:'hogs1',position:[x,z],radius:5,kind:'hog'}`; `size:4` fixes how many. Give a pack at least 12 m of flat, open ground, with something solid at the edge for them to run into.

Sizes, attacks, warnings and how the pack behaves follow the Tusk hog's card in `design/world/first-green/creatures.md`. A hog that runs into an animal of another kind dazes itself and hurts that one by its own rules (`roam-hog.js`: rams); what is too heavy to be shoved is a wall to it.

## The Barn hog

The same body, moves and rules. `python $K/7_paint.py $W barn`, `python $K/8_dump.py $W 2600 barn`, `FOE_DIR=world/foes node $S/9_pack.mjs $W/barn`. Its numbers are `BARN` in `roam-hog.js`; a third kind of hog is one more table there and one more `kind(...)` at the end. In a place: `kind:'barnhog'`.

## The Haulers, and every masked man after them

The man is `js/hauler.js` (body and senses), `man-pose.js` (how a man of this build moves; no Hauler in it), `hauler-clips.js` (his moves as tables), `hauler-snd.js`, `rope.js` (a rope between two, with weight, that can be cut), `roam-hauler.js` (how the pairs fight, with THE OWNER'S NUMBERS on top). `H` is `tools/vista/world-foes/hauler`, `M` a work folder.

1. `HERO_MODULES=... node $S/1_shape.mjs` * with the length `h1.95` (his height). Not `2_mid.mjs`: that is for the hogs and fails on a man
2. `python $H/4_weights.py $M` (the bones and the points where rope and hands are: `rig.py`)
3. `AXIS=1 node $S/5_near.mjs $M 21000 '[[1.64,1.96,2.0],[0.60,1.0,0.85],[0,0.2,1.2]]'` (finer parts by height)
4. `python $S/6_bake.py $M unwrap`, then `bake color|normal|rm|ao 2048 .03`
5. `python $H/7_paint.py $M` (skin, leaf, mask, stone dust), `python $H/8_dump.py $M`, `FOE_DIR=world/foes node $S/9_pack.mjs $M 5000` *
6. The rope: `rope.py`, packed the same way. Half a rope; the other half is the same file turned round

To look: `node $H/sketch.mjs $M out.jpg "haul@3.5" "die" "up/-1"` draws the moves without a browser; `node $H/look.mjs men|rope|cut` takes pictures of the running game.

Another masked man: `create({kind,does})` in `hauler.js` takes another body file with the same bones and another table of moves. In a place: `kind:'hauler'`, always an even number (`size:2`, `4`, `8`), at least 14 m of flat ground.

## The Rope men

A Hauler's body with other gear, made in code: `js/roam-ropeman.js` (how they fight, with THE OWNER'S NUMBERS on top), `ropeman-clips.js` (moves), `ropeman-snd.js`, `rope-line.js` (the sling, its stone, the line with the hook), `roam-marks.js` (two kinds share the ground marks). `T` is `tools/vista/world-foes/ropeman`, `M` the Hauler's work folder after his step 5.

1. `python $T/make.py $M $RM`, `FOE_DIR=world/foes node $S/9_pack.mjs $RM 5600` * (gear: `gear.py`)
2. `python $T/line.py $LM`, `FOE_DIR=world/foes node $S/9_pack.mjs $LM 2400` * (the joint lengths stand in `rope-line.js` too: `DS`, `DL`)

To look: `DOES=ropeman-clips node $H/sketch.mjs $RM out.jpg "sling_wind"` without a browser; `node $T/look.mjs ropemen|watch` and `node $T/look-hook.mjs` in the running game.

In a place: `kind:'ropeman'`, `size:3`. They keep 7 to 10 m from him, so 12 m of open, fairly even ground all round the middle; steps over 0.55 m end the lane of a hook. Haulers whose ground is nearer than 14 m wake with them, and they fight as one (`?enemy=watch`).
