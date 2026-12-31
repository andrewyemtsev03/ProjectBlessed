# The shore's dinosaurs: the bodies

The **Carrion runner** is made and approved; the owner wanted it bigger. The **Cliff flyer** and the **Surf stalker** are made, and stand at the upper end of their sizes for that reason. How big an animal stands in the game is set in one place: `SIZE` in `game/vista/assets/shore/foes/body.js`.

## Carrion runner

`game/vista/assets/shore/foes/runner/runner.glb`, 4.0 MB. Metres, Y up, standing on the ground, looking along **+Z**, its left is **+X**, the origin under the middle of its length.

| | |
|---|---|
| Size in the game | **1.3 times the file: 2.86 m nose to tail, back at the hip 1.03 m, head 1.21 m at rest and 1.66 m raised (`guard`), .41 m wide.** The file itself is 2.20 m long and .79 m high |
| Triangles | `runner` 16,500 near; `runner_low` 5,000 far and for the shadow, on the same corners |
| Pictures | one set, 2048, WebP: colour, normal, occlusion + roughness |
| Bones | 42 and `root`; no clips |
| On the screen | 100 to 300 pixels long at the game's camera, 1080p |

### Bones

`root` > `Hips` >
- `Spine` > `Spine1` > `Spine2` > `Spine3` > `Neck` > `Neck1` > `Neck2` > `Neck3` > `Head` > `Jaw` > `Tongue` > `Tongue1`. `Breath` hangs on `Spine2`: scale it and the flanks swell
- `Spine3` > `LeftShoulder` > `LeftArm` > `LeftForeArm` > `LeftHand` > `LeftFingers`, and `Right`
- `LeftUpLeg` > `LeftLeg` > `LeftFoot` (the metatarsus, from the hock down) > `LeftToeBase` > `LeftToeEnd`, and `Right`
- `Tail1` .. `Tail8`

No bone is turned at rest. +X: what points forward dips, what hangs down swings back, the jaw opens. The mouth is shut at 0, 20° is a snarl, 42° the widest tried. Test poses turn in the order ZYX: `tools/vista/shore-foes/runner/poses.json`.

Points: `nose mouth jawtip throat chest back tailtip handL handR footL footR`.

### In the game

This renderer does not bend a plain SkinnedMesh; `foes/body.js` does what it wants, for this one and the next four.

```js
import {loadFoe} from './assets/shore/foes/body.js';
const b=await loadFoe({assets,kind:'runner'});   // b.root, b.bones.Jaw ..., b.points.mouth ..., b.mesh
world.join(b); world.own?.known?.(b.root);
b.bones.Jaw.rotation.x=.5; b.step();             // every picture, after the joints are turned; b.step(true) after a jump
b.far(true);                                     // the thin form
```

A pack shares corners, weights and pictures. Each animal still gets a material and buffers of its own, as every body here that bends itself. What a dozen cost has **not been measured**.

### For the animator

- Turns need no change for the size. A clip that moves `Hips` in the file's metres is multiplied by `b.size`; the metres in the table below are the file's.
- Folding the legs lifts the feet: lower `Hips` by as much. For a deep feed lower the hips and leave the neck its curve.
- Tried for the clips of `DINOSAURS.md` section 3, all in `poses.json`, and the skin holds in all of them:

| Pose | For | What it needs |
|---|---|---|
| `guard` | `guard`, `notice`, `call` | hips tipped up 27°, neck up, head level: 1.28 m |
| `nip_wind` | `nip_wind`, `nip` | hips .41 m down, belly close to the sand, neck in an S, jaw 36° |
| `leap_wind` | `leap_wind`, `leap` | hips .27 m down, on its haunches, tail steeply up over `Tail1`..`Tail5` |
| `brace` | `feed`, `feed_tug`, `squabble` | hips .12 m down and back, feet set forward, snout on the sand |
| `thrown` | `thrown`, `land_*` | everything loose, tail whipping after |
| `sleep` | `sleep` | hips .475 m down, spine, neck and tail curled in a ring; the eye stays open |
| `feed` `scream` `swing` `stride` | the rest | |

- `plant:[dy,dz,fl,fr,zl,zr]` in a pose moves the hips and stands both feet flat: `plant` in `stage.mjs` solves hip, knee and hock from the side and can be taken over for the clips.
- Past these poses the fold between flank and thigh gives first.
- No eyelids, no lips; all toes of a foot move together, and all fingers of a hand; plain linear blending.

## Cliff flyer

`game/vista/assets/shore/foes/flyer/flyer.glb`, 3.5 MB. The file rests **spread in the air**, belly .33 m over the origin, nose +Z, legs trailing: on the ground it must be posed (`stalk`, `perch`).

| | |
|---|---|
| Size in the game | **1.25 times the file: wings 6.35 m across, 3.2 m from beak to trailing toes; crest at 1.76 m stalking, 2.0 m perched, 2.29 m rearing** |
| Triangles | `flyer` 19,996 near; `flyer_low` 6,000 far, on the same corners |
| Pictures | one set, 2048, WebP |
| Bones | 55 and `root`; no clips. Sixteen of them (`Web0`..`Web7`, both sides) lay themselves |

**Bones.** `Hips` > `Spine` > `Spine1` > `Spine2` > `Neck` > `Neck1` > `Neck2` > `Head` > `Jaw` > `Tongue` > `Tongue1`; `Breath`; `Tail`. The wing: `LeftShoulder` > `LeftArm` > `LeftForeArm` > `LeftHand` (the wrist it walks on) > `LeftFingers` (the three claws) and `LeftWing1` > `LeftWing2` > `LeftWing3` (the long finger). `LeftUpLeg` > `LeftLeg` > `LeftFoot` > `LeftToeBase` > `LeftToeEnd`.

**The skin of the wings is not animated.** `b.step()` spreads its ribs between body, hind leg and long finger, wherever the bones have gone, and folds it in pleats when the wing shuts. `b.wing.belly` (radians, + up) fills it with wind: .10 to .25 in a glide, back and forth in a flap. `b.wing.pleat` is how deep the folds go. Never turn a `Web` bone.

- The elbow must point **outward** in every folded pose (`[1,.25,-.1]` in `reach`): turned back, the arm crosses its own skin.
- `reach` in `stage.mjs` sets a wing from where wrist, elbow, finger and skin should point; `plant` sets the hind feet. Both can be taken over for the clips.
- Points: `nose mouth jawtip throat chest back crest tailtip handL handR wingL wingR footL footR`.

| Pose (`flyer/poses.json`) | For |
|---|---|
| `stalk` | `stalk`, `notice` on the ground: on all fours, wings folded up past the elbow |
| `perch` | `perch`, `preen`: upright, wings like a torn tent |
| `stab_wind` | `stab_wind`, `stab`: neck drawn back over the shoulders |
| `glide` | `glide`, `circle`, the top of a flap |
| `dive` | `dive_wind`, `dive`: wings folded to a dart |
| `rear` | the wing blow: up on its hind legs, both wings wide |
| `fall` | thrown and struck out of the air: everything slack |

At a flat, near view from the ground the inside of a folded wing can catch pale light; from the game's camera it does not show.

## Surf stalker

`game/vista/assets/shore/foes/stalker/stalker.glb`, 4.2 MB. Stands on straight legs in the file, nose +Z.

| | |
|---|---|
| Size in the game | **1.1 times the file: 6.39 m nose to tail, 1.16 m wide; walking the back at about 1.5 m and the sail at 2.17 m; pressed flat with the sail down 1.35 m** |
| Triangles | `stalker` 30,000 near, a third of them the head; `stalker_low` 9,000 far, on the same corners |
| Pictures | one set, 2048, WebP |
| Bones | 43 and `root`; no clips |
| On the screen | 285 to 550 pixels long at the game's camera, 1080p |

**Bones.** `Hips` > `Spine` > `Spine1` > `Spine2` > `Spine3` > `Neck` > `Neck1` > `Neck2` > `Head` > `Jaw` (the tongue is grown to it, as a crocodile's is); `Breath` on `Spine1`; `Tail1`..`Tail8`; `LeftShoulder` > `LeftArm` > `LeftForeArm` > `LeftHand` > `LeftFingers`; `LeftUpLeg` > `LeftLeg` > `LeftFoot` > `LeftToeBase`. **`Sail1`..`Sail6`**, front to back, each on the part of the spine under it: all turned to -60..-76° round X the sail lies down on the back, turned round Z it leans or sinks to the side.

- The mouth is shut at 0, 22° is the sculpt's own, **40° open to the hinge**.
- The legs are straight at rest and the body is meant to hang lower, elbows and knees out: hips .17 m down to walk, .24 to snap, .50 for the surge, .585 with the belly on the sand (file's metres; times `b.size`). `four:[dy,dz,{FL,FR,HL,HR}]` in a pose does it: `four` in `stage.mjs` places every foot flat and solves elbow and knee; it can be taken over for the clips.
- Floating, the waterline lies 1.22 m above its feet: eyes, nostrils, ridge and sail stay out. **In .4 m of water it cannot hide**: lying on its belly there most of the back shows. For `sink` and `float` the place needs a trough of about 1 m, or it has to sink into the bottom a little.
- Points: `nose mouth jawtip throat chest back sail tailtip handL handR footL footR`.

| Pose (`stalker/poses.json`) | For |
|---|---|
| `walk` | `walk`, `wade`, `rush_sand` |
| `bask` | `bask`, `hiss`: belly on the sand, jaws open |
| `float` | `float`, `swim`, `sink`: legs laid back, tail in a wave |
| `snap_wind` | `snap_wind_l`, mirrored `_r`: neck wound about 70° to one side, jaws to the hinge |
| `surge` | `surge_wind`, `surge`: flat, sail folded |
| `slap_wind` | `slap_wind`, `slap`: tail up and bent aside |
| `toppled` | `toppled`, `die_water`: belly up |

## Tripo, so far

| | Count |
|---|---|
| Generations | **3** (runner, flyer, stalker; each two pictures to model, HD v3.5) |
| Exports | **3** (GLB) |
| Retextures, rigs | 0 |

The tool does not say what they cost in credits. Two pictures for each (right side and front; for the flyer right side and from above) were painted with ChatGPT after the approved sheet. The raw sculpt is kept outside the project: `A:/ProjectBlessed/tmp/agent160/raw/`, `runner-`, `flyer-` and `stalker-tripo.glb`. Bones, weights, scales, blood and eye are our own, made by the scripts in `tools/vista/shore-foes/`; the numbers in the file names are the order.

## Sizes for the next four (`DINOSAURS.md`, section 2)

Surf stalker and Cliff flyer: made, see above. Tyrant 11 m, back 4.6. Club-tail 8 m, back 2.6, spikes 3.0, club 1.0 thick.

## What I would do differently for the next four

1. **Measure the sheet first** and give the painter the proportions. The runner's side view came with legs too short; they were lengthened by 14 cm afterwards.
2. **Paint it neutral:** mouth half open, legs side by side, arms off the body, tail straight, so that nothing grows together.
3. **Scales from our own script from the start.** The sculpt's skin is soft up close; the 20,000 scales laid over it make it look alive. The script takes other sizes.
4. **Hold back leaning normals.** Baked hollows mirrored the sky in torn pale patches until their tilt was limited; now a step of the script.
5. **A rig of its own for each build.** The Surf stalker can start from the runner's. The Cliff flyer needs wing fingers and a skin that folds, the Club-tail four legs and a stiff shell, the Tyrant more triangles and toes that move one by one.

## Tyrant

`game/vista/assets/shore/foes/tyrant/tyrant.glb`, 11.3 MB, and `tyrant/body.js`. Metres, Y up, looking along **+Z**, its left is **+X**, standing on the ground, the origin under the middle of its length.

| | |
|---|---|
| Size | 12.0 m nose to tail, back 4.4 to 4.55 m, top of the neck 4.83 m at rest, 2.74 m wide. `DINOSAURS.md` asks for 11 and 4.6, the job for 11 to 12 |
| Triangles | `tyrant` 67,880 near; `tyrant_low` 22,000 far, on the same corners; what sticks in it 9,092 more |
| Pictures | colour and normal 4096, occlusion + roughness 2048; one small set of 1024 for wood and iron. WebP |
| Bones | 66 and `root`; no clips |
| What sticks in it | 16 stiff pieces on the bone `Flank`: `spear1` `spear2` `spear2_stump` `spear3` `staple` `chain1`..`chain11` |

### Bones

`root` > `Hips` >
- `Spine` > `Spine1` .. `Spine5` > `Neck` > `Neck1` > `Neck2` > `Neck3` > `Head` > `Jaw` > `Tongue` > `Tongue1`
- `Belly`, `Breath`: scale them and it breathes. `Flank`: the hide round the shafts goes with this bone only, so they do not slide in their wounds
- `Head` > `LeftEye`, `LeftLid`, and `Right`. A lid is shut at rotation.z -84° on the left, +84° on the right. The **right** eye is the blind one
- `Spine5` > `LeftShoulder` > `LeftArm` > `LeftForeArm` > `LeftHand` > `LeftFinger1`, `LeftFinger2`, and `Right`
- `LeftUpLeg` > `LeftLeg` > `LeftFoot` (from the hock down) > `LeftToeBase` > `LeftToe1`..`3` > `LeftToe1End`..`3End`, and `Right`
- `Tail1` .. `Tail12`

No bone is turned at rest; angles and order (ZYX) as for the runner. Points: `nose mouth jawtip throat chest belly back tailtip handL handR footL footR eyeL eyeR`.

### In the game

```js
import {loadTyrant} from './assets/shore/foes/tyrant/body.js';
const b=await loadTyrant({assets});              // all that loadFoe gives, and:
b.step(); b.swing(dt,(x,z)=>groundHeight);       // every picture, in this order: the skin, then the chain
b.jump(); b.swing(0,ground);                     // after a jump: the chain settles at once
const shaft=b.breakSpear();                      // spear2 comes off over its stump and stays where it was in the world, yours to throw; the chain drops and hangs free
b.chain.pull(v3); b.chain.pull(null);            // somebody holds the end of the chain, and lets go
b.mend();                                        // all as it was
```

The chain hangs on the staple and over `spear2`: eleven links, 21 cm from one to the next. It drags on 22 balls tied to the bones and on the sand, and links never stretched more than 2 % in a two-second stride. It is close to the hide, not exactly on it: a link can sink in a little in hard turns. Held farther than 2.3 m from the staple the links stretch (`pull` at 2.5 m: 7 %, the first 15 %), so whoever holds it stays nearer or drags the beast.

### For the animator

All in `tools/vista/shore-foes/tyrant/poses.json`:

| Pose | What it needs |
|---|---|
| `stand` | hips .10 m down, feet set apart |
| `bite_wind` | jaw 44°, head rolled 14° and the neck 21° more, hips .30 m down |
| `plough` | hips tipped 14° and .95 m down, neck low and long, jaw 25° with its tip on the sand |
| `stamp` | the right thigh up 78°, the body leaning over the left leg |
| `tail_bow` | 7 to 12° in each of the twelve tail bones; the tip comes round beside the hip |
| `run` `kneel` | one picture each of a stride and of going down on the left knee |
| `sleep` `fallen` | on its **left** side, shafts up. Solved so that trunk, tail, head and thigh reach the sand (`big/settle.py`). `sleep` shuts the good eye only; the blind one stays open |

- `plant` as for the runner. `lie:true`: it rests on its lowest point, not on its feet. `move` shifts the hips.
- The fold between flank and thigh gives first. In `stamp` and `kneel` the hide there stretches to about twice; it does not tear.
- Feet and jaw only touch the sand; they press no print into it.

### Made with

`tools/vista/shore-foes/tyrant/` (its own: rig, weights, paint, gear, poses) and `tools/vista/shore-foes/big/` (made for any large animal, the Club-tail too). Order: `big/1_shape.mjs`, `tyrant/4_weights.py`, `big/5_near.mjs`, `big/6_bake.py`, `tyrant/gear.py`, `tyrant/build.sh`; then `check.mjs tyrant`, `tyrant/pictures.sh`, `tyrant/sheets.py`. `big/quick.py` draws poses without a browser in seconds and marks stretched skin red.

Made larger or smaller with `SIZE` in `body.js`, shafts and chain follow (tried at 1.2). What it costs a frame has **not been measured**.

### Tripo, for the Tyrant

| | Count |
|---|---|
| Generations | **1** (four pictures to model, HD v3.5) |
| Exports | **1** (GLB) |
| Retextures, rigs | 0 |

The tool does not say what they cost in credits. Four neutral views were painted with ChatGPT after the approved sheet (`tyrant/ref/`). The raw sculpt is kept outside the project: `A:/ProjectBlessed/tmp/odile/raw/tyrant-tripo.glb`, 887,146 triangles. Bones, weights, eyes, lids, scales, blood, scars, shafts and chain are our own.

## Club-tail

`game/vista/assets/shore/foes/clubtail/clubtail.glb`, 10.7 MB. Metres, Y up, looking along **+Z**, its left is **+X**, standing on the ground, the origin under the middle of its length. The tail is long, so the origin lies near the hind feet: **the middle of the trunk is 1.2 m ahead of it**.

| | |
|---|---|
| Size | 9.10 m from beak to club, back 2.8 m, spikes to 3.28 m, 3.24 m wide over the side spikes, club 1.1 m thick. `DINOSAURS.md` asks for 8 m, 2.6, 3 and about 1: made at the top of the range for presence |
| Triangles | `clubtail` 63,372 near; `clubtail_low` 18,000 far, on the same corners |
| Pictures | colour and normal 4096, occlusion + roughness 2048. WebP |
| Bones | 48 and `root`; no clips |

### Bones

`root` > `Hips` >
- `Spine` > `Spine1` .. `Spine4` > `Neck` > `Neck1` > `Neck2` > `Head` > `Jaw` > `Tongue`
- `Belly`, `Breath`: scale them a little and it breathes. The belly is bare and soft, nothing on it is armour
- `Head` > `LeftEye`, `LeftLid`, and `Right`. A lid is shut at rotation.z -84° on the left, +84° on the right
- `Spine4` > `LeftShoulder` > `LeftArm` > `LeftForeArm` > `LeftHand` > `LeftFingers`, and `Right`
- `LeftUpLeg` > `LeftLeg` > `LeftFoot` > `LeftToe`, and `Right`
- `Tail1` .. `Tail11` > `Club`

No bone is turned at rest; angles and order (ZYX) as for the runner. Points: `nose mouth jawtip throat chest belly back spikeL spikeR club tailtip handL handR footL footR eyeL eyeR`. `club` is the middle of the club. Load it with `loadFoe({assets,kind:'clubtail'})`; it needs no loader of its own.

For the rules: the bodies for blows in `DINOSAURS.md` section 7 are counted from the middle of the trunk. From the origin they are middle 1.2 m ahead, head 4.1 m ahead, haunch 0.2 m behind.

### Armour

189 spikes, plates and knobs are each **stiff**: every corner of one goes with the same mix of bones, so they ride on the hide and never bend. Only the hide between them stretches. In hard turns of the neck (`circle`) that hide reaches about twice its length; it does not tear.

### For the animator

All in `tools/vista/shore-foes/clubtail/poses.json`:

| Pose | What it needs |
|---|---|
| `stand` | feet set apart, hips a little down |
| `graze` | forelegs bent outward, neck down, beak at the sand, jaw open |
| `hammer` | the tail steep, club above the back, hips .24 m down |
| `sweep` | the whole tail bowed to one side, the club beside the haunch |
| `circle` | body bent one way, 14.4° in each tail bone the other; the club 23 cm clear of the flank |
| `shove` | head tucked under, brow and neck spikes forward |
| `drop` | on its side, rolled 106°, belly bare. `lie:.45`: the side spikes stand 45 cm deep in the sand, else it would hover on their tips |
| `hunker` | belly on the sand, legs out, tail flat and coiled round, lids shut |

- `four:[down, forward, {FL,FR,HL,HR:[outward, forward, turned out°, lifted, tipped°]}]` sets the hips and stands all four feet flat; the sums are in `big/stage.mjs`. What it gives replaces the turns of the limbs.
- 14.4° in each tail bone brings the club round beside the flank. At 15.5° it pushes into the side spikes, and sooner when the body is low (`hunker`: 12.5°).
- Feet, beak and club only touch the sand; they press no print into it.

### Made with

`tools/vista/shore-foes/clubtail/` and `big/`. Order: `big/1_shape.mjs`, `clubtail/2_fit.py` (club larger, a real mouth cut), `clubtail/4_weights.py`, `big/5_near.mjs`, `big/6_bake.py`, `clubtail/build.sh`; then `check.mjs clubtail`, `clubtail/pictures.sh`, `clubtail/sheets.py`.

What it costs a frame has **not been measured**.

### Tripo, for the Club-tail

| | Count |
|---|---|
| Generations | **1** (four pictures to model, HD v3.5) |
| Exports | **1** (GLB) |
| Retextures, rigs | 0 |

Both large animals together: 2 generations, 2 exports. The tool does not say what they cost in credits. Four neutral views after the approved sheet (`clubtail/ref/`), three painted with ChatGPT and the left one mirrored. The raw sculpt is kept outside the project: `A:/ProjectBlessed/tmp/odile/raw/clubtail-tripo.glb`, 987,990 triangles.
