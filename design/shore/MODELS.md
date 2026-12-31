# The shore's dinosaurs: the bodies

The **Carrion runner** is made and approved; the owner wanted it bigger. How big an animal stands in the game is set in one place: `SIZE` in `game/vista/assets/shore/foes/body.js`.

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
