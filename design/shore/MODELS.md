# The shore's dinosaurs: the bodies

One is made, as the sample: the **Carrion runner**. Surf stalker, Cliff flyer, Tyrant and Club-tail wait for the owner's word on it.

## Carrion runner

`game/vista/assets/shore/foes/runner/runner.glb`, 4.0 MB. Metres, Y up, standing on the ground, looking along **+Z**, its left is **+X**, the origin under the middle of its length.

| | |
|---|---|
| Size | 2.20 m nose to tail, back at the hip about .79 m, head .93 m at rest and 1.28 m raised (`guard`), .31 m wide. As `DINOSAURS.md` section 2 asks: 2.2, 0.8, 1.3 |
| Triangles | `runner` 16,500 near; `runner_low` 5,000 far and for the shadow, on the same corners |
| Pictures | one set, 2048, WebP: colour, normal, occlusion + roughness |
| Bones | 42 and `root`; no clips |
| On the screen | 80 to 230 pixels long at the game's camera, 1080p; about 210 from the side |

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

## Tripo, so far

| | Count |
|---|---|
| Generations | **1** (two pictures to model, HD v3.5) |
| Exports | **1** (GLB) |
| Retextures, rigs | 0 |

The tool does not say what they cost in credits. Two pictures (right side, front) were painted with ChatGPT after the approved sheet. The raw sculpt is kept outside the project: `A:/ProjectBlessed/tmp/agent160/raw/runner-tripo.glb`, 168,878 triangles. Bones, weights, scales, blood and eye are our own, made by the scripts in `tools/vista/shore-foes/`; the numbers in the file names are the order.

## Sizes for the next four (`DINOSAURS.md`, section 2)

Surf stalker 5.5 m long, back 1.5, sail 2.3. Cliff flyer 2.4 m, crest 1.9 on all fours, wings 5 across. Tyrant 11 m, back 4.6. Club-tail 8 m, back 2.6, spikes 3.0, club 1.0 thick.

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

`tools/vista/shore-foes/tyrant/` (its own: rig, weights, paint, gear, poses) and `tools/vista/shore-foes/big/` (made for any large animal, the Club-tail too). Order: `big/1_shape.mjs`, `tyrant/4_weights.py`, `big/5_near.mjs`, `big/6_bake.py`, `tyrant/gear.py`, `tyrant/build.sh`; then `big/check.mjs`, `tyrant/pictures.sh`, `tyrant/sheets.py`. `big/quick.py` draws poses without a browser in seconds and marks stretched skin red.

What it costs a frame has **not been measured**.

### Tripo, for the Tyrant

| | Count |
|---|---|
| Generations | **1** (four pictures to model, HD v3.5) |
| Exports | **1** (GLB) |
| Retextures, rigs | 0 |

The tool does not say what they cost in credits. Four neutral views were painted with ChatGPT after the approved sheet (`tyrant/ref/`). The raw sculpt is kept outside the project: `A:/ProjectBlessed/tmp/odile/raw/tyrant-tripo.glb`, 887,146 triangles. Bones, weights, eyes, lids, scales, blood, scars, shafts and chain are our own.
