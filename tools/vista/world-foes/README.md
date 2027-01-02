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

## The Quarry King, and every ape after him

`js/quarryking-rules.js` (his fight, with THE OWNER'S NUMBERS on top), `fight-quarryking.js` (how it meets the fight: marks, dust, floor), `quarryking.js` (ape, rope, block and slab together), `ape-pose.js` (how an ape moves; no King in it), `quarryking-clips.js` (his moves as tables), `king-rope.js` (rope and block), `quarryking-snd.js`, `roam-quarryking.js` (lone great beast), `gpu/king-ground.js` (ploughed line, craters, holes), `place-sundial-king.js` (his court, for the trial only). `Q` is `tools/vista/world-foes/king`, `A` a work folder.

1. `HERO_MODULES=... node $S/1_shape.mjs raw.glb $A h4.6 +x` *, `node $Q/2_mid.mjs $A`, `python $Q/4_weights.py $A` (bones and points: `rig.py`; it also cuts the lips apart)
2. `AXIS=1 node $S/5_near.mjs $A 62000 '[[3.35,4.6,1.7],[0.45,1.18,1.35]]'`, `python $Q/6_unwrap.py $A` (not the unwrap of `6_bake.py`: it never ends on the fur), then `python $S/6_bake.py $A bake color|normal|rm|ao 2048 .12`, all four at once
3. `python $Q/7_paint.py $A`, `python $Q/8_dump.py $A` (mouth and teeth), `FOE_DIR=world/foes node $S/9_pack.mjs $A 20000` *
4. Block `block.py` (far 1400), rope `rope.py` (2600), slab `slab.mjs` * (500), each packed the same way

To look: `WIDE=5.4 node $Q/sketch.mjs $A out.jpg "walk@2.5%90" round` without a browser; `node $Q/look.mjs sit,drag,run,round,down,fists,look,two,slab,three,dazed,die,rules` in the running game.

**The Bough apes on his bones.** A new body goes through steps 1 to 3 with its own height; `rig.py` holds the joints as shares of the King's 4.6 m, so scale them, and keep the bone names. In the game: `new Pose(bones,probe(bend,names),seed,CLIPS,scale)`, scale = height upright / 4.6 (1.6 m: .35), with a table of their own like `quarryking-clips.js`; gait, knuckles on the ground, looking and flinching come with it. Nothing in `ape-pose.js` knows the rope: leave out `orbit`, `pull` and `turns`.

In a place: `kind:'quarryking'` at a `lone` spot. He needs a flat floor of slabs 26 m across, free within 11 m of its middle; two standing stones over 2 m thick at the edge, seen from the middle, as solids (there he is dazed); nothing hanging lower than 8 m. Leash 26 m.

## The Bough apes

Three lean apes of a pack (`?enemy=apes`), a body of their own (one Tripo generation: the King's gorilla could not be made this lean, and the approved sheet has another head), on the King's bone names, made 4.6 m tall like him and shown at 1.6 / 4.6.

`js/roam-ape.js` (THE OWNER'S NUMBERS on top; the pack: who throws, who waits in the tree, pairs, jumping back, the last one), `ape.js` (the animal), `ape-clips.js` (its moves as tables; `onTrunk` and `feet`: how it holds on to a trunk of any thickness), `ape-things.js` (stone and leaves, one small body `apethings`), `ape-snd.js` (all borrowed, wanted sounds beside each line), `gpu/drop-shade.js` (the shadow that grows on the ground), `place-sundial-apes.js` (the trial ground).

The body: as the King, with the scripts of `ape/`: `$S/1_shape`, `$S/../king/2_mid`, `ape/4_weights.py W`, `AXIS=1 $S/5_near W 21000 '[[3.5,4.6,1.7],[0.8,1.7,1.35]]'`, `ape/6_unwrap.py W`, `$S/6_bake.py W bake color|normal|rm|ao 2048 .12`, `ape/7_paint.py W`, `ape/8_dump.py W`, `FOE_DIR=world/foes $S/9_pack.mjs W 5000`. Moves without a browser: `DOES=ape-clips WIDE=8 node king/sketch.mjs W out.jpg "hop@7.5" "climb" ...`. In the game: `node ape/look.mjs near|begins|pack|last`.

In a place: `kind:'ape'` in a `pack` spot with `trees:[[x,z,r,h,lx,lz],..]`: middle, how thick (radius), how high, and how far the trunk leans to x and z with every metre (`ape/trunk.mjs` measures it from the glb; turn it with the tree), in metres of the place. Or the place answers `climbs(x,z,r)` with the same list. Without trees they fight on the ground: nobody drops and the last one does not climb. Trunks: bare to 6.5 m, crown not under 7.5 m (else it hides the ape), radius up to .45; two or more within 7 m of the middle; 3 m of open flat ground round each, 14 m across for the fight. Measured at the scale 1: `treefern-12` .27, 9.8, -.018, -.052 (right); `treefern-8` has its crown too low.

## The Foreman, and the Mason after him

The great fight of the Watch (`?enemy=foreman`): `js/foreman-rules.js` (his fight, THE OWNER'S NUMBERS on top), `fight-foreman.js` (marks, targets, ice, dust), `foreman.js` (he, staff, cloak, chain, sledge, the eight and their ropes), `foreman-clips.js` (his moves, and where the staff is in each), `foreman-lines.js` (chain and ropes), `foreman-snd.js` (all borrowed; what is wanted stands there), `roam-foreman.js`, `place-sundial-foreman.js` (trial floor), `gpu/foreman-ground.js` (tracks).

The body, W = work folder, R = the finished one: `1_shape.mjs raw.glb W h1.95`, `foreman/4_weights.py W`, `AXIS=1 node $S/5_near.mjs W 24000 '[[1.64,1.96,2.0],[0.60,1.15,0.85],[0,0.2,1.2]]'`, `$S/6_bake.py` (unwrap; color|normal|rm|ao 2048 .03), `hauler/7_paint.py W`, `foreman/make.py W R`, `FOE_DIR=world/foes node $S/9_pack.mjs R 7000`. Props: `foreman/props.py P`, then `9_pack.mjs P/staff 500`, `P/chain 2600`, `P/rope 1500`. He is 1.95 m in the file and drawn 2.5 / 1.95 as large.

**The Mason on his bones.** W holds the bare man: no cloak, no fan, no shells. Copy `make.py`, leave out NET (the 42 joints K0_0 .. K5_6 of the cloak) and lay his own collar, mask binding and maul on; same bone names as the Hauler, so `create({assets,kind:'mason',size:2.6/1.95,does:<his clips>})` of `js/hauler.js` moves him. A thing in both hands: `pose.take={l,r}` with {x,y,z,k} in the frame of the root (`man-pose.js`), as `foreman.js: grips` does for the staff.

In a place: `kind:'foreman'` at a `lone` spot, the middle of the sledge; rotationY is the way it points, the eight stand up to 10 m before it. He needs level ground 38 m across, rock or blocks higher than .9 m with solids 9 to 13 m from the middle or at the edge (into these he is led; on them the chain breaks), nothing hanging lower than 5 m. Leash 28 m. Look at him: `foreman/look.mjs part,part` (parts stand in its head).

## The Mason

`?enemy=mason`, number 12. `js/mason-rules.js` (his fight, THE OWNER'S NUMBERS on top, ours marked "proposal"), `fight-mason.js` (marks, blocks, dust), `mason.js` (he, the maul, the blocks), `mason-clips.js` (his moves, and where the maul is in each), `mason-snd.js` (all borrowed; what is wanted stands there), `roam-mason.js`, `place-sundial-mason.js` (trial floor). The tracks of the maul are the Foreman's (`gpu/foreman-ground.js`).

**His fight.** Each time his maul meets a rough block it is more of a guardian: hewn, then a face. He never sets a FIRST blow on a finished face; but the three blows walk straight ahead and he does not turn in them, so who stands before a figure and steps aside has him break it. Then he kneels 4 s and blows count 1.5. The sweep breaks them as well. Each figure gives it once.

In a place: `kind:'mason'` at a `lone` spot 2 m before the stone he cuts, rotationY toward it. Level ground 13 m round a point 5 m behind him. His four blocks are laid round the spot by `fight-mason.js` (LAID), each only where there is room; or the place says `masonBlocks:[{x,z,yaw,stage}]` (stage 0 rough, 1 hewn, 2 a face; +z of a block is its face, turn it to the eye). Leash 16 m.

His blocks are quarried, not modelled as rock: `mason/stone.py` splits them along planes (`split`: wedge slots, half drill holes, spalled edges), then the hewn one gets its chisel rows (`strokes`). A broken block stays in the way: its base and two halves are solid (`fight-mason.js`: `down`, `sinks`).

Made without any generation. W = the bare giant's folder (see the Foreman), G = the guardian's raw sculpt after `1_shape.mjs guardian.glb G h9`: `mason/make.py W R`, `mason/make.py maul L`, `mason/stone.py G H head`, `mason/stone.py G K block`, then `FOE_DIR=world/foes 9_pack.mjs` with R 9000, L 900, H 500, K 6000. Look at him: `mason/look.mjs part,part` (work wake walk three sweep chips face breaks low die rules).

## The Night Hunter

`?enemy=nighthunter`, number 14. `js/hunter-rules.js` (his fight, THE OWNER'S NUMBERS on top, ours marked "proposal"), `fight-hunter.js` (clips, the ferns as targets, leaf and dust), `hunter.js` (he, two spears, five ferns, the chaff), `hunter-clips.js` (moves, and where the spear is in each), `hunter-snd.js` (all borrowed, wanted beside each line), `roam-hunter.js`, `place-sundial-glade.js` (his trial glade; on top of it what he needs in the open world).

In a place: `kind:'nighthunter'` at a `lone` spot, which is the fern he sleeps in; rotationY down the length of the glade. Level ground 24 x 18 m. His five ferns are laid by `fight-hunter.js` (LAID) or by the place: `place.hunterFerns=[{x,z,yaw}]`, the first one on the spot. Nobody else may use `hunterfern` within 20 m: one could not tell which are his.

Made without any generation: `hunter/make.py D W` (the Rope man's body without hooks and coils, D as for the Shell diver; the coat of fronds and the green mask), `hunter/fern.py W C` (a fern with a bone to each frond; 56 scraps of leaf), `hunter/spear.py W`, then `9_pack.mjs` with 7000, 3000, 200 and 400 far triangles. Frond and leaf picture: `hunter/frond.py`. Look: `hunter/look.mjs hidden,throw,fetch` · `three,change,cut` · `low,bare,die` · `rules`.

## The Hermit

**His wave and the moving picture.** The picture is put together from several small ones, so whatever moves has to say where it was: `gpu/wgsl/hermit-wave-goes.wgsl` writes that for the wave, and its foam is never finer than a drawn pixel. Ground higher than the wave reaches (raised slabs) stays dry: the lane says how high (`high`, fight-hermit.js). `PLACE=steps node hermit/look.mjs foam,phases,refuge` looks at him on the real landing.

The great fight of the Drowned Steps (`?enemy=hermit`): `js/hermit-rules.js` (his fight, THE OWNER'S NUMBERS on top, ours marked "proposal"), `fight-hermit.js` (marks, targets, water, grit, tide), `hermit.js` (crab and stone: no clips, every foot is set down by code), `hermit-snd.js` (all borrowed; what is wanted stands there), `roam-hermit.js`, `place-sundial-hermit.js` (trial landing), `gpu/landing-water.js` with `gpu/wgsl/hermit-water.wgsl` (the sea on the trial landing; it reads the shore's textures and waves and changes none of its files).

**What a place must answer.** `place.slab(x,z)`: true where a slab lies, false on sand. `place.depth(x,z)`: metres of water there just now, 0 where it is dry. `place.setTide(v)`: the fight calls it every step, v 0 (out) to 1 (in). Optional: `place.mouth(open)` when he dies. The game works on a COPY of what `build()` returns, so a function that reads `place.tide` from its own object sees the old value: keep the tide in an object of your own, as the trial landing does. The Wave brings its own water (`gpu/hermit-wave.js`, hung behind the place's `own.water`): it needs only `place.ground` and `place.depth`, and has no mark on the ground.

In a place: `kind:'hermit'` at a `lone` spot, the point he sleeps on; rotationY is the way he looks. Level ground about 21 m round it without solids, slabs and sand mixed, somewhere to step up more than .45 m higher than the ground he stands on: there the hero is safe from the Wave. Leash 26 m.

The stone, G and W = work folders: `1_shape.mjs guardian.glb G h9` (the original sculpt of the gate's guardian), `hermit/head.py G W`, `5_near.mjs W 32000 '[]'`, `6_bake.py W unwrap`, `6_bake.py W bake color|ao|rm|normal 2048 .16`, `hermit/headpaint.py W`, `FOE_DIR=world/foes 9_pack.mjs W 9000`. The crab, C: `hermit/crab.py shape C`, `5_near.mjs C 11500 '[]'`, `hermit/crab.py make C`, `FOE_DIR=world/foes 9_pack.mjs C 16000`. Look at him: `hermit/look.mjs part,part` (sleep wake walk claw jam shears roll heave tide wave split bare die).

## The Ford crabs

`?enemy=fordcrabs`. Built by the Hermit's way, no generation: two painted plates (`fordcrab/ref/`), every piece of shell blown up into a solid of its own.

    python fordcrab/crab.py shape C
    HERO_MODULES=.. node ../shore-foes/5_near.mjs C 4600 '[]'
    python fordcrab/crab.py make C
    HERO_MODULES=.. FOE_DIR=world/foes node ../shore-foes/9_pack.mjs C 3600

15,428 triangles near, 3,544 far. No clips: `js/fordcrab.js` poses it every picture from what the rules say, `js/roam-fordcrab.js` has the rules with the owner's numbers on top, `js/fordcrab-snd.js` the (borrowed) sounds, `js/place-sundial-ford.js` the trial shallows. Look: `HERO_MODULES=.. node fordcrab/look.mjs near | sand | claws | last`.

What a place gives: a pack anchor `kind:'fordcrab'` on sand under 0 to .4 m of water, radius 4 or more; the waterline (`anchors.water` or `place.water(x,z)`: they lie only where it says water, and follow him 6 m from it); `place.depth(x,z)` for the splashes.

## The Palm thieves

`?enemy=palmthieves`. The Ford crabs' body in a second coat: `python fordcrab/crab.py shape|make C palm`, the two steps between as above. `js/fordcrab.js` holds both (`FORMS`), `js/roam-palmthief.js` their rules and numbers, `js/palmthief-snd.js` the (borrowed) sounds, `js/place-sundial-strand.js` the trial sand. Look: `HERO_MODULES=.. node palmthief/look.mjs near | line | fight | backs`.

What a place gives: a pack anchor `kind:'palmthief'` on open dry sand, about 10 m clear of solids, and the waterline (`anchors.water` or `place.water(x,z)`): they come out between him and the land, and turn back 12 m from it.

## The Shell divers

`?enemy=shelldivers`. The Rope man's finished body dressed anew, and a clam in three pieces with a blade. No generation.

    HERO_MODULES=.. node shelldiver/body.mjs W
    python shelldiver/make.py W
    HERO_MODULES=.. FOE_DIR=world/foes node ../shore-foes/9_pack.mjs W 6200
    python shelldiver/clam.py S
    HERO_MODULES=.. FOE_DIR=world/foes node ../shore-foes/9_pack.mjs S 4200

32,571 triangles near, 6,723 far; the shell 14,484 and 4,186. `js/roam-shelldiver.js` has the rules and numbers, `js/shelldiver-clips.js` how he moves, `js/diver-shell.js` the shell and how it breaks, `js/shelldiver-snd.js` the (borrowed) sounds, `js/place-sundial-cove.js` the trial cove. Look: `HERO_MODULES=.. node shelldiver/look.mjs near | calm | rise | push | shell`.

What a place gives: a pack anchor `kind:'shelldiver'` in water .6 m deep or more, that depth again within 4 m of where he will walk (they go under only from .5 m), `place.depth(x,z)`, and the waterline: they never go farther than 5 m from it.

## The Drowned watchmen

`?enemy=watchmen`, number 13, kind `watchman`. `js/roam-watchman.js` (THE OWNER'S NUMBERS on top, ours marked "proposal"; the row, the round of knocks, lying down and getting up), `watchman-clips.js` (moves, and where the hook is in each), `watch-hook.js` (the boat hook, 2.5 m), `watchman-snd.js` (all borrowed; what is wanted stands there), `place-sundial-landing.js` (trial floor: the Ford's, with the water a hand deep).

In a place: a pack spot on 7 x 4 m of level ground across the way, best under a hand of water; rotationY says which way the row looks. `SUNK` in `roam-watchman.js` is how deep they lie in the silt: the floor needs nothing under it, but keep slabs out of the strip they lie in.

Made without any generation. W = what `shelldiver/body.mjs W` writes (the Rope man's body): `watchman/make.py W R none|coat|legs|head` (the parts to cut anew), `watchman/hook.py H`, then `FOE_DIR=world/foes 9_pack.mjs` with R 6000, H 420. Look at them: `watchman/look.mjs part,part` (near calm wake blows row home rules).

## The Glass wings and the Green Mantis

Both by hand, no generation: `plates.py` (shared: lofts, tubes, painted plates), `glasswing/make.py`, `mantis/make.py <work folder>`, then `PIECES=1 FOE_DIR=world/foes node ../shore-foes/9_pack.mjs <work folder> 3200` (mantis 8000). `PIECES=1` thins every joint's piece by itself: without it the far form, which also throws the shadow, has triangles stretched between two limbs. The plates in their `ref/` are painted. Ground of both pages: `js/place-sundial-reeds.js`.

**Glass wings, `?enemy=glasswings`, kind `glasswing`.** `js/roam-glasswing.js` has the rules and numbers, `js/glasswing.js` the body. In a place: open water or mud 16 m across, .05 to .35 m deep, nothing solid in the lanes, reeds on one side at least; `place.perches=[[x,z,height],..]` are the reed heads they sit on, `place.depth(x,z)` the splashes.

**Green Mantis, `?enemy=mantis`, lone spot `mantis`.** `js/mantis-rules.js` (numbers on top), `mantis.js`, `fight-mantis.js`, `roam-mantis.js`, `mantis-snd.js`. In a place: the edge of a reed wall 3.5 to 4 m high, rotationY out of it, level ground before it 14 m wide and 16 m deep, nothing solid within 9 m. DRY GROUND IS RIGHT FOR HER: nothing in her rules asks for water; up to .35 m of it only turns her dust into splashes. SHE IS STRAW, NOT GREEN: body, wing cases and forearms are bundled dry reeds matched to the real `reeds_*` models, and green shows only inside her arms and under her wings when she opens them, which is half of her warning. So she needs the real reeds round her: tall ones at .25 to 1.5 m on both sides and behind, low ones before her feet, and a gap her width. Plates in use: `mantis/ref/*_dry.png` and `flash.png`; the green ones are the old look. Look: `mantis/look.mjs` (hidden cut leaf kick arm die rules).

## The River otters

`?enemy=otters`, number 15, kind `otter`. `js/roam-otter.js` (THE OWNER'S NUMBERS on top, ours marked "proposal"; the line, the shoot-out, who crosses behind him), `otter.js` (the animal: its back is a rope laid over water, bank and ground; no clips), `otter-snd.js` (all borrowed; what is wanted stands there), `place-sundial-river.js` (trial river).

In a place: a pack anchor `kind:'otter'` in the middle of a pool or a stretch of river 16 m long and 5 m wide, .6 m deep or more (they swim from .5 m), that he can be let into or stand beside; its bank no higher than .5 m over the water and without a wall; dry or shallow ground beside it, 6 m across or more. `place.depth(x,z)` is a must: without it they do not know where the river is. `swim:[[x,z],..]` beside the anchor (or `place.swim`): the closed round they swim as one body, at least 18 m long, all of it deep; without it they look for one inside `radius`.

Made without any generation: `otter/make.py C`, then `FOE_DIR=world/foes 9_pack.mjs C 3600` (NOT with `PIECES=1`: its back is one skin over twelve joints). Plate: `otter/ref/otter.png`, painted. The sheet carries six throats side by side and `otter.js wears()` moves each animal to its own; `dries:[2.5,5]` in the rules is how long ashore until the coat is dry and brown. On water their warning is the water's own (`js/water-warns.js`: froth round the spot, a hump drawing toward it), on dry ground the ground mark. `gpu/water-tint.js dye(world,{keep,murk,near,far})` gives one place its own water colour without touching the shared shader. Look: `otter/look.mjs coat` · `peace,shoot` · `snap,tail,dead` · `mind`.

## The Moss Sloth

`?enemy=sloth`, number 17, lone spot `sloth`. `js/sloth-rules.js` (numbers on top, ours marked "proposal"), `sloth.js` (the body, no clips), `fight-sloth.js`, `roam-sloth.js`, `sloth-snd.js` (all borrowed; what is wanted stands there), `place-sundial-ring.js` (trial ground).

Its own thing: ITS MOSS IS ITS HEALTH. Fourteen cushions sit on its back; they fall where it is struck, stay on the ground, and what is left is what it has left. Asleep it is a mossed boulder among boulders, breathing; when he comes within 8 m the breath stops, and that is the first warning.

In a place: level earth 16 m across, nothing solid within 6.5 m of it, grey boulders of its own size beyond that, so that it is one of them. Dry ground.

Made without any generation: `sloth/make.py C`, then `FOE_DIR=world/foes 9_pack.mjs C 7000` (NOT with `PIECES=1`: one skin). Plates `sloth/ref/{sloth,moss}.png`, painted. Look: `sloth/look.mjs asleep,mow` · `pull,sit,moss` · `die` · `rules`.

## The Sun Cat

`?enemy=suncat`, number 18, lone spot `suncat`. `js/suncat-rules.js` (numbers on top, ours marked "proposal"; its own way of going: round him, into his back), `suncat.js` (the body, no clips: feet that stand, blades that slide, a back that bends), `fight-suncat.js`, `roam-suncat.js`, `suncat-snd.js` (all borrowed; what is wanted stands there), `place-sundial-lair.js` (trial ground with the real stone).

In a place: the spot is THE MIDDLE OF THE STONE, rotationY the long way of it, its head that way. The stone is `sunning_stone` (top .65 m; another: `SUNCAT.bed`), solid to everybody else. Round it level short ground, free for 15 m; single trunks are welcome, walls and deep water within 12 m are not.

Made without any generation, and NEW: A BODY SCULPTED IN NUMBERS, for animals with muscle. Painted plates from the side, above and the front (`suncat/ref/`), then solids set into the side plate's own pixels and melted into one skin (`solid.py`: tubes, eggs, dents), thinned (`thin.mjs`, the same skin everywhere), hung on joints by letting each bone's share spread over the skin like warmth, and the plates laid on it where each looks at it squarely. W is any work folder:

    HERO_MODULES=.. bash suncat/build.sh W          (coat only: bash suncat/build.sh W coat)

Packed NOT with `PIECES=1`: one skin. The coat's colour in the game's light is one line in `3_coat.py`, `GR`. Look: `suncat/look.mjs face,asleep,wake` · `goes,leap` · `paws,back,die` · `home,rules`.

Its weight is in one place: `metres()` in `1_sculpt.py` turns the slight painted cat into the heavy one (head, neck, breast, forelegs). 1.59 m at the shoulder standing straight; going, it carries itself lower.

## The Sun cats (the pride)

`?enemy=suncats`, pack kind `suncats`, six to ten of them: the ordinary mob made of the Sun Cat, and what fills the country. The lone big cat above is parked, whole and playable, in case it comes back as an elite. `js/roam-suncats.js` (THE OWNER'S NUMBERS on top, all of them proposals; the rush, the one spring, the beds on the stone), `suncats.js` (the animal: it puts a creature of the packs into the words of the big one's body, `suncat.js`, at .60 of its size, and throws it about when it dies), `suncats-snd.js` (all borrowed; what is wanted stands there). Trial ground: the big one's, `place-sundial-lair.js`.

In a place: `{id,kind:'suncats',size:8,position,radius:7,perches:[[x,z,h],..]}`. `perches`: one cat to each, h metres over the ground; on `sunning_stone` .65, in the grass 0. Without them they lie where the pack puts them. Open level ground, 12 m free round it.

Same sculpt, less weight, a quarter of the triangles (7,224 near, 1,500 far and for the shadow; ten: 72,240 and 15,000), pictures of 1024. One set of corners, weights and pictures for all of them. W2: another work folder than the big one's:

    KIND=suncats HEAVY=.4 HERO_MODULES=.. bash suncat/build.sh W2

Look: `suncat/pack.mjs lie,near` · `fight,stands` · `rules`.

## The Plated One

`?enemy=plated`, number 20, lone spot `plated`, an elite. `js/plated-rules.js` (numbers on top, ours marked "proposal"; where every ring of it is: `P`, `U`), `plated.js` (the body, no clips), `fight-plated.js`, `roam-plated.js`, `plated-snd.js` (all borrowed; what is wanted stands there), `place-sundial-kettle.js` (trial ground).

Its own thing: FORTY RINGS THAT GO WHERE THE HEAD WENT. The ring it runs round him is kinematic: where its tail will lie, and so the gap, is known when the warning begins and stays there. Only the body itself hurts as it draws tight, and what is still inside when it shuts. Thirteen plates break off for good at two thirds and at one third, on that third of its length he has struck most; they fly, land and stay.

In a place: open ground 12 m round the spot, wet or dry, rolling is fine; the ring needs 3.6 m free on every side of HIM, or it does not begin it.

Made without any generation: `plated/make.py C`, then `FOE_DIR=world/foes 9_pack.mjs C 7000` (no `PIECES`). Plates of paint: `plated/ref/parts.png`. 126 joints: THE CARD BENDS NO MORE THAN 128 (`BONES` in `gpu/bend.js`), one more and every picture fails with "offset is out of bounds". Look: `plated/look.mjs asleep,goes,ring` · `plates,head` · `breaks,die,home` · `rules` (by itself). Without a picture: `node plated/rules.mjs 60`.
