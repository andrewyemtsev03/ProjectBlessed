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
| `sword_base`, `sword_tip` | hand_r | where the blade begins above the guard, and its point: trail and hit test |
| `belt_lantern` | Hips | middle of the belt lantern: put a faint warm light here |
| `halo` | Head | middle of the ring |

Main bones are Mixamo's (`Hips`, `Spine`, `Spine1`, `Spine2`, `Neck`, `Head`, `LeftArm` ...) under a `root` at the feet. No finger bones.

The cape is seven chains of seven bones, `cape_<across 0..6>_<down 0..6>`, `cape_*_0` under `Spine2`, column 0 on his right. Every clip already holds a simulated cape in a light wind. For live wind, drive the chains from `cape_*_1` down (physics asset, AnimDynamics or a chain solver) and let the clips' cape go.

`TEXCOORD_1`: x = how far the wind may move a point (hood, mantle, tabard, hem) 0..1, y = phase.

## Clips

All in place: the game moves him (last column: how far and when the painted game does it, for a hero of 1.8 m; the longest step it allows). Times are the painted game's own. `hero.json` has the same numbers.

<!-- clips -->
| Clip | Seconds | Loop | Events, seconds from the start | Next move from | Roll from | The game moves him |
|---|---|---|---|---|---|---|
| `idle` | 4 | yes | - |  |  |  |
| `walk` | 1.033 | yes | `foot_down` left 0.267, `foot_down` right 0.800 |  |  |  |
| `run` | 0.633 | yes | `foot_down` left 0.167, `foot_down` right 0.500 |  |  |  |
| `attack` | 0.94 |  | `strike_hits` 0.209, `foot_down` right 0.705 | 0.44 | 0.27 | 1.34 m, 0 to 0.16 s |
| `attack_back` | 0.52 |  | `strike_hits` 0.182, `foot_down` right 0.218 | 0.42 | 0.26 | 1.34 m, 0 to 0.17 s |
| `heavy_1` | 0.94 |  | `foot_down` right 0.151, `strike_hits` 0.212, `foot_down` left 0.369 | 0.391 | 0.264 | 0.82 m, 0.093 to 0.212 s |
| `heavy_2` | 0.69 |  | `foot_down` right 0.135, `strike_hits` 0.190, `foot_down` left 0.337 | 0.371 | 0.247 | 0.46 m, 0.065 to 0.19 s |
| `heavy_3` | 0.92 |  | `foot_down` right 0.217, `strike_hits` 0.312, `foot_down` left 0.535 | 0.586 | 0.389 | 0.92 m, 0.137 to 0.312 s |
| `rupture` | 0.93 |  | `foot_down` right 0.233, `strike_hits` 0.326, `foot_down` left 0.548 | 0.593 | 0.413 | 0.67 m, 0.151 to 0.326 s |
| `rupture_back` | 0.93 |  | `foot_down` right 0.233, `strike_hits` 0.326, `foot_down` left 0.548 | 0.593 | 0.413 | 0.67 m, 0.151 to 0.326 s |
| `thrust_1` | 0.36 |  | `strike_hits` 0.098, `foot_down` right 0.098, `foot_down` left 0.213 | 0.237 | 0.116 | 0.73 m, 0.009 to 0.098 s |
| `thrust_2` | 0.435 |  | `strike_hits` 0.142 | 0.3 | 0.179 | 0.38 m, 0.017 to 0.142 s |
| `thrust_3` | 0.565 |  | `foot_down` right 0.183, `strike_hits` 0.204, `foot_down` left 0.415 | 0.455 | 0.248 | 1.52 m, 0.071 to 0.204 s |
| `reap_1` | 0.665 |  | `foot_down` right 0.183, `strike_hits` 0.213, `foot_down` left 0.349 | 0.365 | 0.265 | 0.82 m, 0.078 to 0.213 s |
| `reap_2` | 0.66 |  | `foot_down` right 0.165, `strike_hits` 0.182, `foot_down` left 0.330 | 0.352 | 0.248 | 0.51 m, 0.05 to 0.182 s |
| `reap_3` | 0.93 |  | `foot_down` right 0.282, `strike_hits` 0.322, `foot_down` left 0.615 | 0.659 | 0.428 | 0.85 m, 0.102 to 0.322 s |
| `heavy_guard` | 2.1 | yes | - |  |  |  |
| `thrust_guard` | 2.1 | yes | - |  |  |  |
| `reap_guard` | 2.1 | yes | - |  |  |  |
| `roll` | 0.44 |  | `roll_start` 0.000, `roll_end` 0.440 | 0.36 |  | 3.26 m, 0 to 0.44 s |
| `hit` | 0.5 |  | - | 0.3 | 0.2 | -0.89 m, 0 to 0.3 s |
| `death` | 2.6 |  | `body_down` 1.867 |  |  |  |
| `cast` | 0.633 |  | - |  |  |  |
| `combo` | 4.5 |  | `foot_down` left 0.933, `strike_hits` 1.167, `strike_hits` 2.033, `foot_down` right 2.067, `foot_down` left 2.900, `strike_hits` 3.000, `foot_down` right 4.000 |  |  |  |
<!-- /clips -->

| | |
|---|---|
| `attack`, `attack_back` | the longsword: slash from his right, then the cut back |
| `heavy_1..3`, `rupture` | the greatsword, both hands: cleave, rising cut, overhead slam; rupture digs in and tears up. `rupture_back`: the same when the blade is still on his left after `heavy_1` |
| `thrust_1..3` | the rapier: thrust, rising cut, long lunge |
| `reap_1..3` | the scythe, both hands: reap, return, a full turn. The turn is in `Hips`, not in `root` |
| `*_guard` | how he waits with that weapon |
| `roll`, `hit`, `death` | as fast as in the painted game. `death`: hold the last frame. In the painted game nothing hurts him in the first 0.42 s of the roll |
| `cast` | left arm thrown forward: use only from `LeftShoulder` down, over anything else. The painted game has the move but does not use it at present |
| `combo` | a raw recording `attack_back` is cut from, not used by itself |

`strike_hits` is the moment the blade crosses what stands before him. Put the events on the clips as anim notifies. Blend 0.07 s into a strike, 0.05 s into the roll, 0.1 s into `hit`, 0.2 s back out. Steps of a combo follow each other at "Next move from".

Every weapon's moves are fitted to the longsword he carries. In them `hand_r` moves a little in the fist (the sword turns and slides in the hand), so always hang weapons and trails on `hand_r`, `sword_base`, `sword_tip`, never on `RightHand`.

The left arm is free for the two-handed moves. With a torch in it, keep the arm raised by a layered pose from `LeftShoulder` down, or two-bone IK, as `arm()` in `game/vista/js/hero.js` does; the moves then work with one hand.

Between walk and run, blend by `(speed - 1.54) / (5.36 - 1.54)` and play so that one stride covers 1.59 m (walk) to 3.39 m (run).
