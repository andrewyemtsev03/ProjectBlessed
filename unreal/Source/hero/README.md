# The hero, for Unreal

`hero.glb`: the painted game's hero as one skinned mesh with its clips, 26.5 MB. Same skeleton, clips and materials as `game/vista/assets/hero/hero.glb`, but with PNG textures (the browser file has WebP, which Unreal does not read). `hero.json` holds clip lengths and speeds. Both are written by `tools/vista/hero/build.mjs`; do not edit them by hand.

Not yet imported into Unreal; what is said about the importer below is what to look out for.

- Metres, Y up, faces +Z, pivot between the feet, 1.80 m to the tip of the hood (2.0 m with the halo). 55,000 triangles, 4 materials (`hero_cloth` is used by both the body and the cape).
- Textures are 2048 (body), 512 (sleeves, halo), 1024 (sword). Normal maps are OpenGL (green up). `_orm`: G roughness, B metalness; R is empty (white), there is no baked occlusion.
- No tangents in the file: let Unreal compute them (MikkTSpace).

| Slot | What | Notes |
|---|---|---|
| `hero_cloth` | body, hood, tabard, boots, mask and cape | two-sided; `glow` is the emissive map of the lantern's glass, strengthen it to taste |
| `hero_sleeves` | sleeves under the bracers | texture repeats 4 times |
| `hero_sword` | longsword | all weight on `hand_r`: hide the slot to put another weapon there |
| `hero_halo` | broken gilded ring behind the hood | all weight on `halo`: hide the slot to leave it away |

## Bones that carry things

They are ordinary bones, so sockets can be put on them at zero offset.

| Bone | Parent | Meaning |
|---|---|---|
| `hand_r` | RightHand | sword: grip at the origin, blade along local +Y |
| `hand_l` | LeftHand | torch: grip at the origin, shaft along local +Y. `props/torch.glb` fits as it is. The hand is already closed round a shaft of 2 cm radius |
| `belt_lantern` | Hips | middle of the belt lantern: put a faint warm light here |
| `halo` | Head | middle of the ring |

Main bones are Mixamo's (`Hips`, `Spine`, `Spine1`, `Spine2`, `Neck`, `Head`, `LeftArm` ...) under a `root` at the feet. No finger bones.

The cape is seven chains of seven bones, `cape_<across 0..6>_<down 0..6>`, `cape_*_0` under `Spine2`, column 0 on his right. Every clip already holds a simulated cape in a light wind. For live wind, drive the chains from `cape_*_1` down (physics asset, AnimDynamics or a chain solver) and let the clips' cape go.

`TEXCOORD_1`: x = how far the wind may move a point (hood, mantle, tabard, hem) 0..1, y = phase.

## Clips

| Clip | Seconds | Loop | |
|---|---|---|---|
| `idle` | 4.0 | yes | |
| `walk` | 1.03 | yes | feet stand still at 1.54 m/s |
| `run` | 0.63 | yes | feet stand still at 5.36 m/s |
| `attack` | 0.94 | | slash from his right, timed as in the painted game: blade lands at 0.21 s |
| `attack_back` | 0.52 | | the cut back, lands at about 0.2 s |
| `combo` | 4.5 | | the raw recording `attack_back` is cut from |
| `roll` | 1.27 | | |
| `hit` | 1.2 | | |
| `death` | 2.9 | | hold the last frame |

All in place: the game moves him. The left arm hangs free in the clips; the browser raises the torch arm in code (`arm()` in `game/vista/js/hero.js`), in Unreal use two-bone IK or a layered pose.

Between walk and run, blend by `(speed - 1.54) / (5.36 - 1.54)` and play so that one stride covers 1.59 m (walk) to 3.39 m (run).
